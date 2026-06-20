/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * transfer.js  —  module #8 (load after season, before training/events)
 *
 * Mount: FM.transfer
 *
 * Responsibilities:
 *   - Open / close the transfer window (FM.state.transferWindowOpen).
 *   - market(filter): produce the buyable pool (free agents + AI-listed players).
 *   - askingPrice(p): asking fee derived from ratings.playerValue + contract years
 *     and (for owned players) AI willingness to sell.
 *   - buy / sell: move players between Team.playerIds <-> freeAgents, transfer
 *     fees & wages against finances, set player.teamId, push transfer news.
 *   - runAITransfers(): AI clubs buy to fill position gaps and sell surplus,
 *     budget- and wage-cap-constrained.
 *   - renewContract(player, wage, years): re-sign a player (wage-budget aware).
 *   - makeOffer(pid, fee, wageOffer, years): negotiated offer flow.
 *   - releasePlayer(pid): release from myTeam to free agency.
 *   - listFreeAgents(): fetch up to 20 free agents.
 *   - signFreeAgent(pid, wage, years): sign a free agent to myTeam.
 *   - isWindowOpen(): window-open check derived from round.
 *   - weeklyContractTick(): decrement contract years, warn & release expiries.
 *   - getTransferBudget(tid): read a team's transfer budget.
 *   - caToWage(ca): canonical CA -> wage bracket lookup.
 *   - playerValue(p): canonical player market value.
 *
 * IRON RULE: this IIFE body runs at load time and MUST NOT call any other FM.*
 * module function. All cross-module calls (FM.ratings.*, FM.tactics.*,
 * FM.events.*, FM.season.myLeague) happen ONLY inside functions invoked later.
 * Note: events.js loads AFTER this module — so FM.events.pushNews is referenced
 * at runtime only (guarded), never at load time.
 *
 * Determinism: AI transfer business uses a seeded RNG derived from
 * FM.state.settings.seed + season + round so saves/replays reproduce.
 * Math.random is NOT used anywhere here.
 * =========================================================================== */
