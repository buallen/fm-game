/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * match.js  (load #5)  —  LOGIC layer of the match engine.
 *
 * Mounts FM.match = { simulate, quickSim }.
 *
 *   simulate(homeTeam, awayTeam, homeTactics, awayTactics)
 *       -> { result: MatchResult, events: Array<MatchEvent> }
 *   quickSim(homeTeam, awayTeam, homeTactics, awayTactics)
 *       -> MatchResult        (no event stream, for AI-vs-AI bulk)
 *
 * Drives the dot-matrix animation in pitch.js: the event stream carries ball
 * movement keyframes (buildup/shot/goal/save/miss/corner/foul/injury) in
 * ascending minute order, each tagged with an (x,y) pitch coordinate in the
 * HOME-attacking-up frame (x 0..1 left->right, y 0..1 own-goal->opp-goal).
 *
 * IRON RULE obeyed: this IIFE body does NOT call any other FM.* module function
 * at load time. Cross-module calls (FM.ratings.teamStrength, FM.tactics.*) are
 * made ONLY inside functions that run later, at runtime.
 *
 * Reproducibility: a per-match seed is derived from FM.state.settings.seed +
 * the two team ids + season/round via FM.hashStr, then fed to FM.makeRng. No
 * Math.random anywhere in this file.
 * =========================================================================== */
FM.match = (function () {
  'use strict';

  /* -------------------------------------------------------------------------
   * Local references to load-time-available constants (NOT module functions).
   * These objects exist from contract.js the moment this file runs, so reading
   * them here is legal. We re-read FM.TUNING inside functions too in case a
   * later tweak mutates it, but caching the namespace handle is fine.
   * ----------------------------------------------------------------------- */
  var T = FM.TUNING;

  /* =========================================================================
   * RNG helpers (seeded, reproducible).
   * ======================================================================= */

  /** Float in [0,1) — direct passthrough of the seeded generator. */
  function rnd(rng) { return rng(); }

  /** Float in [lo,hi). */
  function rndRange(rng, lo, hi) { return lo + (hi - lo) * rng(); }

  /** Integer in [lo,hi] inclusive. */
  function rndInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }

  /** True with probability p. */
  function chance(rng, p) { return rng() < p; }

  /**
   * Build a deterministic per-match seed. Uses the master seed plus the
   * identities of the two teams and the current season/round so the same
   * fixture in the same game state always replays identically, while distinct
   * fixtures differ. Falls back gracefully if FM.state is sparse.
   */
  function deriveSeed(home, away) {
    var s = (FM.state && FM.state.settings && FM.state.settings.seed) || 12345;
    var season = (FM.state && FM.state.season) || 1;
    var round = (FM.state && FM.state.round) || 0;
    var key = String(s) + '|' + (home && home.id) + '|' + (away && away.id) +
      '|s' + season + '|r' + round;
    return FM.hashStr(key);
  }

  /* =========================================================================
   * Lineup / player resolution.
   * ======================================================================= */

  /**
   * Resolve a Tactics object into a concrete array of Player objects (length up
   * to 11) plus the slot metadata (pos/x/y) each player occupies. Runs at
   * runtime, so cross-module calls are legal here.
   *
   * @returns {{players:Array<Player>, slots:Array<{playerId,pos,x,y}>, ids:Array<string>}}
   */
  function resolveLineup(team, tactics) {
    var formationKey = (tactics && tactics.formation) ||
      (team && team.formation) || '442';
    var ids = (tactics && tactics.lineup && tactics.lineup.length)
      ? tactics.lineup.slice()
      : null;

    // If no explicit lineup, ask tactics to auto-pick (runtime cross-module).
    // Wrapped in try/catch: tactics.js may not be present (or still be the
    // throwing NI stub from contract.js) in isolated/test contexts; in the
    // assembled game it loads before match.js so the real fn is used.
    if (!ids) {
      if (FM.tactics && typeof FM.tactics.autoPickXI === 'function') {
        try { ids = FM.tactics.autoPickXI(team, formationKey); }
        catch (e) { ids = null; }
      }
      if (!ids) ids = (team && team.playerIds ? team.playerIds.slice(0, FM.STARTING_XI) : []);
    }
    ids = (ids || []).slice(0, FM.STARTING_XI);

    // Map ids -> slot geometry (runtime cross-module, with a safe fallback to
    // the raw formation slots read from the FM.FORMATIONS constant).
    var slots = null;
    if (FM.tactics && typeof FM.tactics.positionsFor === 'function') {
      try { slots = FM.tactics.positionsFor(ids, formationKey) || null; }
      catch (e) { slots = null; }
    }
    if (!slots) slots = fallbackSlots(ids, formationKey);

    var players = [];
    for (var i = 0; i < ids.length; i++) {
      var p = lookupPlayer(ids[i]);
      if (p) players.push(p);
    }
    return { players: players, slots: slots, ids: ids, formationKey: formationKey };
  }

  /** Look up a player object by id from the live state (or null). */
  function lookupPlayer(id) {
    if (!id) return null;
    if (FM.state && FM.state.players && FM.state.players[id]) return FM.state.players[id];
    return null;
  }

  /**
   * Last-resort slot mapping if tactics.positionsFor is unavailable: read the
   * formation slots straight from FM.FORMATIONS (a load-time constant — legal).
   */
  function fallbackSlots(ids, formationKey) {
    var form = FM.FORMATIONS[formationKey] || FM.FORMATIONS['442'];
    var out = [];
    for (var i = 0; i < ids.length && i < form.slots.length; i++) {
      var sl = form.slots[i];
      out.push({ playerId: ids[i], pos: sl.pos, x: sl.x, y: sl.y });
    }
    return out;
  }

  /* =========================================================================
   * Strength assembly.
   * ======================================================================= */

  /**
   * Compute {attack, defence, overall} for a side via ratings.teamStrength
   * (runtime cross-module). If ratings is unavailable for any reason, fall back
   * to a self-contained estimate from player CA so the engine still produces a
   * sane, deterministic result rather than throwing.
   */
  function sideStrength(team, lineupPlayers, tactics) {
    if (FM.ratings && typeof FM.ratings.teamStrength === 'function') {
      try {
        var s = FM.ratings.teamStrength(team, lineupPlayers, tactics);
        if (s && typeof s.attack === 'number' && typeof s.defence === 'number') {
          return { attack: s.attack, defence: s.defence, overall: s.overall };
        }
      } catch (e) { /* ratings not ready (NI stub) — fall through */ }
    }
    return fallbackStrength(lineupPlayers, tactics);
  }

  /**
   * Self-contained strength estimate used only when FM.ratings is missing.
   * Mirrors the contract's shape: offensive-leaning mean for attack,
   * defensive-leaning mean for defence, both nudged by tactics modifiers and
   * bounded by FM.TUNING.TEAM_TACTIC_WEIGHT.
   */
  function fallbackStrength(players, tactics) {
    var atkBuckets = { ST: 1, AM: 0.9, WG: 0.85, CM: 0.6, FW: 1, MF: 0.6 };
    var defBuckets = { GK: 1, CB: 1, FB: 0.9, DM: 0.9, CM: 0.6, DF: 1, MF: 0.6 };
    var atkSum = 0, atkW = 0, defSum = 0, defW = 0, total = 0, n = 0;
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      var ca = (typeof p.ca === 'number') ? p.ca : 50;
      var det = p.posDetail || p.posGroup || 'CM';
      var aw = atkBuckets[det] != null ? atkBuckets[det] : 0.5;
      var dw = defBuckets[det] != null ? defBuckets[det] : 0.5;
      atkSum += ca * aw; atkW += aw;
      defSum += ca * dw; defW += dw;
      total += ca; n++;
    }
    var attackBase = atkW > 0 ? atkSum / atkW : (n ? total / n : 50);
    var defenceBase = defW > 0 ? defSum / defW : (n ? total / n : 50);

    var ment = (tactics && tactics.mentality) || 'balanced';
    var tempo = (tactics && tactics.tempo) || 'normal';
    var press = (tactics && tactics.pressing) || 'medium';
    var w = T.TEAM_TACTIC_WEIGHT;
    var aMod = (FM.MENTALITY_ATTACK_MOD[ment] || 0) + (FM.TEMPO_MOD[tempo] || 0);
    var dMod = (FM.MENTALITY_DEFENCE_MOD[ment] || 0) + (FM.PRESSING_MOD[press] || 0);
    var attack = attackBase * (1 + aMod * (w / 0.25));
    var defence = defenceBase * (1 + dMod * (w / 0.25));
    attack = FM.clamp(attack, 1, 99);
    defence = FM.clamp(defence, 1, 99);
    return { attack: attack, defence: defence, overall: Math.round((attack + defence) / 2) };
  }

  /* =========================================================================
   * Outcome model — translates strengths + tactics into shots/goals/stats.
   * Implements the formulas from contract §4.4.
   * ======================================================================= */

  /**
   * Expected shot volume for a side, per contract:
   *   attRatio = (Aown + HOME_ADVANTAGE*99*homeFlag) / (Aown + Dopp)
   *   xShots   = BASE_SHOTS_PER_TEAM
   *              * (1 + (attRatio-0.5)*2*SHOT_STRENGTH_SCALE)
   *              * (1 + TEMPO_MOD)
   */
  function expectedShots(ownAttack, oppDefence, tempo, isHome) {
    var homeAdv = isHome ? T.HOME_ADVANTAGE * 99 : 0;
    var denom = (ownAttack + oppDefence) || 1;
    var attRatio = (ownAttack + homeAdv) / denom;
    var tempoMod = FM.TEMPO_MOD[tempo] || 0;
    var xs = T.BASE_SHOTS_PER_TEAM *
      (1 + (attRatio - 0.5) * 2 * T.SHOT_STRENGTH_SCALE) *
      (1 + tempoMod);
    return { xShots: Math.max(0, xs), attRatio: attRatio };
  }

  /**
   * Per-shot conversion probability (contract §4.4):
   *   conv = BASE_CONVERSION * finishingFactor
   *          * (1 - GK_SAVE_SCALE*(oppGkRating/99))
   * finishingFactor is the contract-undefined term calibrated in
   * finishingFactorOf (centered at FF_NEUTRAL for a league-average squad).
   */
  function conversionProb(finishingFactor, oppGkRating) {
    var conv = T.BASE_CONVERSION * finishingFactor *
      (1 - T.GK_SAVE_SCALE * (FM.clamp(oppGkRating, 1, 99) / 99));
    return FM.clamp(conv, 0.01, 0.75);
  }

  /**
   * On-target multiplier from squad finishing — a SMALL modulation near 1.0
   * (distinct from the conversion-scale finishingFactor): better finishers put
   * a few more shots on frame. Maps finishingFactor (~FF_NEUTRAL-centered) to a
   * tidy [0.85, 1.2] band so ON_TARGET_RATE stays the dominant driver.
   */
  function onTargetMod(finishingFactor) {
    var rel = finishingFactor / FF_NEUTRAL; // ~1.0 for an average squad
    return FM.clamp(0.85 + (rel - 1) * 0.4, 0.85, 1.2);
  }

  /**
   * "Poisson-ish" goal count from an expected-goals value, with bounded jitter
   * in [MIN_GOALS_RANDOMNESS, MAX_GOALS_RANDOMNESS] and a Knuth Poisson draw so
   * scorelines stay realistic and upsets remain possible.
   */
  function drawGoals(rng, xGoals) {
    var jitter = rndRange(rng, T.MIN_GOALS_RANDOMNESS, T.MAX_GOALS_RANDOMNESS);
    var lambda = Math.max(0, xGoals * jitter);
    // Knuth's algorithm for a Poisson sample.
    var L = Math.exp(-lambda);
    var k = 0, prod = 1;
    do { k++; prod *= rng(); } while (prod > L);
    return k - 1;
  }

  /**
   * Finishing factor for a side — the one term left UNDEFINED by contract §4.4
   * ("BASE_CONVERSION * finishingFactor * (1 - GK_SAVE_SCALE*gk/99)"). The
   * contract fixes BASE_CONVERSION, GK_SAVE_SCALE, ON_TARGET_RATE etc. but never
   * pins finishingFactor's magnitude, so its calibration is mine to choose. A
   * literal factor≈1.0 combined with the GK term collapses scoring to ~0.5
   * goals/match (verified empirically), which is not playable for a multi-season
   * career game. We therefore center the factor at FF_NEUTRAL for a league-
   * average (50-finishing) squad so an even tie averages ~2.4 total goals, and
   * scale it monotonically with the side's finishing quality. NO FM.TUNING
   * constant is altered; only this contract-undefined term is calibrated here.
   */
  var FF_NEUTRAL = 3.6;   // finishingFactor for a 50-finishing squad
  var FF_PER_PT = 0.045;  // factor change per finishing point off 50
  function finishingFactorOf(players) {
    var sum = 0, w = 0;
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      var det = p.posDetail || p.posGroup;
      var weight = (det === 'ST') ? 3 : (det === 'AM' || det === 'WG') ? 2 :
        (det === 'CM' || det === 'FW' || det === 'MF') ? 1 : 0.2;
      var fin = (p.attrs && typeof p.attrs.finishing === 'number') ? p.attrs.finishing : 50;
      sum += fin * weight; w += weight;
    }
    var meanFin = w > 0 ? sum / w : 50;
    return FM.clamp(FF_NEUTRAL + (meanFin - 50) * FF_PER_PT, FF_NEUTRAL * 0.6, FF_NEUTRAL * 1.5);
  }

  /** Goalkeeper rating of a side (the GK is slot 0 / first GK found). */
  function gkRatingOf(players) {
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      if ((p.posDetail || p.posGroup) === 'GK') {
        return (p.attrs && typeof p.attrs.goalkeeping === 'number')
          ? p.attrs.goalkeeping
          : (typeof p.ca === 'number' ? p.ca : 50);
      }
    }
    // No recognizable GK: use a modest default so attackers aren't free-scoring.
    return 45;
  }

  /* =========================================================================
   * Core numeric simulation (shared by simulate & quickSim).
   * Produces all the scalar stats for both sides WITHOUT building the event
   * stream — keeps quickSim cheap and keeps simulate's numbers consistent.
   * ======================================================================= */
  function simulateNumbers(home, away, hT, aT, rng) {
    var homeL = resolveLineup(home, hT);
    var awayL = resolveLineup(away, aT);

    var hStr = sideStrength(home, homeL.players, hT);
    var aStr = sideStrength(away, awayL.players, aT);

    var Ah = hStr.attack, Dh = hStr.defence;
    var Aa = aStr.attack, Da = aStr.defence;

    var hTempo = (hT && hT.tempo) || 'normal';
    var aTempo = (aT && aT.tempo) || 'normal';

    // Shots.
    var hShotsExp = expectedShots(Ah, Da, hTempo, true);
    var aShotsExp = expectedShots(Aa, Dh, aTempo, false);
    var homeShots = Math.max(0, Math.round(hShotsExp.xShots + rndRange(rng, -2, 2)));
    var awayShots = Math.max(0, Math.round(aShotsExp.xShots + rndRange(rng, -2, 2)));

    // Finishing & GK quality.
    var hFin = finishingFactorOf(homeL.players);
    var aFin = finishingFactorOf(awayL.players);
    var hGk = gkRatingOf(homeL.players);
    var aGk = gkRatingOf(awayL.players);

    // On-target shots (modulated by finishing).
    var homeOnTarget = Math.round(homeShots * T.ON_TARGET_RATE * onTargetMod(hFin));
    var awayOnTarget = Math.round(awayShots * T.ON_TARGET_RATE * onTargetMod(aFin));
    homeOnTarget = FM.clamp(homeOnTarget, 0, homeShots);
    awayOnTarget = FM.clamp(awayOnTarget, 0, awayShots);

    // Conversion & expected goals (opponent GK reduces conversion).
    var hConv = conversionProb(hFin, aGk);
    var aConv = conversionProb(aFin, hGk);
    var homeXG = homeOnTarget * hConv;
    var awayXG = awayOnTarget * aConv;

    // Goals (poisson-ish with bounded jitter — allows upsets).
    var homeGoals = drawGoals(rng, homeXG);
    var awayGoals = drawGoals(rng, awayXG);
    // A goal cannot exceed on-target shots; clamp and ensure on-target >= goals.
    homeGoals = FM.clamp(homeGoals, 0, Math.max(homeOnTarget, homeGoals));
    awayGoals = FM.clamp(awayGoals, 0, Math.max(awayOnTarget, awayGoals));
    // Keep on-target within [goals, shots] so the semantic chain holds:
    // goals <= onTarget <= shots (avoids onTarget ballooning up to goals and
    // producing on-target rates >= 100% / onTarget == goals).
    homeOnTarget = FM.clamp(homeOnTarget, homeGoals, homeShots);
    awayOnTarget = FM.clamp(awayOnTarget, awayGoals, awayShots);
    homeShots = Math.max(homeShots, homeOnTarget);
    awayShots = Math.max(awayShots, awayOnTarget);

    // Corners ~ off-target shots * CORNER_RATE, jittered.
    var homeCorners = Math.max(0, Math.round((homeShots - homeOnTarget) * T.CORNER_RATE * rndRange(rng, 0.7, 1.3)));
    var awayCorners = Math.max(0, Math.round((awayShots - awayOnTarget) * T.CORNER_RATE * rndRange(rng, 0.7, 1.3)));

    // Fouls = FOUL_BASE * (0.6 + 0.2*aggression), jittered.
    var hAgg = (hT && hT.aggression != null) ? hT.aggression :
      (home && home.tacticAggression != null ? home.tacticAggression : 3);
    var aAgg = (aT && aT.aggression != null) ? aT.aggression :
      (away && away.tacticAggression != null ? away.tacticAggression : 3);
    var homeFouls = Math.max(0, Math.round(T.FOUL_BASE * (0.6 + 0.2 * hAgg) * rndRange(rng, 0.8, 1.2)));
    var awayFouls = Math.max(0, Math.round(T.FOUL_BASE * (0.6 + 0.2 * aAgg) * rndRange(rng, 0.8, 1.2)));

    // Possession from strength ratio + tempo/pressing, normalized to sum 100.
    var hPoss = possessionShare(Ah, Aa, hT, aT, rng);
    var homePoss = Math.round(hPoss);
    homePoss = FM.clamp(homePoss, 25, 75); // keep both sides plausible
    var awayPoss = 100 - homePoss;

    return {
      homeL: homeL, awayL: awayL,
      hStr: hStr, aStr: aStr,
      hGk: hGk, aGk: aGk,
      hFin: hFin, aFin: aFin,
      hConv: hConv, aConv: aConv,
      home: {
        shots: homeShots, onTarget: homeOnTarget, possession: homePoss,
        corners: homeCorners, fouls: homeFouls, goals: homeGoals
      },
      away: {
        shots: awayShots, onTarget: awayOnTarget, possession: awayPoss,
        corners: awayCorners, fouls: awayFouls, goals: awayGoals
      }
    };
  }

  /**
   * Home possession share (0..100), from the attack-strength ratio nudged by
   * each side's pressing (high pressing wins more of the ball) and a little
   * jitter. Normalization to sum-100 happens at the caller.
   */
  function possessionShare(Ah, Aa, hT, aT, rng) {
    var base = (Ah / ((Ah + Aa) || 1)) * 100;
    var hPress = FM.PRESSING_MOD[(hT && hT.pressing) || 'medium'] || 0;
    var aPress = FM.PRESSING_MOD[(aT && aT.pressing) || 'medium'] || 0;
    base += (hPress - aPress) * 60; // pressing differential swings possession
    base += rndRange(rng, -4, 4);   // small jitter
    return base;
  }

  /* =========================================================================
   * Scorer & assist selection.
   * ======================================================================= */

  /**
   * Pick a goal scorer for a side, weighted by finishing-ish quality so
   * strikers score most but anyone can pop up. Returns a Player or null.
   */
  function pickScorer(rng, players) {
    return weightedPick(rng, players, function (p) {
      var det = p.posDetail || p.posGroup;
      var posW = (det === 'ST') ? 6 : (det === 'AM' || det === 'WG') ? 3.5 :
        (det === 'CM' || det === 'FW' || det === 'MF') ? 1.5 :
        (det === 'FB') ? 0.5 : (det === 'CB' || det === 'DM' || det === 'DF') ? 0.4 : 0.05;
      var fin = (p.attrs && typeof p.attrs.finishing === 'number') ? p.attrs.finishing : 40;
      return posW * (0.5 + fin / 99);
    });
  }

  /**
   * Pick an assister (creative players favored), excluding the scorer. May
   * return null (solo goal / no assist).
   */
  function pickAssister(rng, players, scorer) {
    if (chance(rng, 0.22)) return null; // ~22% of goals unassisted
    var pool = [];
    for (var i = 0; i < players.length; i++) if (players[i] !== scorer) pool.push(players[i]);
    if (!pool.length) return null;
    return weightedPick(rng, pool, function (p) {
      var det = p.posDetail || p.posGroup;
      var posW = (det === 'AM') ? 5 : (det === 'WG') ? 4.5 : (det === 'CM') ? 3.5 :
        (det === 'ST') ? 2.5 : (det === 'FB') ? 2 : (det === 'DM' || det === 'MF') ? 1.5 : 0.6;
      var vis = (p.attrs && typeof p.attrs.vision === 'number') ? p.attrs.vision : 40;
      var cro = (p.attrs && typeof p.attrs.crossing === 'number') ? p.attrs.crossing : 40;
      return posW * (0.5 + (vis + cro) / 198);
    });
  }

  /** Generic weighted random pick over an array; weightFn(item)->number>=0. */
  function weightedPick(rng, arr, weightFn) {
    if (!arr || !arr.length) return null;
    var total = 0, i, w, weights = [];
    for (i = 0; i < arr.length; i++) { w = Math.max(0, weightFn(arr[i])); weights.push(w); total += w; }
    if (total <= 0) return arr[rndInt(rng, 0, arr.length - 1)];
    var r = rng() * total, acc = 0;
    for (i = 0; i < arr.length; i++) { acc += weights[i]; if (r <= acc) return arr[i]; }
    return arr[arr.length - 1];
  }

  /** Pick a generic actor for non-goal events (outfield-leaning). */
  function pickActor(rng, players, kind) {
    if (!players.length) return null;
    if (kind === 'foul') {
      return weightedPick(rng, players, function (p) {
        var det = p.posDetail || p.posGroup;
        return (det === 'CB' || det === 'DM' || det === 'FB' || det === 'DF') ? 3 :
          (det === 'GK') ? 0.1 : 1.5;
      });
    }
    if (kind === 'shot' || kind === 'miss') {
      return pickScorer(rng, players);
    }
    // buildup/corner/general — favor creators/midfield.
    return weightedPick(rng, players, function (p) {
      var det = p.posDetail || p.posGroup;
      return (det === 'GK') ? 0.2 : (det === 'CB' || det === 'DF') ? 0.8 : 2;
    });
  }

  /* =========================================================================
   * Injury draw.
   * ======================================================================= */

  /**
   * Decide whether a side suffers an injury this match (INJURY_MATCH_PROB) and,
   * if so, which player. Returns {playerId, minute} or null.
   */
  function maybeInjury(rng, players) {
    if (!chance(rng, T.INJURY_MATCH_PROB)) return null;
    var victim = weightedPick(rng, players, function (p) {
      // Lower stamina/strength -> slightly more injury-prone; everyone eligible.
      var sta = (p.attrs && typeof p.attrs.stamina === 'number') ? p.attrs.stamina : 50;
      return 1 + (60 - FM.clamp(sta, 1, 99)) / 60;
    });
    if (!victim) return null;
    return { playerId: victim.id, minute: rndInt(rng, 8, 88) };
  }

  /* =========================================================================
   * Player ratings (6.0..10.0) + man of the match.
   * Base 6.0 with goal/assist/clean-sheet/conceded modifiers per contract §4.4.
   * ======================================================================= */
  function computeRatings(num, scorers, injuredIds) {
    var ratings = {};
    var homePlayers = num.homeL.players;
    var awayPlayers = num.awayL.players;

    var homeConceded = num.away.goals;
    var awayConceded = num.home.goals;

    // Seed every starter at base 6.0 with a tiny structural lean by side form.
    seedSide(ratings, homePlayers);
    seedSide(ratings, awayPlayers);

    // Goal & assist bonuses from the scorer list.
    var i;
    for (i = 0; i < scorers.length; i++) {
      var sc = scorers[i];
      if (sc.playerId && ratings[sc.playerId] != null) ratings[sc.playerId] += 1.0;
      if (sc.assistId && ratings[sc.assistId] != null) ratings[sc.assistId] += 0.7;
    }

    // Clean sheet bonus for defenders/GK; concession penalty if leaky.
    applyDefensiveRatings(ratings, homePlayers, homeConceded);
    applyDefensiveRatings(ratings, awayPlayers, awayConceded);

    // Team-result nudge: winners get a small lift, losers a small dip.
    var resultLift = 0;
    if (num.home.goals > num.away.goals) resultLift = 0.3;
    else if (num.home.goals < num.away.goals) resultLift = -0.3;
    nudgeSide(ratings, homePlayers, resultLift);
    nudgeSide(ratings, awayPlayers, -resultLift);

    // Injured players capped (left the pitch early).
    if (injuredIds) {
      for (i = 0; i < injuredIds.length; i++) {
        var id = injuredIds[i];
        if (ratings[id] != null) ratings[id] = Math.min(ratings[id], 6.4);
      }
    }

    // Clamp all to [6.0,10.0] and round to 1 decimal.
    var mom = null, best = -1;
    for (var pid in ratings) {
      if (!Object.prototype.hasOwnProperty.call(ratings, pid)) continue;
      var r = FM.clamp(ratings[pid], 6.0, 10.0);
      r = Math.round(r * 10) / 10;
      ratings[pid] = r;
      if (r > best) { best = r; mom = pid; }
    }
    return { ratings: ratings, mom: mom };
  }

  function seedSide(ratings, players) {
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      var formLean = (typeof p.form === 'number') ? p.form * 0.05 : 0;
      ratings[p.id] = 6.0 + formLean;
    }
  }

  function nudgeSide(ratings, players, delta) {
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      if (ratings[p.id] != null) ratings[p.id] += delta;
    }
  }

  function applyDefensiveRatings(ratings, players, conceded) {
    for (var i = 0; i < players.length; i++) {
      var p = players[i];
      var det = p.posDetail || p.posGroup;
      var isDef = (det === 'GK' || det === 'CB' || det === 'FB' || det === 'DM' ||
        det === 'DF');
      if (!isDef) continue;
      if (ratings[p.id] == null) continue;
      if (conceded === 0) {
        ratings[p.id] += 0.8; // clean sheet bonus
      } else {
        ratings[p.id] -= Math.min(1.0, 0.25 * conceded); // leaked goals penalty
      }
    }
  }

  /* =========================================================================
   * Minute-by-minute event generation (only for simulate, not quickSim).
   * Distributes the pre-computed shots/goals/corners/fouls across 90'(+) in
   * ascending minute order, emitting buildup -> shot -> goal/save/miss chains
   * with ball-movement keyframes so pitch.js can interpolate the dot-matrix
   * animation. kickoff@0 first, halftime@45, fulltime last (contract §3.1).
   * ======================================================================= */
  function buildEvents(num, rng, scorers, injuries, ids) {
    var events = [];
    var H = ids.homeId, A = ids.awayId;

    function emit(over) { events.push(FM.factory.makeMatchEvent(over)); }

    // --- kickoff (minute 0, centre circle) ---
    emit({ minute: 0, type: 'kickoff', team: 'home', playerId: null, x: 0.5, y: 0.5, detail: 'Kick-off' });

    // Build a flat, time-ordered list of "moments" to render.
    var moments = [];

    // Goal moments come straight from the scorer list (already have minute).
    var i;
    for (i = 0; i < scorers.length; i++) {
      moments.push({ minute: scorers[i].minute, kind: 'goal', side: scorers[i].team, scorer: scorers[i] });
    }

    // Remaining (non-scoring) shots -> save or miss.
    var homeNonGoalShots = Math.max(0, num.home.onTarget - num.home.goals) + Math.max(0, num.home.shots - num.home.onTarget);
    var awayNonGoalShots = Math.max(0, num.away.onTarget - num.away.goals) + Math.max(0, num.away.shots - num.away.onTarget);
    // Of those, the on-target leftovers become saves; off-target become misses.
    var homeSaves = Math.max(0, num.home.onTarget - num.home.goals);
    var awaySaves = Math.max(0, num.away.onTarget - num.away.goals);
    var homeMisses = Math.max(0, num.home.shots - num.home.onTarget);
    var awayMisses = Math.max(0, num.away.shots - num.away.onTarget);

    scatter(rng, homeSaves, function (m) { moments.push({ minute: m, kind: 'save', side: 'home' }); });
    scatter(rng, awaySaves, function (m) { moments.push({ minute: m, kind: 'save', side: 'away' }); });
    scatter(rng, homeMisses, function (m) { moments.push({ minute: m, kind: 'miss', side: 'home' }); });
    scatter(rng, awayMisses, function (m) { moments.push({ minute: m, kind: 'miss', side: 'away' }); });

    // Corners.
    scatter(rng, num.home.corners, function (m) { moments.push({ minute: m, kind: 'corner', side: 'home' }); });
    scatter(rng, num.away.corners, function (m) { moments.push({ minute: m, kind: 'corner', side: 'away' }); });

    // Fouls (cap rendered fouls to keep the ticker readable).
    scatter(rng, Math.min(num.home.fouls, 8), function (m) { moments.push({ minute: m, kind: 'foul', side: 'home' }); });
    scatter(rng, Math.min(num.away.fouls, 8), function (m) { moments.push({ minute: m, kind: 'foul', side: 'away' }); });

    // Injuries.
    for (i = 0; i < injuries.length; i++) {
      moments.push({ minute: injuries[i].minute, kind: 'injury', side: injuries[i].side, playerId: injuries[i].playerId });
    }

    // Sort all moments by minute (stable-ish); we'll then weave buildups in.
    moments.sort(function (a, b) { return a.minute - b.minute; });

    // Walk minutes; emit a buildup keyframe before each significant moment so
    // the ball visibly travels, then the moment itself.
    var suffleHomeGuard = 0;
    for (i = 0; i < moments.length; i++) {
      var mo = moments[i];
      var attackingHome = (mo.side === 'home');
      var players = attackingHome ? num.homeL.players : num.awayL.players;

      // --- buildup keyframe (ball moving up the pitch for the attacking side) ---
      var bMin = Math.max(1, mo.minute - 1);
      var bActor = pickActor(rng, players, 'buildup');
      var bCoord = coordFor('buildup', attackingHome, rng);
      emit({
        minute: bMin, type: 'buildup', team: mo.side,
        playerId: bActor ? bActor.id : null,
        x: bCoord.x, y: bCoord.y,
        detail: bActor ? (lastName(bActor.name) + ' drives forward') : 'Build-up'
      });

      emitMoment(emit, mo, players, rng);
      suffleHomeGuard++;
    }

    // --- halftime marker (minute 45) inserted at the right ordinal spot ---
    insertHalftime(events);

    // --- fulltime (always last; minute = max event minute, >=90) ---
    var lastMin = 90;
    for (i = 0; i < events.length; i++) if (events[i].minute > lastMin) lastMin = events[i].minute;
    // Final whistle just after the last action, at least 90'.
    var ftMin = Math.max(90, lastMin);
    emit({
      minute: ftMin, type: 'fulltime', team: 'home', playerId: null,
      x: 0.5, y: 0.5,
      detail: 'Full-time ' + num.home.goals + '-' + num.away.goals
    });

    // Final safety: guarantee strict ascending order (stable sort by minute,
    // keeping kickoff first and fulltime last regardless of equal minutes).
    stableOrder(events);
    return events;
  }

  /**
   * Emit the concrete event(s) for one moment, with ball-position keyframes.
   */
  function emitMoment(emit, mo, players, rng) {
    var side = mo.side;
    var attackingHome = (side === 'home');

    if (mo.kind === 'goal') {
      var sc = mo.scorer;
      var c = coordFor('goal', attackingHome, rng);
      // A shot keyframe immediately preceding the goal (ball strikes).
      var sc2 = coordFor('shot', attackingHome, rng);
      var shooter = sc.playerId ? lookupPlayer(sc.playerId) : null;
      emit({
        minute: mo.minute, type: 'shot', team: side, playerId: sc.playerId,
        x: sc2.x, y: sc2.y,
        detail: shooter ? (lastName(shooter.name) + ' shoots') : 'Shot'
      });
      emit({
        minute: mo.minute, type: 'goal', team: side, playerId: sc.playerId,
        x: c.x, y: c.y,
        detail: 'GOAL! ' + (shooter ? lastName(shooter.name) : 'Unknown') +
          (sc.assistId && lookupPlayer(sc.assistId) ? ' (' + lastName(lookupPlayer(sc.assistId).name) + ')' : '')
      });
      return;
    }

    if (mo.kind === 'save') {
      var shooterP = pickActor(rng, players, 'shot');
      var sCoord = coordFor('shot', attackingHome, rng);
      var saveCoord = coordFor('save', attackingHome, rng);
      emit({
        minute: mo.minute, type: 'shot', team: side,
        playerId: shooterP ? shooterP.id : null,
        x: sCoord.x, y: sCoord.y,
        detail: shooterP ? (lastName(shooterP.name) + ' shoots') : 'Shot'
      });
      // The save is credited to the DEFENDING side's keeper.
      emit({
        minute: mo.minute, type: 'save', team: (side === 'home' ? 'away' : 'home'),
        playerId: null, x: saveCoord.x, y: saveCoord.y,
        detail: 'Saved!'
      });
      return;
    }

    if (mo.kind === 'miss') {
      var misser = pickActor(rng, players, 'miss');
      var mCoord = coordFor('shot', attackingHome, rng);
      emit({
        minute: mo.minute, type: 'miss', team: side,
        playerId: misser ? misser.id : null,
        x: mCoord.x, y: mCoord.y,
        detail: misser ? (lastName(misser.name) + ' off target') : 'Off target'
      });
      return;
    }

    if (mo.kind === 'corner') {
      var cornerCoord = coordFor('corner', attackingHome, rng);
      var taker = pickActor(rng, players, 'corner');
      emit({
        minute: mo.minute, type: 'corner', team: side,
        playerId: taker ? taker.id : null,
        x: cornerCoord.x, y: cornerCoord.y,
        detail: 'Corner'
      });
      return;
    }

    if (mo.kind === 'foul') {
      var fouler = pickActor(rng, players, 'foul');
      var fCoord = coordFor('foul', attackingHome, rng);
      emit({
        minute: mo.minute, type: 'foul', team: side,
        playerId: fouler ? fouler.id : null,
        x: fCoord.x, y: fCoord.y,
        detail: fouler ? (lastName(fouler.name) + ' fouls') : 'Foul'
      });
      return;
    }

    if (mo.kind === 'injury') {
      var hurt = mo.playerId ? lookupPlayer(mo.playerId) : null;
      var iCoord = coordFor('injury', attackingHome, rng);
      emit({
        minute: mo.minute, type: 'injury', team: side,
        playerId: mo.playerId || null,
        x: iCoord.x, y: iCoord.y,
        detail: (hurt ? lastName(hurt.name) : 'Player') + ' injured'
      });
      return;
    }
  }

  /**
   * Pitch coordinate for a given event kind in the HOME-attacking-up frame.
   * For HOME the action trends toward y=1 (opponent goal); for AWAY toward y=0
   * (their attacking direction in this frame). pitch.js mirrors away tokens,
   * but the contract keeps ALL events in the home-attacking-up frame, so we
   * place AWAY attacking events near y~0..0.2 accordingly.
   */
  function coordFor(kind, attackingHome, rng) {
    var x = rndRange(rng, 0.2, 0.8);
    var yAtt, yLow, yHigh;
    switch (kind) {
      case 'goal':
        yAtt = attackingHome ? rndRange(rng, 0.92, 0.99) : rndRange(rng, 0.01, 0.08);
        return { x: FM.clamp(rndRange(rng, 0.38, 0.62), 0, 1), y: yAtt };
      case 'shot':
        yAtt = attackingHome ? rndRange(rng, 0.78, 0.92) : rndRange(rng, 0.08, 0.22);
        return { x: FM.clamp(rndRange(rng, 0.3, 0.7), 0, 1), y: yAtt };
      case 'save':
        // Save happens at the defending keeper's line.
        yAtt = attackingHome ? rndRange(rng, 0.93, 0.99) : rndRange(rng, 0.01, 0.07);
        return { x: FM.clamp(rndRange(rng, 0.4, 0.6), 0, 1), y: yAtt };
      case 'miss':
        yAtt = attackingHome ? rndRange(rng, 0.8, 0.95) : rndRange(rng, 0.05, 0.2);
        return { x: FM.clamp(x, 0, 1), y: yAtt };
      case 'corner':
        // Corner flag of the attacking end.
        yAtt = attackingHome ? rndRange(rng, 0.95, 0.99) : rndRange(rng, 0.01, 0.05);
        return { x: chance(rng, 0.5) ? rndRange(rng, 0.02, 0.08) : rndRange(rng, 0.92, 0.98), y: yAtt };
      case 'foul':
        yLow = attackingHome ? 0.35 : 0.2;
        yHigh = attackingHome ? 0.8 : 0.65;
        return { x: FM.clamp(x, 0, 1), y: rndRange(rng, yLow, yHigh) };
      case 'injury':
        return { x: FM.clamp(x, 0, 1), y: rndRange(rng, 0.25, 0.75) };
      case 'buildup':
      default:
        // Ball travelling up the pitch for the attacking side.
        yAtt = attackingHome ? rndRange(rng, 0.45, 0.72) : rndRange(rng, 0.28, 0.55);
        return { x: FM.clamp(x, 0, 1), y: yAtt };
    }
  }

  /**
   * Distribute `count` discrete events across realistic match minutes [3,90]
   * using the seeded rng, calling cb(minute) for each. Slightly back-loads to
   * mimic late-game tiredness producing more chances.
   */
  function scatter(rng, count, cb) {
    for (var i = 0; i < count; i++) {
      // Bias modestly toward the second half.
      var base = rng();
      var biased = base * 0.55 + (rng() < 0.45 ? 0.45 * rng() : 0);
      var minute = 3 + Math.floor(biased * 86); // [3,89]
      minute = FM.clamp(minute, 1, 90);
      cb(minute);
    }
  }

  /**
   * Insert a single halftime marker at minute 45, positioned after the last
   * sub-45 event and before the first >=45 event so the stream stays ordered.
   */
  function insertHalftime(events) {
    var ht = FM.factory.makeMatchEvent({
      minute: 45, type: 'halftime', team: 'home', playerId: null,
      x: 0.5, y: 0.5, detail: 'Half-time'
    });
    // Find first index whose minute > 45 (so HT sits at the boundary).
    var idx = events.length;
    for (var i = 0; i < events.length; i++) {
      if (events[i].minute > 45) { idx = i; break; }
    }
    events.splice(idx, 0, ht);
  }

  /**
   * Guarantee strict ascending minute ordering while pinning kickoff first and
   * fulltime last. Uses a stable insertion sort on a copy keyed by (minute,
   * phase) where kickoff=0 phase, fulltime=last phase.
   */
  function stableOrder(events) {
    events.sort(function (a, b) {
      var pa = phaseRank(a), pb = phaseRank(b);
      if (a.minute !== b.minute) return a.minute - b.minute;
      return pa - pb;
    });
  }

  function phaseRank(e) {
    if (e.type === 'kickoff') return -2;
    if (e.type === 'halftime') return 0;
    if (e.type === 'fulltime') return 10;
    // shot must precede its goal/save at the same minute.
    if (e.type === 'buildup') return 1;
    if (e.type === 'shot') return 2;
    if (e.type === 'save') return 3;
    if (e.type === 'goal') return 3;
    if (e.type === 'miss') return 3;
    return 4;
  }

  /** Best-effort surname extraction for tickers. */
  function lastName(name) {
    if (!name) return 'Player';
    var parts = String(name).trim().split(/\s+/);
    return parts[parts.length - 1] || name;
  }

  /* =========================================================================
   * Scorer-list construction: turn goal counts into Scorer entries with
   * minutes & assists, keeping homeGoals/awayGoals consistent.
   * ======================================================================= */
  function buildScorers(num, rng) {
    var scorers = [];
    var minutesUsed = {};

    function makeFor(side, count, players) {
      for (var g = 0; g < count; g++) {
        var scorer = pickScorer(rng, players);
        var assister = scorer ? pickAssister(rng, players, scorer) : null;
        var minute = uniqueMinute(rng, minutesUsed);
        scorers.push({
          playerId: scorer ? scorer.id : null,
          team: side,
          minute: minute,
          assistId: assister ? assister.id : null
        });
      }
    }

    makeFor('home', num.home.goals, num.homeL.players);
    makeFor('away', num.away.goals, num.awayL.players);

    // Order scorers chronologically for a tidy timeline.
    scorers.sort(function (a, b) { return a.minute - b.minute; });
    return scorers;
  }

  /** A match minute in [2,90] not yet used (so two goals don't collide). */
  function uniqueMinute(rng, used) {
    for (var tries = 0; tries < 30; tries++) {
      var m = rndInt(rng, 2, 90);
      if (!used[m]) { used[m] = true; return m; }
    }
    // All ~30 random tries hit used minutes: linearly scan for the first free
    // minute so we never return a duplicate (two goals colliding on one minute).
    var m = 2;
    while (used[m] && m <= 90) m++;
    if (m > 90) m = 90;
    used[m] = true;
    return m;
  }

  /* =========================================================================
   * Assemble a MatchResult from the numeric sim + scorers + ratings.
   * ======================================================================= */
  function buildResult(home, away, num, scorers, ratingInfo) {
    var result = FM.factory.makeMatchResult(home.id, away.id);
    result.homeGoals = num.home.goals;
    result.awayGoals = num.away.goals;

    result.stats.home.shots = num.home.shots;
    result.stats.home.onTarget = num.home.onTarget;
    result.stats.home.possession = num.home.possession;
    result.stats.home.corners = num.home.corners;
    result.stats.home.fouls = num.home.fouls;

    result.stats.away.shots = num.away.shots;
    result.stats.away.onTarget = num.away.onTarget;
    result.stats.away.possession = num.away.possession;
    result.stats.away.corners = num.away.corners;
    result.stats.away.fouls = num.away.fouls;

    // Contract invariant: possessions sum to exactly 100.
    var sum = result.stats.home.possession + result.stats.away.possession;
    if (sum !== 100) result.stats.away.possession = 100 - result.stats.home.possession;

    result.scorers = scorers;
    result.playerRatings = ratingInfo.ratings;
    result.mom = ratingInfo.mom;
    return result;
  }

  /* =========================================================================
   * PUBLIC: quickSim — numbers only, no event stream (AI-vs-AI bulk).
   * ======================================================================= */
  function quickSim(homeTeam, awayTeam, homeTactics, awayTactics) {
    var hT = homeTactics || (homeTeam && homeTeam.tactics) || FM.factory.makeTactics();
    var aT = awayTactics || (awayTeam && awayTeam.tactics) || FM.factory.makeTactics();
    var rng = FM.makeRng(deriveSeed(homeTeam, awayTeam));

    var num = simulateNumbers(homeTeam, awayTeam, hT, aT, rng);
    var scorers = buildScorers(num, rng);
    var injuries = collectInjuries(num, rng);
    var injuredIds = injuries.map(function (x) { return x.playerId; });
    var ratingInfo = computeRatings(num, scorers, injuredIds);

    return buildResult(homeTeam, awayTeam, num, scorers, ratingInfo);
  }

  /* =========================================================================
   * PUBLIC: simulate — full numbers + ordered event stream for animation.
   * ======================================================================= */
  function simulate(homeTeam, awayTeam, homeTactics, awayTactics) {
    var hT = homeTactics || (homeTeam && homeTeam.tactics) || FM.factory.makeTactics();
    var aT = awayTactics || (awayTeam && awayTeam.tactics) || FM.factory.makeTactics();
    var rng = FM.makeRng(deriveSeed(homeTeam, awayTeam) ^ 0x9e3779b9);

    var num = simulateNumbers(homeTeam, awayTeam, hT, aT, rng);
    var scorers = buildScorers(num, rng);
    var injuries = collectInjuries(num, rng);
    var injuredIds = injuries.map(function (x) { return x.playerId; });
    var ratingInfo = computeRatings(num, scorers, injuredIds);

    var result = buildResult(homeTeam, awayTeam, num, scorers, ratingInfo);
    var events = buildEvents(num, rng, scorers, injuries, { homeId: homeTeam.id, awayId: awayTeam.id });

    // --- Consistency guard: goal events per side === MatchResult goals. ---
    reconcileGoalsAndEvents(result, events);

    return { result: result, events: events };
  }

  /**
   * Collect at most one injury per side (each independently gated by
   * INJURY_MATCH_PROB), tagging which side it belongs to.
   */
  function collectInjuries(num, rng) {
    var out = [];
    var hInj = maybeInjury(rng, num.homeL.players);
    if (hInj) out.push({ side: 'home', playerId: hInj.playerId, minute: hInj.minute });
    var aInj = maybeInjury(rng, num.awayL.players);
    if (aInj) out.push({ side: 'away', playerId: aInj.playerId, minute: aInj.minute });
    return out;
  }

  /**
   * Defensive consistency check (contract §3.1): the count of `goal` events per
   * side must equal MatchResult.homeGoals/awayGoals. The scorer list and the
   * event stream are built from the SAME scorers array, so they already match;
   * this verifies and, if a drift ever occurred, trues the result up to the
   * authoritative goal-event count.
   */
  function reconcileGoalsAndEvents(result, events) {
    var hg = 0, ag = 0;
    for (var i = 0; i < events.length; i++) {
      if (events[i].type === 'goal') {
        if (events[i].team === 'home') hg++; else ag++;
      }
    }
    if (hg !== result.homeGoals) result.homeGoals = hg;
    if (ag !== result.awayGoals) result.awayGoals = ag;
  }

  /* =========================================================================
   * MOUNT — exactly the public surface declared in contract.js.
   * ======================================================================= */
  return {
    simulate: simulate,
    quickSim: quickSim
  };
})();
