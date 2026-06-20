/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * season.js  (load #7)  —  mounts FM.season
 *
 * Responsibility: the season life-cycle.
 *   - fixtures (double round-robin home/away)
 *   - league table (points > GD > GF > wins > name, per FM.TABLE_TIEBREAK)
 *   - playRound: simulate every AI fixture of the current round via
 *     FM.match.quickSim; the human fixture takes an injected MatchResult
 *     (the UI runs that one through FM.pitch / FM.match.simulate separately)
 *   - advanceWeek: recover fitness, heal injuries (morale decay is owned by events)
 *   - endSeason: crown champion, promote/relegate (swap teams across tiers),
 *     pay prize money / dividends, archive history, age + grow every player,
 *     decrement contract years, then roll a fresh season (multi-season play)
 *
 * IRON RULE obeyed: this IIFE body performs NO cross-module FM.* calls at load
 * time. Every cross-module call (FM.match.quickSim, FM.training.developPlayer,
 * FM.events.pushNews, ...) happens only inside functions invoked at runtime.
 *
 * Public surface (EXACT keys from contract.js §14, byte-for-byte):
 *   myLeague, fixturesForRound, playRound, applyResult,
 *   recomputeTable, advanceWeek, endSeason
 * Extra helpers exposed (do NOT collide with the contract mount keys):
 *   generateFixtures, computeTable, isSeasonEnd
 * =========================================================================== */
FM.season = (function () {
  'use strict';

  /* -----------------------------------------------------------------------
   * Local convenience accessors. These are pure reads of already-loaded
   * globals (FM.*) and the live state singleton; no cross-module *calls*.
   * --------------------------------------------------------------------- */
  function S() { return FM.state; }
  function teamById(id) { return S().teams[id] || null; }
  function playerById(id) { return S().players[id] || null; }

  /** Derive a stable, reproducible per-context seed from the master seed. */
  function deriveSeed() {
    var st = S();
    var base = (st.settings && st.settings.seed != null) ? st.settings.seed : 12345;
    var key = String(base) + ':' + (st.season || 1) + ':' + (st.round || 0);
    return FM.hashStr(key);
  }

  /* =======================================================================
   * 1. FIXTURES — double round-robin, home & away.
   * Uses the circle ("polygon") scheduling method so every team plays every
   * other team exactly twice (once home, once away) across ROUNDS_PER_SEASON.
   * Deterministic given the team order + an optional rng for the home/away
   * coin-flip per pairing in the first half of the season.
   * ===================================================================== */

  /**
   * Build a double round-robin schedule for a list of team ids.
   * @param {Array<string>} teamIds
   * @param {function():number=} rng - optional seeded prng; defaults to deterministic
   * @returns {Array<Fixture>}
   */
  function generateFixtures(teamIds, rng) {
    var ids = (teamIds || []).slice();
    if (ids.length < 2) return [];

    // Circle method needs an even count; insert a BYE sentinel if odd.
    var BYE = null;
    if (ids.length % 2 !== 0) ids.push(BYE);

    var n = ids.length;
    var roundsFirstHalf = n - 1;          // single round-robin length
    var half = n / 2;
    var rnd = typeof rng === 'function' ? rng : FM.makeRng(deriveSeed());

    var fixtures = [];
    // fixed[0] stays put; the rest rotate.
    var arr = ids.slice();

    for (var r = 0; r < roundsFirstHalf; r++) {
      var firstRound = r + 1;             // rounds are 1-based
      var secondRound = r + 1 + roundsFirstHalf;
      for (var i = 0; i < half; i++) {
        var a = arr[i];
        var b = arr[n - 1 - i];
        if (a === BYE || b === BYE) continue;

        // Decide home/away for the first leg. A small seeded coin-flip keeps
        // the home/away split balanced yet reproducible.
        var aHome = (i === 0) ? (r % 2 === 0) : (rnd() < 0.5);

        var homeFirst = aHome ? a : b;
        var awayFirst = aHome ? b : a;

        // First leg
        fixtures.push(FM.factory.makeFixture({
          round: firstRound, homeId: homeFirst, awayId: awayFirst
        }));
        // Return leg (venues swapped) in the second half of the season
        fixtures.push(FM.factory.makeFixture({
          round: secondRound, homeId: awayFirst, awayId: homeFirst
        }));
      }
      // Rotate all but the first element clockwise.
      arr = rotate(arr);
    }

    fixtures.sort(function (x, y) { return x.round - y.round; });
    return fixtures;
  }

  function rotate(arr) {
    // Keep index 0 fixed, rotate the remainder by one step.
    if (arr.length <= 2) return arr.slice();
    var out = new Array(arr.length);
    out[0] = arr[0];
    out[1] = arr[arr.length - 1];
    for (var i = 2; i < arr.length; i++) out[i] = arr[i - 1];
    return out;
  }

  /* =======================================================================
   * 2. LEAGUE LOOKUP
   * ===================================================================== */

  /** @returns {League} the league my team currently belongs to. */
  function myLeague() {
    var st = S();
    var me = teamById(st.myTeamId);
    if (me) {
      var lg = leagueById(me.leagueId);
      if (lg) return lg;
    }
    // Fallback: scan leagues for one containing myTeamId, else the top tier.
    var leagues = st.leagues || [];
    for (var i = 0; i < leagues.length; i++) {
      if (st.myTeamId && leagues[i].teamIds.indexOf(st.myTeamId) !== -1) return leagues[i];
    }
    return topTierLeague();
  }

  function leagueById(id) {
    var leagues = S().leagues || [];
    for (var i = 0; i < leagues.length; i++) if (leagues[i].id === id) return leagues[i];
    return null;
  }

  function topTierLeague() {
    var leagues = (S().leagues || []).slice();
    if (!leagues.length) return null;
    leagues.sort(function (a, b) { return a.tier - b.tier; });
    return leagues[0];
  }

  /** @returns {League|null} the league exactly one tier below `lg`. */
  function leagueBelow(lg) {
    var leagues = S().leagues || [];
    var best = null;
    for (var i = 0; i < leagues.length; i++) {
      if (leagues[i].tier === lg.tier + 1) { best = leagues[i]; break; }
    }
    return best;
  }

  /** @returns {League|null} the league exactly one tier above `lg`. */
  function leagueAbove(lg) {
    var leagues = S().leagues || [];
    for (var i = 0; i < leagues.length; i++) {
      if (leagues[i].tier === lg.tier - 1) return leagues[i];
    }
    return null;
  }

  /* =======================================================================
   * 3. FIXTURES FOR A ROUND
   * ===================================================================== */

  /**
   * @param {League} lg
   * @param {number} round - 1-based round index
   * @returns {Array<Fixture>}
   */
  function fixturesForRound(lg, round) {
    if (!lg || !lg.fixtures) return [];
    var out = [];
    for (var i = 0; i < lg.fixtures.length; i++) {
      if (lg.fixtures[i].round === round) out.push(lg.fixtures[i]);
    }
    return out;
  }

  /* =======================================================================
   * 4. TABLE — recompute from played fixtures, then sort by tiebreaks.
   * ===================================================================== */

  /**
   * Rebuild a league's table rows from its played fixtures and sort it.
   * Mutates lg.table in place AND returns it.
   * @param {League} lg
   * @returns {Array<TableRow>}
   */
  function recomputeTable(lg) {
    if (!lg) return [];
    var rowsById = {};
    var i;
    // Seed a zeroed row for every team currently in the league.
    for (i = 0; i < lg.teamIds.length; i++) {
      rowsById[lg.teamIds[i]] = FM.factory.makeTableRow(lg.teamIds[i]);
    }

    var fx = lg.fixtures || [];
    for (i = 0; i < fx.length; i++) {
      var f = fx[i];
      if (!f.played || !f.result) continue;
      var r = f.result;
      var hr = rowsById[f.homeId];
      var ar = rowsById[f.awayId];
      // Skip results that reference teams no longer in this league (post promo).
      if (!hr || !ar) continue;
      accumulate(hr, r.homeGoals, r.awayGoals);
      accumulate(ar, r.awayGoals, r.homeGoals);
    }

    var rows = [];
    for (i = 0; i < lg.teamIds.length; i++) rows.push(rowsById[lg.teamIds[i]]);
    sortTable(rows);
    lg.table = rows;
    return rows;
  }

  /** Public alias requested by the module brief. */
  function computeTable(lg) { return recomputeTable(lg); }

  function accumulate(row, gf, ga) {
    row.played += 1;
    row.gf += gf;
    row.ga += ga;
    row.gd = row.gf - row.ga;
    if (gf > ga) { row.won += 1; row.points += FM.POINTS.win; }
    else if (gf === ga) { row.drawn += 1; row.points += FM.POINTS.draw; }
    else { row.lost += 1; row.points += FM.POINTS.loss; }
  }

  /**
   * Sort a list of TableRow in-place using FM.TABLE_TIEBREAK order.
   * All numeric keys are descending (higher is better); 'name' is ascending.
   */
  function sortTable(rows) {
    var order = FM.TABLE_TIEBREAK || ['points', 'gd', 'gf', 'won', 'name'];
    rows.sort(function (a, b) {
      for (var k = 0; k < order.length; k++) {
        var key = order[k];
        if (key === 'name') {
          var na = teamName(a.teamId), nb = teamName(b.teamId);
          if (na < nb) return -1;
          if (na > nb) return 1;
        } else {
          var va = a[key], vb = b[key];
          if (va !== vb) return vb - va; // descending
        }
      }
      return 0;
    });
    return rows;
  }

  function teamName(id) {
    var t = teamById(id);
    return t ? t.name : String(id);
  }

  /* =======================================================================
   * 5. APPLYING A RESULT — table bookkeeping + player season stats.
   * ===================================================================== */

  /**
   * Apply one finished MatchResult to a league: mark the matching fixture,
   * fold player stats, then recompute the table.
   * @param {League} lg
   * @param {MatchResult} r
   */
  function applyResult(lg, r) {
    if (!lg || !r) return;

    // Attach the result to its fixture (current round, unplayed, matching ids).
    var fx = lg.fixtures || [];
    var st = S();
    for (var i = 0; i < fx.length; i++) {
      var f = fx[i];
      if (f.round === st.round && !f.played &&
          f.homeId === r.homeId && f.awayId === r.awayId) {
        f.result = r;
        f.played = true;
        break;
      }
    }

    foldPlayerStats(r);
    applyMatchFitnessAndMorale(r);
    recomputeTable(lg);
  }

  /** Fold a match's per-player contributions into seasonStats. */
  function foldPlayerStats(r) {
    var ratings = r.playerRatings || {};
    var scorers = r.scorers || [];

    var goalCount = {};   // playerId -> goals this match
    var assistCount = {}; // playerId -> assists this match
    var j;
    for (j = 0; j < scorers.length; j++) {
      var sc = scorers[j];
      if (sc.playerId) goalCount[sc.playerId] = (goalCount[sc.playerId] || 0) + 1;
      if (sc.assistId) assistCount[sc.assistId] = (assistCount[sc.assistId] || 0) + 1;
    }

    var homeCleanSheet = (r.awayGoals === 0);
    var awayCleanSheet = (r.homeGoals === 0);

    // Anyone with a match rating is considered to have appeared.
    for (var pid in ratings) {
      if (!Object.prototype.hasOwnProperty.call(ratings, pid)) continue;
      var p = playerById(pid);
      if (!p) continue;
      var ss = p.seasonStats || (p.seasonStats = FM.factory.makeSeasonStats());

      ss.apps += 1;
      ss._ratingSum += ratings[pid];
      ss.avgRating = ss.apps > 0 ? (ss._ratingSum / ss.apps) : 0;
      ss.goals += (goalCount[pid] || 0);
      ss.assists += (assistCount[pid] || 0);

      // Clean sheet credited to GK/DF of the side that conceded nothing.
      var onHome = (p.teamId === r.homeId);
      var onAway = (p.teamId === r.awayId);
      var isDefensive = (p.posGroup === 'GK' || p.posGroup === 'DF');
      if (isDefensive) {
        if (onHome && homeCleanSheet) ss.cleanSheets += 1;
        else if (onAway && awayCleanSheet) ss.cleanSheets += 1;
      }
    }
  }

  /**
   * Players who appeared lose match fitness; morale shifts by the result.
   * Driven by FM.TUNING.FITNESS_DROP_PER_MATCH and the MORALE_* knobs.
   */
  function applyMatchFitnessAndMorale(r) {
    var T = FM.TUNING;
    var ratings = r.playerRatings || {};
    var homeDelta = moraleDelta(r.homeGoals, r.awayGoals);
    var awayDelta = moraleDelta(r.awayGoals, r.homeGoals);

    for (var pid in ratings) {
      if (!Object.prototype.hasOwnProperty.call(ratings, pid)) continue;
      var p = playerById(pid);
      if (!p) continue;
      p.fitness = FM.clamp(p.fitness - T.FITNESS_DROP_PER_MATCH, 0, 100);
      var d = (p.teamId === r.homeId) ? homeDelta
            : (p.teamId === r.awayId) ? awayDelta : 0;
      p.morale = FM.clamp(p.morale + d, 0, 100);
    }
  }

  function moraleDelta(gf, ga) {
    var T = FM.TUNING;
    if (gf > ga) return T.MORALE_WIN;
    if (gf < ga) return T.MORALE_LOSS;
    return T.MORALE_DRAW;
  }

  /* =======================================================================
   * 6. PLAY A ROUND — sim all AI fixtures; human fixture takes an injected
   * result. Advances FM.state.round and emits ROUND_ADVANCED.
   * ===================================================================== */

  /**
   * Play every fixture of the CURRENT round, across ALL leagues.
   *  - The fixture involving my team is applied from `myResult` (already
   *    simulated by the UI via FM.pitch / FM.match.simulate). If myResult is
   *    omitted, that match is also auto-simmed via FM.match.quickSim.
   *  - Every other fixture is simulated with FM.match.quickSim.
   * @param {?MatchResult} myResult
   */
  function playRound(myResult) {
    var st = S();
    var round = st.round;
    if (round < 1) round = st.round = 1; // leaving preseason
    if (round > FM.ROUNDS_PER_SEASON) return; // season already complete

    var myTeamId = st.myTeamId;
    var leagues = st.leagues || [];

    for (var li = 0; li < leagues.length; li++) {
      var lg = leagues[li];
      var fixtures = fixturesForRound(lg, round);
      for (var fi = 0; fi < fixtures.length; fi++) {
        var f = fixtures[fi];
        if (f.played) continue;

        var isMine = (myTeamId && (f.homeId === myTeamId || f.awayId === myTeamId));
        var result;
        if (isMine && myResult &&
            myResult.homeId === f.homeId && myResult.awayId === f.awayId) {
          result = myResult;
        } else {
          result = simFixture(f);
        }
        if (result) applyResult(lg, result);
      }
    }

    // Advance the league clock.
    st.round = round + 1;
    FM.bus.emit(FM.EVENTS.ROUND_ADVANCED, { round: round, season: st.season });
  }

  /**
   * Simulate one fixture with the logic-only quick sim.
   * @param {Fixture} f
   * @returns {MatchResult|null}
   */
  function simFixture(f) {
    var home = teamById(f.homeId);
    var away = teamById(f.awayId);
    if (!home || !away) return null;
    var hT = home.tactics || FM.factory.makeTactics({ formation: home.formation });
    var aT = away.tactics || FM.factory.makeTactics({ formation: away.formation });
    // FM.match.quickSim auto-picks an XI when tactics.lineup is empty.
    return FM.match.quickSim(home, away, hT, aT);
  }

  /* =======================================================================
   * 7. ADVANCE WEEK — recover fitness, heal injuries.
   * (Distinct from playRound: this is the idle-week passage of time.)
   * Morale decay is NOT done here — events.decayMorale owns it (once/week).
   * ===================================================================== */

  function advanceWeek() {
    var st = S();
    var T = FM.TUNING;
    var players = st.players || {};
    for (var pid in players) {
      if (!Object.prototype.hasOwnProperty.call(players, pid)) continue;
      var p = players[pid];

      // Fitness recovery.
      p.fitness = FM.clamp(p.fitness + T.FITNESS_RECOVER_PER_WEEK, 0, 100);

      // Morale decay is owned by events.decayMorale (via weeklyRoll /
      // generateWeeklyEvents); advanceWeek must NOT decay morale or it would
      // be applied twice per week.

      // Injury healing — one matchweek ~= 7 days.
      if (p.injuryDays > 0) {
        p.injuryDays = Math.max(0, p.injuryDays - 7);
        if (p.injuryDays === 0 && p.fitness < 100) {
          // Returning from injury caps recovery a touch lower this week.
          p.fitness = FM.clamp(p.fitness, 0, 90);
        }
      }
    }
    st.date = (st.date || 0) + 7;
    try { if (FM.scout && FM.scout.weeklyScoutTick) FM.scout.weeklyScoutTick(FM.makeRng(st.round * 777)); } catch(e) {}
    try { if (FM.transfer && FM.transfer.weeklyContractTick) FM.transfer.weeklyContractTick(); } catch(e) {}
    try { if (FM.youth && FM.youth.weeklyYouthDev && st.myTeamId) FM.youth.weeklyYouthDev(st.myTeamId, FM.makeRng(st.round * 555)); } catch(e) {}
  }

  /* =======================================================================
   * 8. SEASON END DETECTION
   * ===================================================================== */

  /** @returns {boolean} true once every league round has been played. */
  function isSeasonEnd() {
    return S().round > FM.ROUNDS_PER_SEASON;
  }

  /* =======================================================================
   * 9. END OF SEASON — the big one.
   *   1. Final tables for every league.
   *   2. Champions (tier-1 winner is THE champion; each league has a winner).
   *   3. Prize money + dividends paid into team finances by final position.
   *   4. Promotion / relegation: swap the bottom N of a league with the top N
   *      of the league one tier below (PROMOTION_SLOTS / RELEGATION_SLOTS).
   *   5. Archive a per-season history snapshot onto FM.state.history and onto
   *      each player's history array; reset seasonStats.
   *   6. Age every player one year, run growth/decline, decrement contract
   *      years, refresh value & wage.
   *   7. Roll a brand-new fixture list for every league, clear tables, bump
   *      the season counter, return to preseason (round 0).
   * @returns {Object} summary
   * ===================================================================== */
  function endSeason() {
    var st = S();
    var leagues = st.leagues || [];
    var i, j;

    // --- 1. Final tables ---
    for (i = 0; i < leagues.length; i++) recomputeTable(leagues[i]);

    // --- 2/3. Champions + prize money, per league ---
    var leagueSummaries = [];
    for (i = 0; i < leagues.length; i++) {
      var lg = leagues[i];
      var table = lg.table || [];
      var championId = table.length ? table[0].teamId : null;
      payPrizeMoney(lg, table);
      leagueSummaries.push({
        leagueId: lg.id,
        leagueName: lg.name,
        tier: lg.tier,
        championId: championId,
        championName: championId ? teamName(championId) : null,
        finalTable: table.map(cloneRow)
      });
    }

    // Sort league summaries by tier so [0] is the top flight's champion.
    leagueSummaries.sort(function (a, b) { return a.tier - b.tier; });
    var overallChampionId = leagueSummaries.length ? leagueSummaries[0].championId : null;

    // --- 4. Promotion / relegation across tiers ---
    var movements = applyPromotionRelegation(leagues);

    // --- 5. Archive history + player snapshots, then reset season stats ---
    archivePlayerHistory();

    // --- 6. Age, grow/decline, contracts, value/wage ---
    var devCtx = ageAndDevelopAllPlayers();

    // Build the season summary BEFORE we mutate the season counter so it
    // reflects the season that just finished.
    var summary = {
      season: st.season,
      championId: overallChampionId,
      championName: overallChampionId ? teamName(overallChampionId) : null,
      leagues: leagueSummaries,
      promotions: movements.promotions,
      relegations: movements.relegations,
      topScorer: devCtx.topScorer,
      retiredOrAged: devCtx.aged
    };

    // Push to global history and emit a result-style news item.
    (st.history || (st.history = [])).push(summary);
    // Prefer the events module's end-of-season hook; fall back to local news.
    if (FM.events && typeof FM.events.onSeasonEnd === 'function') {
      try { FM.events.onSeasonEnd(summary); } catch (e) { pushSeasonNews(summary); }
    } else {
      pushSeasonNews(summary);
    }

    // --- 7. Roll the new season ---
    rollNewSeason(leagues);

    try { if (FM.events && FM.events.checkBoardObjective) FM.events.checkBoardObjective(summary); } catch(e) {}

    FM.bus.emit(FM.EVENTS.SEASON_ENDED, summary);
    return summary;
  }

  function cloneRow(row) {
    return {
      teamId: row.teamId, played: row.played, won: row.won, drawn: row.drawn,
      lost: row.lost, gf: row.gf, ga: row.ga, gd: row.gd, points: row.points
    };
  }

  /**
   * Pay league prize money + a flat dividend into each club's finances based
   * on final position. Scaled by reputation-flavoured tier weight.
   */
  function payPrizeMoney(lg, table) {
    var n = table.length;
    // Higher tiers pay more; tier 1 = full, tier 2 = 60%, etc.
    var tierFactor = 1 / Math.max(1, lg.tier);
    var topPrize = Math.round(8000000 * tierFactor);
    var dividend = Math.round(2000000 * tierFactor);

    for (var i = 0; i < n; i++) {
      var t = teamById(table[i].teamId);
      if (!t) continue;
      // Linear payout: 1st gets topPrize, last gets ~15% of it.
      var posFrac = n > 1 ? (n - 1 - i) / (n - 1) : 1;
      var prize = Math.round(topPrize * (0.15 + 0.85 * posFrac)) + dividend;
      var fin = t.finances || (t.finances = { balance: 0, wageBudget: 0, transferBudget: 0 });
      fin.balance += prize;
      // Roll a slice of the prize into next season's transfer budget.
      fin.transferBudget = Math.max(0, Math.round((fin.transferBudget || 0) + prize * 0.4));
    }
  }

  /**
   * Swap teams between adjacent tiers. The bottom RELEGATION_SLOTS of a league
   * trade places with the top PROMOTION_SLOTS of the league one tier below.
   * Updates league.teamIds AND team.leagueId for every moved club.
   * @returns {{promotions:Array, relegations:Array}}
   */
  function applyPromotionRelegation(leagues) {
    var promotions = [];
    var relegations = [];

    // Process from the top tier downward so each pair is handled once.
    var ordered = leagues.slice().sort(function (a, b) { return a.tier - b.tier; });

    for (var i = 0; i < ordered.length; i++) {
      var upper = ordered[i];
      var lower = leagueBelow(upper);
      if (!lower) continue; // no league below -> nobody to swap with

      var upTable = upper.table || [];
      var lowTable = lower.table || [];
      var rel = Math.min(FM.RELEGATION_SLOTS, FM.PROMOTION_SLOTS,
                         upTable.length, lowTable.length);
      if (rel <= 0) continue;

      // Bottom `rel` of the upper league.
      var relegatedIds = [];
      for (var r = 0; r < rel; r++) {
        var idx = upTable.length - 1 - r;
        if (idx >= 0) relegatedIds.push(upTable[idx].teamId);
      }
      // Top `rel` of the lower league.
      var promotedIds = [];
      for (var pmo = 0; pmo < rel; pmo++) {
        if (pmo < lowTable.length) promotedIds.push(lowTable[pmo].teamId);
      }

      // Perform the swap on teamIds + leagueId.
      moveTeams(relegatedIds, upper, lower);
      moveTeams(promotedIds, lower, upper);

      for (var a = 0; a < promotedIds.length; a++) {
        promotions.push({
          teamId: promotedIds[a], teamName: teamName(promotedIds[a]),
          fromTier: lower.tier, toTier: upper.tier
        });
      }
      for (var b = 0; b < relegatedIds.length; b++) {
        relegations.push({
          teamId: relegatedIds[b], teamName: teamName(relegatedIds[b]),
          fromTier: upper.tier, toTier: lower.tier
        });
      }
    }

    return { promotions: promotions, relegations: relegations };
  }

  /** Remove ids from `from` league, add them to `to` league, fix team.leagueId. */
  function moveTeams(ids, from, to) {
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var idx = from.teamIds.indexOf(id);
      if (idx !== -1) from.teamIds.splice(idx, 1);
      if (to.teamIds.indexOf(id) === -1) to.teamIds.push(id);
      var t = teamById(id);
      if (t) t.leagueId = to.id;
    }
  }

  /**
   * Append a per-season snapshot to each player's history array, then reset
   * their seasonStats for the upcoming campaign.
   */
  function archivePlayerHistory() {
    var st = S();
    var players = st.players || {};
    for (var pid in players) {
      if (!Object.prototype.hasOwnProperty.call(players, pid)) continue;
      var p = players[pid];
      var ss = p.seasonStats || FM.factory.makeSeasonStats();
      (p.history || (p.history = [])).push({
        season: st.season,
        teamId: p.teamId,
        age: p.age,
        ca: p.ca,
        pa: p.pa,
        apps: ss.apps,
        goals: ss.goals,
        assists: ss.assists,
        cleanSheets: ss.cleanSheets,
        avgRating: Math.round((ss.avgRating || 0) * 10) / 10
      });
      // Fresh stats for the new season.
      p.seasonStats = FM.factory.makeSeasonStats();
    }
  }

  /**
   * Age every player by one year and run growth/decline, then decrement
   * contract years and refresh transfer value + wage.
   * @returns {{topScorer:Object|null, aged:number}}
   */
  function ageAndDevelopAllPlayers() {
    var st = S();
    var players = st.players || {};
    var aged = 0;
    var topScorer = null;
    var topGoals = -1;

    for (var pid in players) {
      if (!Object.prototype.hasOwnProperty.call(players, pid)) continue;
      var p = players[pid];

      // Track the just-finished season's top scorer from the freshly-archived
      // snapshot (index last) before stats were reset.
      var lastSnap = p.history && p.history.length ? p.history[p.history.length - 1] : null;
      if (lastSnap && lastSnap.goals > topGoals) {
        topGoals = lastSnap.goals;
        topScorer = { playerId: p.id, name: p.name, goals: lastSnap.goals, teamId: lastSnap.teamId };
      }

      // 1) Age up.
      p.age += 1;
      aged += 1;

      // 2) Growth / decline. The contract assigns this to training.developPlayer
      //    (end-of-season hook). Pass whether the player got regular minutes.
      var apps = lastSnap ? lastSnap.apps : 0;
      var trained = playerGotTrained(p);
      developOne(p, { trained: trained, apps: apps });

      // 3) Contract years tick down; expiry -> free agent.
      if (p.contract) {
        p.contract.years = Math.max(0, (p.contract.years || 0) - 1);
        if (p.contract.years === 0 && p.teamId) releaseToFreeAgents(p);
      }

      // 4) Refresh value & wage from the post-development ability.
      refreshValueAndWage(p);
    }

    return { topScorer: topScorer, aged: aged };
  }

  /** A club with a 'youth'/'technique' focus counts its young players as trained. */
  function playerGotTrained(p) {
    var t = p.teamId ? teamById(p.teamId) : null;
    if (!t) return false;
    var focus = t._trainingFocus || (t.tactics && t.tactics._focus) || null;
    // Without a focus signal, default to "trained" for anyone under peak age
    // so youngsters still develop; veterans simply don't benefit anyway.
    if (!focus) return p.age <= FM.TUNING.PEAK_AGE_HIGH;
    return focus === 'youth' || focus === 'technique' ||
           focus === 'attack' || focus === 'defence' || focus === 'fitness' || focus === 'balanced';
  }

  /** Cross-module growth hook (runtime only). Falls back to a local model. */
  function developOne(p, ctx) {
    if (FM.training && typeof FM.training.developPlayer === 'function') {
      try { FM.training.developPlayer(p, ctx); return; }
      catch (e) { /* fall through to local model */ }
    }
    localDevelop(p, ctx);
  }

  /**
   * Self-contained growth/aging used only if FM.training.developPlayer is
   * unavailable at runtime. Mirrors contract §4.5 closely so season still
   * works standalone. Recomputes ca via FM.ratings.computeCA when present.
   */
  function localDevelop(p, ctx) {
    var T = FM.TUNING;
    var age = p.age;
    var attrs = p.attrs;
    var topAttrs = topWeightedAttrs(p.posDetail, 5);
    var physical = ['pace', 'stamina', 'agility', 'strength'];
    var delta = 0;

    if (age < T.PEAK_AGE_LOW) {
      var gap = Math.max(0, p.pa - p.ca);
      var growth = Math.round(
        Math.min(T.YOUTH_GROWTH_MAX, gap * 0.4) *
        (ctx && ctx.trained ? (1 + T.TRAIN_GROWTH_SCALE) : 1) +
        (ctx && ctx.apps >= 10 ? T.APPS_GROWTH_BONUS : 0)
      );
      delta = growth;
      distribute(attrs, topAttrs, growth, +1);
    } else if (age <= T.PEAK_AGE_HIGH) {
      // tiny ±1 jitter toward pa
      var dir = p.ca < p.pa ? +1 : -1;
      if (topAttrs.length) bump(attrs, topAttrs[0], dir);
    } else {
      var decline = Math.round(T.DECLINE_MAX * (age - T.PEAK_AGE_HIGH) / 6);
      delta = -decline;
      distribute(attrs, physical, decline, -1);
      if (age > 32) p.pa = Math.max(p.ca - 1, p.pa - 1); // pa may drop slightly
    }

    // Recompute ca from the canonical formula if ratings is available.
    if (FM.ratings && typeof FM.ratings.computeCA === 'function') {
      try { p.ca = FM.ratings.computeCA(p); } catch (e2) { p.ca = FM.clamp(p.ca + delta, 1, 99); }
    } else {
      p.ca = FM.clamp(p.ca + delta, 1, 99);
    }
    if (p.pa < p.ca) p.pa = p.ca;
  }

  function topWeightedAttrs(posDetail, count) {
    var w = FM.POS_WEIGHTS[posDetail] || {};
    var pairs = [];
    for (var k in w) if (Object.prototype.hasOwnProperty.call(w, k)) pairs.push([k, w[k]]);
    pairs.sort(function (a, b) { return b[1] - a[1]; });
    var out = [];
    for (var i = 0; i < pairs.length && i < count; i++) out.push(pairs[i][0]);
    return out;
  }

  function distribute(attrs, keys, amount, sign) {
    if (amount <= 0 || !keys.length) return;
    var per = Math.max(1, Math.floor(amount / keys.length));
    var remaining = amount;
    for (var i = 0; i < keys.length && remaining > 0; i++) {
      var step = Math.min(per, remaining);
      bump(attrs, keys[i], sign * step);
      remaining -= step;
    }
    // Spill any remainder onto the first key.
    if (remaining > 0) bump(attrs, keys[0], sign * remaining);
  }

  function bump(attrs, key, by) {
    if (!(key in attrs)) return;
    attrs[key] = FM.clamp(attrs[key] + by, FM.ATTR_MIN, FM.ATTR_MAX);
  }

  function refreshValueAndWage(p) {
    if (FM.ratings && typeof FM.ratings.playerValue === 'function') {
      try { p.value = Math.round(FM.ratings.playerValue(p)); } catch (e) { /* keep old */ }
    }
    if (FM.ratings && typeof FM.ratings.suggestedWage === 'function' && p.contract) {
      try { p.contract.wage = Math.round(FM.ratings.suggestedWage(p)); } catch (e2) { /* keep old */ }
    }
  }

  /** Move an out-of-contract player to the free-agent pool. */
  function releaseToFreeAgents(p) {
    var st = S();
    var t = teamById(p.teamId);
    if (t) {
      var idx = t.playerIds.indexOf(p.id);
      if (idx !== -1) t.playerIds.splice(idx, 1);
    }
    p.teamId = null;
    if ((st.freeAgents || (st.freeAgents = [])).indexOf(p.id) === -1) {
      st.freeAgents.push(p.id);
    }
  }

  /**
   * Reset every league for a fresh campaign: regenerate fixtures from the
   * post-promotion team lists, clear tables, bump the season counter, and
   * return the game to preseason (round 0).
   */
  function rollNewSeason(leagues) {
    var st = S();
    st.season = (st.season || 1) + 1;
    st.round = 0;     // preseason
    st.date = 0;

    for (var i = 0; i < leagues.length; i++) {
      var lg = leagues[i];
      lg.season = st.season;
      // Deterministic per-league seed for reproducible fixtures.
      var seed = FM.hashStr(String((st.settings && st.settings.seed) || 12345) +
                            ':season:' + st.season + ':' + lg.id);
      lg.fixtures = generateFixtures(lg.teamIds, FM.makeRng(seed));
      lg.table = [];
      recomputeTable(lg); // zeroed rows for the new member set
    }

    // Transfer window opens between seasons.
    st.transferWindowOpen = true;

    // Let the events module run its start-of-season hook (optional, guarded).
    if (FM.events && typeof FM.events.onSeasonStart === 'function') {
      try { FM.events.onSeasonStart(); } catch (e) { /* non-fatal */ }
    }
    try { if (FM.youth && FM.youth.seasonYouthIntake) FM.youth.seasonYouthIntake(st.myTeamId, FM.makeRng(st.season * 1337)); } catch(e) {}
    try { if (FM.scout && FM.scout.initScoutsIfNeeded) FM.scout.initScoutsIfNeeded(st.myTeamId); } catch(e) {}
  }

  /**
   * Emit a season-end news item via FM.events if available; otherwise append
   * directly to FM.state.news. Never throws.
   */
  function pushSeasonNews(summary) {
    var champ = summary.championName || 'No champion';
    var over = {
      type: 'season_end',
      season: summary.season,
      round: FM.ROUNDS_PER_SEASON,
      title: 'Season ' + summary.season + ' concluded',
      body: champ + ' are crowned champions. ' +
            summary.promotions.length + ' promoted, ' +
            summary.relegations.length + ' relegated.',
      meta: {
        championId: summary.championId,
        promotions: summary.promotions,
        relegations: summary.relegations,
        topScorer: summary.topScorer
      }
    };
    if (FM.events && typeof FM.events.pushNews === 'function') {
      try { FM.events.pushNews(over); return; } catch (e) { /* fall through */ }
    }
    var st = S();
    var item = FM.factory.makeNews(over);
    (st.news || (st.news = [])).push(item);
    FM.bus.emit(FM.EVENTS.NEWS_ADDED, item);
  }

  /* =======================================================================
   * 10. PUBLIC SURFACE
   * Exact contract mount keys + the brief's extra helpers.
   * ===================================================================== */
  return {
    // contract.js §14 — byte-for-byte:
    myLeague: myLeague,
    fixturesForRound: fixturesForRound,
    playRound: playRound,
    applyResult: applyResult,
    recomputeTable: recomputeTable,
    advanceWeek: advanceWeek,
    endSeason: endSeason,
    // brief-requested extras (non-colliding helpers):
    generateFixtures: generateFixtures,
    computeTable: computeTable,
    isSeasonEnd: isSeasonEnd
  };
})();