FM.transfer = (function () {
  'use strict';

  /* ---- internal listing registry ------------------------------------------
   * Players an AI club has put up for sale this window. Keyed by playerId.
   * Kept module-private (not serialized): it is regenerated each window-open
   * and on demand, so it never needs to survive a save/load round-trip.
   * ----------------------------------------------------------------------- */
  var _listed = {};            // playerId -> true (AI transfer-listed)
  var _listingSeason = -1;     // season the current listing snapshot was built for
  var _listingRound = -1;      // round the current listing snapshot was built for

  /* =========================================================================
   * Small local helpers (no cross-module calls).
   * ========================================================================= */

  function S() { return FM.state; }

  function getPlayer(id) {
    var s = S();
    return (id && s.players) ? s.players[id] : null;
  }

  function getTeam(id) {
    var s = S();
    return (id && s.teams) ? s.teams[id] : null;
  }

  /** Sum of weekly wages currently committed by a team. */
  function teamWageBill(team) {
    if (!team || !team.playerIds) return 0;
    var s = S(), sum = 0;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = s.players[team.playerIds[i]];
      if (p && p.contract) sum += (p.contract.wage || 0);
    }
    return sum;
  }

  /** Count of squad players whose detail-group matches the given POS group. */
  function countGroup(team, group) {
    if (!team || !team.playerIds) return 0;
    var s = S(), n = 0;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = s.players[team.playerIds[i]];
      if (p && FM.POS_DETAIL_GROUP[p.posDetail] === group) n++;
    }
    return n;
  }

  /**
   * Minimum healthy squad coverage per position group needed to field a side.
   * Derived from formation needs with a little cover. Used to drive AI buying
   * and to forbid selling below a safe floor.
   */
  var GROUP_FLOOR = { GK: 2, DF: 5, MF: 5, FW: 3 };

  /** Deterministic per-call RNG for AI business (seed folds season+round+salt). */
  function aiRng(salt) {
    var s = S();
    var seed = FM.hashStr(
      (s.settings && s.settings.seed != null ? s.settings.seed : 12345) +
      ':ai:' + (s.season || 1) + ':' + (s.round || 0) + ':' + (salt || '')
    );
    return FM.makeRng(seed);
  }

  /* =========================================================================
   * CONTRACT SYSTEM: canonical wage bracket and value functions.
   * These are pure functions; they must not call any FM.* at definition time.
   * ========================================================================= */

  /**
   * caToWage(ca) -> number
   * Maps a Current Ability score to a weekly wage tier.
   * Bracket thresholds are hard-coded game constants.
   */
  function caToWage(ca) {
    if (ca < 50) return 800;
    if (ca < 60) return 2000;
    if (ca < 70) return 5000;
    if (ca < 75) return 12000;
    if (ca < 80) return 25000;
    if (ca < 85) return 50000;
    return 100000;
  }

  /**
   * playerValue(p) -> number
   * Market value derived from CA, with age modifiers.
   * Young players (< 23) carry a potential premium; older players depreciate.
   */
  function playerValue(p) {
    if (!p) return 0;
    var base = (p.ca || 0) * (p.ca || 0) * 150;
    if ((p.age || 25) < 23) base *= 1.3;
    if ((p.age || 25) > 30) base *= Math.max(0.3, 1 - ((p.age || 25) - 30) * 0.1);
    return Math.round(base);
  }

  /** Safe runtime call into ratings.playerValue — falls back to local playerValue. */
  function valueOf(p) {
    if (!p) return 0;
    if (FM.ratings && typeof FM.ratings.playerValue === 'function') {
      var v = FM.ratings.playerValue(p);
      if (typeof v === 'number' && isFinite(v) && v >= 0) return Math.round(v);
    }
    // Local fallback (also used by the new contract system directly).
    return playerValue(p);
  }

  /** Safe runtime call into ratings.suggestedWage — falls back to caToWage. */
  function wageOf(p) {
    if (!p) return 0;
    if (FM.ratings && typeof FM.ratings.suggestedWage === 'function') {
      var w = FM.ratings.suggestedWage(p);
      if (typeof w === 'number' && isFinite(w) && w >= 0) return Math.round(w);
    }
    return caToWage(p.ca || 0);
  }

  /** Runtime news push (events.js loads later; guard until available). */
  function pushNews(over) {
    if (FM.events && typeof FM.events.pushNews === 'function') {
      return FM.events.pushNews(over);
    }
    // events not yet wired — append minimally so nothing is silently lost.
    var n = FM.factory.makeNews(over);
    if (S().news) S().news.push(n);
    return n;
  }

  /* =========================================================================
   * Listing registry maintenance.
   * Rebuild the AI sell-list whenever season/round moved or window (re)opened.
   * ========================================================================= */
  function refreshListings(force) {
    var s = S();
    if (!force && _listingSeason === s.season && _listingRound === s.round) return;
    _listed = {};
    _listingSeason = s.season;
    _listingRound = s.round;

    var rng = aiRng('listings');
    var teamIds = Object.keys(s.teams || {});
    for (var t = 0; t < teamIds.length; t++) {
      var team = s.teams[teamIds[t]];
      if (!team || !team.isAI) continue;            // human team never auto-lists
      var ids = (team.playerIds || []).slice();

      // Rank squad by CA within each group; surplus + low performers get listed.
      var byGroup = { GK: [], DF: [], MF: [], FW: [] };
      for (var i = 0; i < ids.length; i++) {
        var p = s.players[ids[i]];
        if (!p) continue;
        var g = FM.POS_DETAIL_GROUP[p.posDetail] || 'MF';
        byGroup[g].push(p);
      }
      for (var g2 in byGroup) {
        if (!Object.prototype.hasOwnProperty.call(byGroup, g2)) continue;
        var arr = byGroup[g2];
        arr.sort(function (a, b) { return (b.ca || 0) - (a.ca || 0); });
        var floor = GROUP_FLOOR[g2] || 3;
        // Anyone beyond the floor is surplus; list with probability rising for
        // the weakest. Always keep enough bodies to field a team.
        for (var k = floor; k < arr.length; k++) {
          var depthFactor = (k - floor + 1) / Math.max(1, arr.length - floor);
          if (rng() < 0.35 + 0.45 * depthFactor) {
            _listed[arr[k].id] = true;
          }
        }
      }
    }
  }

  /* =========================================================================
   * PUBLIC: setWindow(open)
   * ========================================================================= */
  function setWindow(open) {
    var s = S();
    var was = !!s.transferWindowOpen;
    s.transferWindowOpen = !!open;
    if (s.transferWindowOpen && !was) {
      refreshListings(true);    // fresh listings each time the window opens
    }
    if (FM.bus && typeof FM.bus.emit === 'function') {
      FM.bus.emit(FM.EVENTS.STATE_CHANGED, { reason: 'transferWindow', open: s.transferWindowOpen });
    }
  }

  /* =========================================================================
   * PUBLIC: isWindowOpen() -> boolean
   * Transfer windows: rounds 0-4 (pre-season) and 18+ (end-of-season).
   * Syncs FM.state.transferWindowOpen as a side-effect.
   * ========================================================================= */
  function isWindowOpen() {
    var s = S();
    var round = s.round || 0;
    var open = round <= 4 || round >= 18;
    s.transferWindowOpen = open;
    return open;
  }

  /* =========================================================================
   * PUBLIC: market(filter) -> Player[]
   * Free agents + AI-listed players, filterable.
   * filter (all optional):
   *   { posGroup, posDetail, maxFee, minCA, maxAge, freeOnly, query,
   *     excludeTeamId, sort:'fee'|'ca'|'value'|'age'|'name', limit }
   * ========================================================================= */
  function market(filter) {
    filter = filter || {};
    var s = S();
    refreshListings(false);

    var pool = [];
    var seen = {};

    // 1) free agents
    var fa = s.freeAgents || [];
    for (var i = 0; i < fa.length; i++) {
      var p = s.players[fa[i]];
      if (p && !seen[p.id]) { pool.push(p); seen[p.id] = true; }
    }
    // 2) AI-listed players
    for (var id in _listed) {
      if (!Object.prototype.hasOwnProperty.call(_listed, id)) continue;
      var lp = s.players[id];
      if (!lp || seen[lp.id]) continue;
      if (lp.teamId === s.myTeamId) continue;       // don't list my own players
      pool.push(lp); seen[lp.id] = true;
    }

    var out = pool.filter(function (p) {
      if (!p) return false;
      if (filter.freeOnly && p.teamId !== null) return false;
      if (filter.excludeTeamId && p.teamId === filter.excludeTeamId) return false;
      if (filter.posGroup && (FM.POS_DETAIL_GROUP[p.posDetail] !== filter.posGroup)) return false;
      if (filter.posDetail && p.posDetail !== filter.posDetail) return false;
      if (filter.minCA != null && (p.ca || 0) < filter.minCA) return false;
      if (filter.maxAge != null && (p.age || 0) > filter.maxAge) return false;
      if (filter.query) {
        var q = String(filter.query).toLowerCase();
        if (String(p.name || '').toLowerCase().indexOf(q) === -1) return false;
      }
      if (filter.maxFee != null && askingPrice(p) > filter.maxFee) return false;
      return true;
    });

    // sort
    var sortKey = filter.sort || 'value';
    out.sort(function (a, b) {
      switch (sortKey) {
        case 'fee':   return askingPrice(a) - askingPrice(b);
        case 'ca':    return (b.ca || 0) - (a.ca || 0);
        case 'age':   return (a.age || 0) - (b.age || 0);
        case 'name':  return String(a.name).localeCompare(String(b.name));
        case 'value':
        default:      return valueOf(b) - valueOf(a);
      }
    });

    if (filter.limit != null && filter.limit >= 0) out = out.slice(0, filter.limit);
    return out;
  }

  /* =========================================================================
   * PUBLIC: askingPrice(p) -> number
   * Free agents are free (fee 0). Owned players cost
   *   value * multiplier,  multiplier in ~[1.1, 1.4]
   * rising with contract years remaining (a tied-down player is dearer) and
   * with the selling club's reluctance. Deterministic per player+window.
   * ========================================================================= */
  function askingPrice(p) {
    if (!p) return 0;
    if (p.teamId === null || p.teamId === undefined) return 0;   // free agent: no fee

    var val = valueOf(p);
    // Support both contract.years and contract.yearsLeft (new system).
    var years = 1;
    if (p.contract) {
      if (p.contract.yearsLeft != null) years = p.contract.yearsLeft;
      else if (p.contract.years != null) years = p.contract.years;
    }

    // contract leverage: 0 yrs -> ~1.05 (can leave soon), 4+ yrs -> ~1.40
    var yearsFactor = 1.05 + 0.09 * FM.clamp(years, 0, 4);   // 1.05 .. 1.41

    // small deterministic per-player jitter so prices aren't all identical,
    // stable within a window (seeded by id + season).
    var s = S();
    var jr = FM.makeRng(FM.hashStr('ask:' + p.id + ':' + (s.season || 1)));
    var jitter = 0.97 + 0.06 * jr();                          // 0.97 .. 1.03

    var mult = FM.clamp(yearsFactor * jitter, 1.05, 1.45);
    return Math.max(0, Math.round(val * mult));
  }

  /* =========================================================================
   * Internal: shared squad-add / squad-remove with finance & cap effects.
   * ========================================================================= */

  /** Detach a player from its current owner (team squad or free-agent pool). */
  function detach(player) {
    var s = S();
    if (player.teamId) {
      var old = s.teams[player.teamId];
      if (old && old.playerIds) {
        var idx = old.playerIds.indexOf(player.id);
        if (idx !== -1) old.playerIds.splice(idx, 1);
      }
    } else {
      var fi = (s.freeAgents || []).indexOf(player.id);
      if (fi !== -1) s.freeAgents.splice(fi, 1);
    }
  }

  /** Attach a player to a team and rewrite teamId. */
  function attachToTeam(player, team) {
    if (team.playerIds.indexOf(player.id) === -1) team.playerIds.push(player.id);
    player.teamId = team.id;
    delete _listed[player.id];     // no longer on the market once bought
  }

  /** Send a player to the free-agent pool. */
  function attachToFreeAgents(player) {
    var s = S();
    if (!s.freeAgents) s.freeAgents = [];
    if (s.freeAgents.indexOf(player.id) === -1) s.freeAgents.push(player.id);
    player.teamId = null;
    delete _listed[player.id];
  }

  /* =========================================================================
   * Internal: buyPlayer(buyerTeamId, playerId, fee)
   * Core finance-and-squad move used by both buy() and makeOffer().
   * Assumes all validation is already done by the caller.
   * ========================================================================= */
  function buyPlayer(buyerTeamId, playerId, fee) {
    var s = S();
    var buyer = getTeam(buyerTeamId);
    var player = getPlayer(playerId);
    if (!buyer || !player) return { ok: false, reason: 'no_player' };

    var seller = player.teamId ? getTeam(player.teamId) : null;
    detach(player);

    var fin = buyer.finances;
    var fromBudget = Math.min(fee, fin.transferBudget || 0);
    fin.transferBudget = (fin.transferBudget || 0) - fromBudget;
    fin.balance = (fin.balance || 0) - (fee - fromBudget);

    if (seller) {
      seller.finances.balance = (seller.finances.balance || 0) + fee;
      seller.finances.transferBudget = (seller.finances.transferBudget || 0) + fee;
    }

    var newWage = wageOf(player);
    attachToTeam(player, buyer);
    player.contract = { wage: newWage, years: 3, yearsLeft: 3 };
    player.morale = FM.clamp((player.morale || 60) + 5, 0, 100);
    player._contractWarningSent = false;

    pushNews({
      type: 'transfer_in',
      title: player.name + ' signs for ' + buyer.name,
      body: buyer.name + ' have completed the signing of ' + player.name +
            ' (' + FM.POS_LABEL[player.posDetail] + ') for ' + fee + ' credits.',
      meta: { playerId: player.id, buyerId: buyer.id, sellerId: seller ? seller.id : null, fee: fee }
    });
    if (seller) {
      pushNews({
        type: 'transfer_out',
        title: player.name + ' leaves ' + seller.name,
        body: seller.name + ' have sold ' + player.name + ' to ' + buyer.name +
              ' for ' + fee + ' credits.',
        meta: { playerId: player.id, buyerId: buyer.id, sellerId: seller.id, fee: fee }
      });
    }

    if (FM.bus && typeof FM.bus.emit === 'function') {
      FM.bus.emit(FM.EVENTS.TRANSFER_DONE, {
        playerId: player.id, buyerId: buyer.id, sellerId: seller ? seller.id : null, fee: fee
      });
    }
    return { ok: true, fee: fee };
  }

  /* =========================================================================
   * PUBLIC: buy(buyerTeamId, playerId, offer) -> {ok, reason?, fee?}
   * Validates: window open, players/teams exist, not already owned by buyer,
   * squad not over SQUAD_SIZE, fee affordable (transferBudget+balance),
   * wage fits wageBudget. Moves the player, debits the buyer, credits the
   * seller, signs a new contract at suggested wage, pushes transfer news.
   * `offer` is the fee the buyer is willing to pay; must meet askingPrice.
   * ========================================================================= */
  function buy(buyerTeamId, playerId, offer) {
    var s = S();
    var buyer = getTeam(buyerTeamId);
    var player = getPlayer(playerId);

    if (!s.transferWindowOpen) return { ok: false, reason: 'window_closed' };
    if (!buyer) return { ok: false, reason: 'no_buyer' };
    if (!player) return { ok: false, reason: 'no_player' };
    if (player.teamId === buyerTeamId) return { ok: false, reason: 'already_owned' };
    if ((buyer.playerIds || []).length >= FM.SQUAD_SIZE) {
      return { ok: false, reason: 'squad_full' };
    }

    var ask = askingPrice(player);
    var fee = Math.max(0, Math.round(offer != null ? offer : ask));
    if (fee < ask) return { ok: false, reason: 'offer_too_low', fee: ask };

    // affordability: fee comes from transferBudget first, overflow from balance.
    var fin = buyer.finances;
    var spendable = (fin.transferBudget || 0) + (fin.balance || 0);
    if (fee > spendable) return { ok: false, reason: 'cant_afford', fee: fee };

    // wage cap: new wage must fit remaining weekly wage budget.
    var newWage = wageOf(player);
    var billAfter = teamWageBill(buyer) + newWage;
    if (billAfter > (fin.wageBudget || 0)) {
      return { ok: false, reason: 'over_wage_budget', fee: fee };
    }

    return buyPlayer(buyerTeamId, playerId, fee);
  }

  /* =========================================================================
   * PUBLIC: sell(sellerTeamId, playerId) -> {ok, reason?, fee?}
   * Lists+completes a sale of one of the seller's players. The fee is the
   * player's asking price; the buyer is an AI club that needs the position and
   * can afford it, else the player is released to free agents for a part fee.
   * Refuses to sell below the squad floor for that position group.
   * ========================================================================= */
  function sell(sellerTeamId, playerId) {
    var s = S();
    var seller = getTeam(sellerTeamId);
    var player = getPlayer(playerId);

    if (!s.transferWindowOpen) return { ok: false, reason: 'window_closed' };
    if (!seller) return { ok: false, reason: 'no_seller' };
    if (!player) return { ok: false, reason: 'no_player' };
    if (player.teamId !== sellerTeamId) return { ok: false, reason: 'not_owned' };

    var group = FM.POS_DETAIL_GROUP[player.posDetail] || 'MF';
    if (countGroup(seller, group) <= (GROUP_FLOOR[group] || 3)) {
      return { ok: false, reason: 'squad_too_thin' };
    }

    var fee = askingPrice(player);
    if (fee <= 0) {
      // a free-valued player: still allow release at a nominal value.
      fee = Math.max(0, Math.round(valueOf(player) * 1.0));
    }

    // Find an AI buyer that needs this group, can afford the fee, and fits wages.
    var buyer = findAIBuyer(player, fee, seller.id);

    detach(player);

    if (buyer) {
      var fin = buyer.finances;
      var fromBudget = Math.min(fee, fin.transferBudget || 0);
      fin.transferBudget = (fin.transferBudget || 0) - fromBudget;
      fin.balance = (fin.balance || 0) - (fee - fromBudget);
      attachToTeam(player, buyer);
      player.contract = { wage: wageOf(player), years: 3, yearsLeft: 3 };
      player._contractWarningSent = false;

      seller.finances.balance = (seller.finances.balance || 0) + fee;
      seller.finances.transferBudget = (seller.finances.transferBudget || 0) + fee;

      pushNews({
        type: 'transfer_out',
        title: player.name + ' sold to ' + buyer.name,
        body: seller.name + ' have sold ' + player.name + ' to ' + buyer.name +
              ' for ' + fee + ' credits.',
        meta: { playerId: player.id, buyerId: buyer.id, sellerId: seller.id, fee: fee }
      });
      if (FM.bus && typeof FM.bus.emit === 'function') {
        FM.bus.emit(FM.EVENTS.TRANSFER_DONE, {
          playerId: player.id, buyerId: buyer.id, sellerId: seller.id, fee: fee
        });
      }
      return { ok: true, fee: fee };
    }

    // No buyer: release to free agents. Seller still recoups a release fee
    // (half value) to model a small severance/loan saving; player's contract
    // is torn up.
    var releaseFee = Math.round(valueOf(player) * 0.5);
    attachToFreeAgents(player);
    seller.finances.balance = (seller.finances.balance || 0) + releaseFee;
    seller.finances.transferBudget = (seller.finances.transferBudget || 0) + releaseFee;

    pushNews({
      type: 'transfer_out',
      title: player.name + ' released by ' + seller.name,
      body: seller.name + ' could not find a buyer and have released ' +
            player.name + ' to free agency.',
      meta: { playerId: player.id, buyerId: null, sellerId: seller.id, fee: releaseFee }
    });
    if (FM.bus && typeof FM.bus.emit === 'function') {
      FM.bus.emit(FM.EVENTS.TRANSFER_DONE, {
        playerId: player.id, buyerId: null, sellerId: seller.id, fee: releaseFee
      });
    }
    return { ok: true, fee: releaseFee };
  }

  /** Locate a suitable AI club to buy `player` for `fee`. Deterministic order. */
  function findAIBuyer(player, fee, excludeTeamId) {
    var s = S();
    var group = FM.POS_DETAIL_GROUP[player.posDetail] || 'MF';
    var ids = Object.keys(s.teams || {});
    var newWage = wageOf(player);
    var candidates = [];
    for (var i = 0; i < ids.length; i++) {
      var t = s.teams[ids[i]];
      if (!t || !t.isAI) continue;
      if (t.id === excludeTeamId) continue;
      if ((t.playerIds || []).length >= FM.SQUAD_SIZE) continue;
      // needs the position (below the floor) OR has a clear depth gap.
      var have = countGroup(t, group);
      var needs = have < (GROUP_FLOOR[group] || 3) + 1;
      if (!needs) continue;
      var fin = t.finances;
      if (((fin.transferBudget || 0) + (fin.balance || 0)) < fee) continue;
      if (teamWageBill(t) + newWage > (fin.wageBudget || 0)) continue;
      candidates.push(t);
    }
    if (!candidates.length) return null;
    // prefer the club with the most need (lowest coverage), reputation tiebreak.
    candidates.sort(function (a, b) {
      var ca = countGroup(a, group), cb = countGroup(b, group);
      if (ca !== cb) return ca - cb;
      return (b.reputation || 0) - (a.reputation || 0);
    });
    return candidates[0];
  }

  /* =========================================================================
   * PUBLIC: makeOffer(pid, fee, wageOffer, years) -> {status, counter?, reason?}
   * Negotiated offer flow for the human manager buying a player.
   *   status 'accepted'  -> transfer completed immediately via buyPlayer().
   *   status 'counter'   -> selling club wants more; returns counter-offer object.
   *   status 'rejected'  -> offer too low; no deal.
   * Validates player exists, not already on myTeam, and window is open.
   * ========================================================================= */
  function makeOffer(pid, fee, wageOffer, years) {
    var s = S();
    var p = getPlayer(pid);
    if (!p) return { status: 'rejected', reason: 'Player not found' };
    if (p.teamId === s.myTeamId) return { status: 'rejected', reason: 'Already on your team' };
    if (!s.transferWindowOpen) return { status: 'rejected', reason: 'Transfer window closed' };

    var value = playerValue(p);
    var currentWage = (p.contract && p.contract.wage != null) ? p.contract.wage : caToWage(p.ca || 0);
    var minWage = currentWage * 0.95;

    // Accept: fee >= 90% of value AND wage >= 95% of current/bracket wage.
    if (fee >= value * 0.9 && wageOffer >= minWage) {
      var result = buyPlayer(s.myTeamId, pid, fee);
      if (result.ok) return { status: 'accepted', fee: result.fee };
      // buyPlayer failed for a finance/squad reason — surface that.
      return { status: 'rejected', reason: result.reason || 'Transfer could not be completed' };
    }

    // Counter: fee >= 70% of value but below the acceptance threshold.
    if (fee >= value * 0.7) {
      return {
        status: 'counter',
        counter: {
          fee: Math.round(value * 0.95),
          wage: caToWage(p.ca || 0),
          years: 3
        }
      };
    }

    // Rejected.
    return { status: 'rejected', reason: 'Offer too low' };
  }

  /* =========================================================================
   * PUBLIC: renewContract(pid | playerObj, newWage, years) -> {ok, reason?}
   * Re-sign a player on myTeam. Refuses if the new wage is below 90% of the
   * current wage (player won't accept a significant pay cut).
   * Also usable as a generic contract renewal for any owned player.
   * ========================================================================= */
  function renewContract(player, wage, years) {
    var p = (typeof player === 'string') ? getPlayer(player) : player;
    if (!p) return { ok: false, reason: 'no_player' };

    var s = S();
    var myTeam = s.myTeamId ? getTeam(s.myTeamId) : null;

    // If called from the human manager context (pid in myTeam), enforce wage floor.
    if (myTeam && myTeam.playerIds && myTeam.playerIds.indexOf(p.id) !== -1) {
      var currentWage = (p.contract && p.contract.wage != null) ? p.contract.wage : 0;
      var newWageVal = Math.max(0, Math.round(wage != null ? wage : wageOf(p)));
      if (currentWage > 0 && newWageVal < currentWage * 0.9) {
        return { ok: false, reason: 'Below current wage' };
      }
      var newYearsVal = FM.clamp(Math.round(years != null ? years : 3), 1, 5);
      // Check wage budget.
      var fin = myTeam.finances;
      var billAfter = teamWageBill(myTeam) - currentWage + newWageVal;
      if (billAfter > (fin.wageBudget || 0)) {
        return { ok: false, reason: 'over_wage_budget' };
      }
      p.contract = { wage: newWageVal, years: newYearsVal, yearsLeft: newYearsVal };
      p.morale = FM.clamp((p.morale || 60) + 3, 0, 100);
      p._contractWarningSent = false;
      pushNews({
        type: 'board',
        title: p.name + ' signs new deal',
        body: p.name + ' has agreed a new ' + newYearsVal + '-year contract at ' + myTeam.name + '.',
        meta: { playerId: p.id, teamId: myTeam.id, wage: newWageVal, years: newYearsVal }
      });
      return { ok: true };
    }

    // Generic path (AI or non-myTeam re-sign).
    var team2 = p.teamId ? getTeam(p.teamId) : null;
    var newWage2 = Math.max(0, Math.round(wage != null ? wage : wageOf(p)));
    var newYears2 = FM.clamp(Math.round(years != null ? years : 3), 1, 5);

    if (team2) {
      var fin2 = team2.finances;
      var curW = (p.contract && p.contract.wage) ? p.contract.wage : 0;
      var bill2 = teamWageBill(team2) - curW + newWage2;
      if (bill2 > (fin2.wageBudget || 0)) {
        return { ok: false, reason: 'over_wage_budget' };
      }
    }

    p.contract = { wage: newWage2, years: newYears2, yearsLeft: newYears2 };
    p.morale = FM.clamp((p.morale || 60) + 3, 0, 100);
    p._contractWarningSent = false;
    pushNews({
      type: 'board',
      title: p.name + ' signs new deal',
      body: p.name + ' has agreed a new ' + newYears2 + '-year contract' +
            (team2 ? ' at ' + team2.name : '') + '.',
      meta: { playerId: p.id, teamId: team2 ? team2.id : null, wage: newWage2, years: newYears2 }
    });
    return { ok: true };
  }

  /* =========================================================================
   * PUBLIC: releasePlayer(pid) -> {ok, reason?}
   * Release a player from myTeam to the free-agent pool immediately.
   * No fee received; squad floor is NOT enforced (human decision).
   * ========================================================================= */
  function releasePlayer(pid) {
    var s = S();
    var p = getPlayer(pid);
    if (!p) return { ok: false, reason: 'Player not found' };

    var myTeam = s.myTeamId ? getTeam(s.myTeamId) : null;
    if (!myTeam) return { ok: false, reason: 'No player team found' };
    if (myTeam.playerIds.indexOf(pid) === -1) return { ok: false, reason: 'Player not on your team' };

    var idx = myTeam.playerIds.indexOf(pid);
    if (idx !== -1) myTeam.playerIds.splice(idx, 1);
    attachToFreeAgents(p);

    pushNews({
      type: 'transfer_out',
      title: p.name + ' released by ' + myTeam.name,
      body: myTeam.name + ' have released ' + p.name + ' from their squad.',
      meta: { playerId: p.id, teamId: myTeam.id }
    });

    if (FM.bus && typeof FM.bus.emit === 'function') {
      FM.bus.emit(FM.EVENTS.TRANSFER_DONE, {
        playerId: p.id, buyerId: null, sellerId: myTeam.id, fee: 0
      });
    }
    return { ok: true };
  }

  /* =========================================================================
   * PUBLIC: listFreeAgents() -> Player[]
   * Return up to 20 free agents (players with no team or expired contracts).
   * ========================================================================= */
  function listFreeAgents() {
    var s = S();
    var result = [];
    var seen = {};

    // From the freeAgents pool.
    var fa = s.freeAgents || [];
    for (var i = 0; i < fa.length && result.length < 20; i++) {
      var p = s.players[fa[i]];
      if (p && !seen[p.id]) { result.push(p); seen[p.id] = true; }
    }

    // Also sweep all players for contract.yearsLeft <= 0 (expired but not yet detached).
    var pids = Object.keys(s.players || {});
    for (var j = 0; j < pids.length && result.length < 20; j++) {
      var pp = s.players[pids[j]];
      if (!pp || seen[pp.id]) continue;
      if (!pp.teamId && !seen[pp.id]) { result.push(pp); seen[pp.id] = true; }
      else if (pp.contract && pp.contract.yearsLeft != null && pp.contract.yearsLeft <= 0 && !seen[pp.id]) {
        result.push(pp); seen[pp.id] = true;
      }
    }

    return result.slice(0, 20);
  }

  /* =========================================================================
   * PUBLIC: signFreeAgent(pid, wage, years) -> {ok, reason?}
   * Sign a free agent to myTeam.
   * Checks: player is a free agent, squad not full (max 30), wage budget.
   * ========================================================================= */
  function signFreeAgent(pid, wage, years) {
    var s = S();
    var p = getPlayer(pid);
    if (!p) return { ok: false, reason: 'Player not found' };
    if (p.teamId) return { ok: false, reason: 'Player is not a free agent' };

    var myTeam = s.myTeamId ? getTeam(s.myTeamId) : null;
    if (!myTeam) return { ok: false, reason: 'Your team not found' };

    var MAX_SQUAD = 30;  // free-agent signings use a relaxed cap of 30
    if ((myTeam.playerIds || []).length >= MAX_SQUAD) {
      return { ok: false, reason: 'Squad full (max ' + MAX_SQUAD + ')' };
    }

    var newWage = Math.max(0, Math.round(wage != null ? wage : wageOf(p)));
    var newYears = FM.clamp(Math.round(years != null ? years : 3), 1, 5);

    var fin = myTeam.finances;
    var billAfter = teamWageBill(myTeam) + newWage;
    if (billAfter > (fin.wageBudget || 0)) {
      return { ok: false, reason: 'over_wage_budget' };
    }

    // Remove from freeAgents pool.
    if (s.freeAgents) {
      var fi = s.freeAgents.indexOf(pid);
      if (fi !== -1) s.freeAgents.splice(fi, 1);
    }

    attachToTeam(p, myTeam);
    p.contract = { wage: newWage, years: newYears, yearsLeft: newYears };
    p.morale = FM.clamp((p.morale || 60) + 5, 0, 100);
    p._contractWarningSent = false;

    pushNews({
      type: 'transfer_in',
      title: p.name + ' joins ' + myTeam.name,
      body: myTeam.name + ' have signed free agent ' + p.name +
            ' (' + FM.POS_LABEL[p.posDetail] + ') on a ' + newYears + '-year deal.',
      meta: { playerId: p.id, buyerId: myTeam.id, sellerId: null, fee: 0 }
    });

    if (FM.bus && typeof FM.bus.emit === 'function') {
      FM.bus.emit(FM.EVENTS.TRANSFER_DONE, {
        playerId: p.id, buyerId: myTeam.id, sellerId: null, fee: 0
      });
    }
    return { ok: true };
  }

  /* =========================================================================
   * PUBLIC: weeklyContractTick()
   * Called each match week (round advance). Decrements yearsLeft by 1/22
   * (one match week out of 22 in a season). Warns when < 0.5 years remain;
   * automatically releases players when yearsLeft <= 0.
   * ========================================================================= */
  function weeklyContractTick() {
    var s = S();
    var myTeam = s.myTeamId ? getTeam(s.myTeamId) : null;
    if (!myTeam || !myTeam.playerIds) return;

    var toRelease = [];
    var ids = myTeam.playerIds.slice();   // snapshot — we mutate during iteration

    for (var i = 0; i < ids.length; i++) {
      var p = s.players[ids[i]];
      if (!p || !p.contract) continue;
      if (p.contract.yearsLeft == null) {
        // Migrate old contracts that only have `years` to the new system.
        p.contract.yearsLeft = p.contract.years != null ? p.contract.years : 1;
      }

      p.contract.yearsLeft -= (1 / 22);

      // Warn when under 6 months (0.5 years) of contract remaining.
      if (p.contract.yearsLeft < 0.5 && !p._contractWarningSent) {
        p._contractWarningSent = true;
        pushNews({
          type: 'board',
          title: p.name + '\'s contract expiring',
          body: p.name + '\'s contract at ' + myTeam.name +
                ' has less than 6 months to run. Consider offering a new deal.',
          meta: { playerId: p.id, teamId: myTeam.id }
        });
      }

      // Release when contract expires.
      if (p.contract.yearsLeft <= 0) {
        toRelease.push(p);
      }
    }

    for (var j = 0; j < toRelease.length; j++) {
      var rp = toRelease[j];
      var idx = myTeam.playerIds.indexOf(rp.id);
      if (idx !== -1) myTeam.playerIds.splice(idx, 1);
      rp.teamId = null;
      if (!s.freeAgents) s.freeAgents = [];
      if (s.freeAgents.indexOf(rp.id) === -1) s.freeAgents.push(rp.id);
      pushNews({
        type: 'board',
        title: rp.name + ' leaves ' + myTeam.name,
        body: rp.name + '\'s contract at ' + myTeam.name +
              ' has expired. They are now a free agent.',
        meta: { playerId: rp.id, teamId: myTeam.id }
      });
    }
  }

  /* =========================================================================
   * PUBLIC: getTransferBudget(tid) -> number
   * Returns the transferBudget of the given team, or 0 if unavailable.
   * ========================================================================= */
  function getTransferBudget(tid) {
    var s = S();
    return (s.teams && s.teams[tid] &&
            s.teams[tid].finances &&
            s.teams[tid].finances.transferBudget) || 0;
  }

  /* =========================================================================
   * PUBLIC: runAITransfers() -> NewsItem[]
   * Every AI club, in deterministic order, fills its most urgent position gap
   * by signing the best affordable market target, and offloads clear surplus.
   * Budget and wage caps strictly enforced. Returns the news generated.
   * ========================================================================= */
  function runAITransfers() {
    var s = S();
    if (!s.transferWindowOpen) return [];
    refreshListings(true);

    var newsBefore = (s.news || []).length;

    var teamIds = Object.keys(s.teams || {});
    // deterministic team order
    teamIds.sort();

    for (var t = 0; t < teamIds.length; t++) {
      var team = s.teams[teamIds[t]];
      if (!team || !team.isAI) continue;
      if (team.id === s.myTeamId) continue;

      runAITransfersForTeam(team);
    }

    // Return only the news items created during this call.
    var created = (s.news || []).slice(newsBefore);
    return created;
  }

  /** One AI club's window business: sell surplus, then buy for gaps. */
  function runAITransfersForTeam(team) {
    var s = S();
    var rng = aiRng('biz:' + team.id);

    // ---- 1) sell clear surplus (beyond floor + 2 in any group) ----
    var groups = FM.POS_GROUPS;
    for (var gi = 0; gi < groups.length; gi++) {
      var g = groups[gi];
      var floor = GROUP_FLOOR[g] || 3;
      // gather this group's players sorted weakest-first
      var members = [];
      for (var i = 0; i < team.playerIds.length; i++) {
        var pp = s.players[team.playerIds[i]];
        if (pp && FM.POS_DETAIL_GROUP[pp.posDetail] === g) members.push(pp);
      }
      members.sort(function (a, b) { return (a.ca || 0) - (b.ca || 0); });
      // only sell while we stay above floor; sell at most one per group per run
      if (members.length > floor + 2 && rng() < 0.5) {
        var victim = members[0];
        // direct AI->AI/free-agent sale via the same path used by sell()
        sellByAI(team, victim);
      }
    }

    // ---- 2) buy for the most urgent gap ----
    // pick the group furthest below floor; if none below floor, maybe upgrade.
    var worstGroup = null, worstDeficit = 0;
    for (var gj = 0; gj < groups.length; gj++) {
      var gg = groups[gj];
      var have = countGroup(team, gg);
      var deficit = (GROUP_FLOOR[gg] || 3) - have;
      if (deficit > worstDeficit) { worstDeficit = deficit; worstGroup = gg; }
    }

    var targetGroup = worstGroup;
    var upgradeMode = false;
    if (!targetGroup) {
      // squad is complete; occasionally pursue an upgrade if money is healthy.
      if (rng() < 0.4 && (team.finances.transferBudget || 0) > FM.TUNING.VALUE_BASE) {
        targetGroup = groups[Math.floor(rng() * groups.length)];
        upgradeMode = true;
      }
    }
    if (!targetGroup) return;
    if ((team.playerIds || []).length >= FM.SQUAD_SIZE && !upgradeMode) {
      // squad full but has a gap -> sell weakest non-gap player first
      makeRoomFor(team, targetGroup);
    }

    var target = pickBuyTarget(team, targetGroup, upgradeMode);
    if (!target) return;
    var fee = askingPrice(target);
    // AI uses buy() so all finance/cap rules apply identically.
    buy(team.id, target.id, fee);
  }

  /** AI completes a sale of one of its own players (mirror of public sell). */
  function sellByAI(team, player) {
    // reuse sell() but it requires window open and ownership — both hold here.
    sell(team.id, player.id);
  }

  /** Free a squad slot by releasing the weakest player NOT in the target gap. */
  function makeRoomFor(team, targetGroup) {
    var s = S();
    var weakest = null;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = s.players[team.playerIds[i]];
      if (!p) continue;
      var g = FM.POS_DETAIL_GROUP[p.posDetail] || 'MF';
      if (g === targetGroup) continue;                 // don't thin the gap further
      if (countGroup(team, g) <= (GROUP_FLOOR[g] || 3)) continue; // keep floor
      if (!weakest || (p.ca || 0) < (weakest.ca || 0)) weakest = p;
    }
    if (weakest) sell(team.id, weakest.id);
  }

  /** Choose the best market player for a group the AI can afford. */
  function pickBuyTarget(team, group, upgradeMode) {
    var pool = market({ posGroup: group, sort: 'ca' });
    var fin = team.finances;
    var spendable = (fin.transferBudget || 0) + (fin.balance || 0);
    for (var i = 0; i < pool.length; i++) {
      var p = pool[i];
      if (p.teamId === team.id) continue;
      var fee = askingPrice(p);
      if (fee > spendable) continue;
      if (teamWageBill(team) + wageOf(p) > (fin.wageBudget || 0)) continue;
      if (upgradeMode) {
        // only buy an upgrade if clearly better than the worst in that group
        var worstCA = worstInGroupCA(team, group);
        if ((p.ca || 0) <= worstCA + 2) continue;
      }
      return p;
    }
    return null;
  }

  function worstInGroupCA(team, group) {
    var s = S(), worst = 99;
    var any = false;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = s.players[team.playerIds[i]];
      if (p && FM.POS_DETAIL_GROUP[p.posDetail] === group) {
        any = true;
        if ((p.ca || 0) < worst) worst = (p.ca || 0);
      }
    }
    return any ? worst : 0;
  }

  /* =========================================================================
   * PUBLIC SURFACE
   * ========================================================================= */
  return {
    // --- original required API ---
    market: market,
    askingPrice: askingPrice,
    buy: buy,
    sell: sell,
    runAITransfers: runAITransfers,
    setWindow: setWindow,

    // --- original extras / aliases ---
    renewContract: renewContract,
    listMarket: market,
    estimateFee: askingPrice,
    makeBid: buy,
    acceptBid: buy,

    // --- new contract system ---
    makeOffer: makeOffer,
    releasePlayer: releasePlayer,
    listFreeAgents: listFreeAgents,
    signFreeAgent: signFreeAgent,
    isWindowOpen: isWindowOpen,
    weeklyContractTick: weeklyContractTick,
    getTransferBudget: getTransferBudget,
    caToWage: caToWage,
    playerValue: playerValue
  };
})();
