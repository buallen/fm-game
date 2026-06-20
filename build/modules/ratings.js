/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * ratings.js  (load #3)  —  NUMERIC CORE
 *
 * Mount: FM.ratings
 *
 * Pure functions consumed by data / tactics / match / transfer / training /
 * season. Implements the authoritative formulas in contract §4:
 *   - computeCA(player)                        §4.1
 *   - effectiveCA(player)                      §4.2
 *   - teamStrength(team, lineup, tactics)      §4.3
 *   - playerValue(player) / suggestedWage(p)   §4.6
 *   - squadRating(team)                        (best-XI overall, §5)
 * Plus the season-level development helpers (growth/aging/value re-estimate)
 * that contract §4.5 references; exported here as a numeric service so that
 * training.developPlayer / season.endSeason call into ONE source of truth:
 *   - developPlayer(player, trainingFocus, played)
 *   - ageOnePlayer(player)
 *   - valuePlayer(player)   (alias of playerValue — task-requested name)
 *
 * IRON RULE: the IIFE body below runs at LOAD time and MUST NOT call any other
 * FM.* module function. It only *references* FM constants (ATTRS, POS_WEIGHTS,
 * TUNING, ...). All cross-module calls (none are needed here) would only ever
 * be made inside functions that run later. Reading FM.* constants at runtime is
 * fine; we resolve them lazily inside functions so we never depend on load
 * order beyond `contract.js` (which is always #1).
 * =========================================================================== */

FM.ratings = (function () {
  'use strict';

  /* -----------------------------------------------------------------------
   * Small local numeric helpers (kept private; do NOT shadow FM.clamp etc.).
   * We re-read FM.* at call time so we never capture stale references and we
   * never touch another module at load time.
   * --------------------------------------------------------------------- */

  function clamp(v, lo, hi) {
    // Prefer the contract helper at runtime; fall back to a local impl so a
    // single function call never throws if loaded in isolation for testing.
    if (FM && typeof FM.clamp === 'function') return FM.clamp(v, lo, hi);
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function tuning() { return (FM && FM.TUNING) || {}; }

  function attrMin() { return (FM && FM.ATTR_MIN != null) ? FM.ATTR_MIN : 1; }
  function attrMax() { return (FM && FM.ATTR_MAX != null) ? FM.ATTR_MAX : 99; }

  /** Safe attribute read: missing attrs default to FM.ATTR_DEFAULT. */
  function attrOf(player, key) {
    if (player && player.attrs && player.attrs[key] != null) return player.attrs[key];
    return (FM && FM.ATTR_DEFAULT != null) ? FM.ATTR_DEFAULT : 50;
  }

  /** Resolve the POS_WEIGHTS table for a posDetail, falling back to CM. */
  function weightsFor(posDetail) {
    var table = (FM && FM.POS_WEIGHTS) || {};
    if (posDetail && table[posDetail]) return table[posDetail];
    if (table.CM) return table.CM;
    // last-ditch: an empty-but-valid weight set keyed on every attr equally.
    var w = {};
    var list = (FM && FM.ATTRS) || [];
    for (var i = 0; i < list.length; i++) w[list[i]] = 1;
    return w;
  }

  /* =======================================================================
   * §4.1  computeCA(player) -> 1..99
   * ca = round( Σ(attr[a] * w[a]) / Σ w[a] ), clamped to [1,99].
   * ===================================================================== */
  function computeCA(player) {
    if (!player) return attrMin();
    var w = weightsFor(player.posDetail);
    var sumW = 0;
    var acc = 0;
    for (var a in w) {
      if (!Object.prototype.hasOwnProperty.call(w, a)) continue;
      var wt = w[a];
      if (!wt) continue; // weight 0 contributes nothing
      sumW += wt;
      acc += attrOf(player, a) * wt;
    }
    if (sumW <= 0) return attrMin();
    var ca = Math.round(acc / sumW);
    return clamp(ca, 1, 99);
  }

  /* =======================================================================
   * §4.2  effectiveCA(player) -> number (may be float; clamp [1,99])
   *   start from player.ca
   *   × (1 + form * FORM_RATING_SWING)
   *   if fitness < FITNESS_PENALTY_BELOW:
   *       × (1 - (threshold - fitness) * FITNESS_PENALTY_SCALE)
   *   morale: ± up to ±2% scaled by (morale-50)/50
   * ===================================================================== */
  function effectiveCA(player) {
    if (!player) return attrMin();
    var T = tuning();

    // Base from stored ca; if absent, derive it so we never read undefined.
    var base = (player.ca != null) ? player.ca : computeCA(player);

    // --- Form swing ---
    var form = (player.form != null) ? player.form : 0;
    var formSwing = (T.FORM_RATING_SWING != null) ? T.FORM_RATING_SWING : 0.04;
    var eff = base * (1 + form * formSwing);

    // --- Fitness penalty (only when below threshold) ---
    var fitness = (player.fitness != null) ? player.fitness : 100;
    var fitThreshold = (T.FITNESS_PENALTY_BELOW != null) ? T.FITNESS_PENALTY_BELOW : 70;
    var fitScale = (T.FITNESS_PENALTY_SCALE != null) ? T.FITNESS_PENALTY_SCALE : 0.004;
    if (fitness < fitThreshold) {
      var penaltyFactor = 1 - (fitThreshold - fitness) * fitScale;
      if (penaltyFactor < 0) penaltyFactor = 0; // never invert sign
      eff *= penaltyFactor;
    }

    // --- Morale: up to ±2% scaled by (morale-50)/50 ---
    var morale = (player.morale != null) ? player.morale : 50;
    var moraleNorm = (morale - 50) / 50;            // -1..+1
    if (moraleNorm < -1) moraleNorm = -1;
    if (moraleNorm > 1) moraleNorm = 1;
    eff *= (1 + 0.02 * moraleNorm);

    return clamp(eff, 1, 99);
  }

  /* =======================================================================
   * Position role buckets for teamStrength (§4.3).
   * Offensive emphasis vs defensive emphasis weights per posDetail. These are
   * "role buckets", derived from POS_DETAIL groups; not new tunables, just a
   * fixed lens for splitting an XI into attack/defence contributions.
   * A player contributes to attack and defence by these shares (each 0..1).
   * ===================================================================== */
  var ATTACK_SHARE = {
    GK: 0.00, CB: 0.05, FB: 0.30, DM: 0.30,
    CM: 0.55, AM: 0.85, WG: 0.85, ST: 1.00
  };
  var DEFENCE_SHARE = {
    GK: 1.00, CB: 1.00, FB: 0.75, DM: 0.90,
    CM: 0.55, AM: 0.20, WG: 0.20, ST: 0.10
  };

  function attackShareOf(posDetail) {
    return (ATTACK_SHARE[posDetail] != null) ? ATTACK_SHARE[posDetail] : 0.5;
  }
  function defenceShareOf(posDetail) {
    return (DEFENCE_SHARE[posDetail] != null) ? DEFENCE_SHARE[posDetail] : 0.5;
  }

  /**
   * Normalize a `lineup` argument into an array of Player objects.
   * Accepts:
   *   - array of Player objects (used directly)
   *   - array of player id strings (resolved via FM.state.players)
   * Falls back to the team's playerIds (first STARTING_XI) when empty/missing.
   */
  function resolveLineupPlayers(team, lineup) {
    var players = (FM && FM.state && FM.state.players) || {};
    var out = [];
    var i, item;

    if (lineup && lineup.length) {
      for (i = 0; i < lineup.length; i++) {
        item = lineup[i];
        if (item == null) continue;
        if (typeof item === 'string') {
          if (players[item]) out.push(players[item]);
        } else if (typeof item === 'object') {
          // Already a Player-like object.
          out.push(item);
        }
      }
    }

    if (out.length === 0 && team && team.playerIds && team.playerIds.length) {
      var xi = (FM && FM.STARTING_XI != null) ? FM.STARTING_XI : 11;
      for (i = 0; i < team.playerIds.length && out.length < xi; i++) {
        var pid = team.playerIds[i];
        if (players[pid]) out.push(players[pid]);
      }
    }
    return out;
  }

  /**
   * Try to learn the slot position assigned to each lineup index, so an
   * out-of-position player is penalised by tactics.roleFitness (§4.3 tail).
   * We only call FM.tactics at RUNTIME (legal), and guard every access so the
   * absence of tactics.js never throws — we degrade to natural position.
   */
  function slotPosForIndex(tactics, formationKey, idx, player) {
    // Prefer an explicit formation slot mapping if available.
    var fk = formationKey;
    if (!fk && tactics && tactics.formation) fk = tactics.formation;
    var formations = (FM && FM.FORMATIONS) || {};
    if (fk && formations[fk] && formations[fk].slots && formations[fk].slots[idx]) {
      return formations[fk].slots[idx].pos;
    }
    // Fall back to the player's natural detail position (perfect fit).
    return player && player.posDetail ? player.posDetail : null;
  }

  /**
   * roleFitness lookup that is safe at runtime: uses FM.tactics.roleFitness if
   * present, otherwise a sensible local approximation (1.0 if same detail or
   * same group, 0.7 cross-group). Never called at load time.
   */
  function roleFitnessSafe(player, slotPos) {
    if (!slotPos || !player) return 1;
    if (FM && FM.tactics && typeof FM.tactics.roleFitness === 'function') {
      try {
        var rf = FM.tactics.roleFitness(player, slotPos);
        if (typeof rf === 'number' && isFinite(rf)) return clamp(rf, 0, 1);
      } catch (e) { /* fall through to local approximation */ }
    }
    // Local fallback.
    if (player.posDetail === slotPos) return 1;
    var groupMap = (FM && FM.POS_DETAIL_GROUP) || {};
    var pg = groupMap[player.posDetail];
    var sg = groupMap[slotPos];
    if (pg && sg && pg === sg) return 0.85;
    // GK in outfield (or vice-versa) is dreadful.
    if (player.posDetail === 'GK' || slotPos === 'GK') return 0.25;
    return 0.6;
  }

  /* =======================================================================
   * §4.3  teamStrength(team, lineup, tactics) -> {attack, defence, overall}
   *
   *   For each of the (up to) 11 players:
   *     contrib = effectiveCA(p) × roleFitness(p, slotPos)
   *   attackBase  = weighted mean of contrib by ATTACK_SHARE
   *   defenceBase = weighted mean of contrib by DEFENCE_SHARE
   *   attack  = attackBase  × (1 + MENTALITY_ATTACK_MOD + TEMPO_MOD)
   *   defence = defenceBase × (1 + MENTALITY_DEFENCE_MOD + PRESSING_MOD)
   *   tactic influence bounded by TUNING.TEAM_TACTIC_WEIGHT
   *   overall = round((attack + defence) / 2)
   * ===================================================================== */
  function teamStrength(team, lineup, tactics) {
    var T = tuning();

    // Resolve tactics object (fall back to team.tactics, then defaults).
    var tac = tactics || (team && team.tactics) || {};
    var formationKey = tac.formation || (team && team.formation) || '442';

    var squad = resolveLineupPlayers(team, lineup);

    // Degenerate squad: produce a neutral-but-valid strength.
    if (!squad.length) {
      return { attack: 1, defence: 1, overall: 1 };
    }

    var attNum = 0, attDen = 0;
    var defNum = 0, defDen = 0;

    for (var i = 0; i < squad.length; i++) {
      var p = squad[i];
      if (!p) continue;
      var slotPos = slotPosForIndex(tac, formationKey, i, p);
      var fit = roleFitnessSafe(p, slotPos);
      var contrib = effectiveCA(p) * fit;

      var aShare = attackShareOf(p.posDetail);
      var dShare = defenceShareOf(p.posDetail);

      attNum += contrib * aShare; attDen += aShare;
      defNum += contrib * dShare; defDen += dShare;
    }

    var attackBase = attDen > 0 ? (attNum / attDen) : 1;
    var defenceBase = defDen > 0 ? (defNum / defDen) : 1;

    // --- Tactics modifiers, bounded by TEAM_TACTIC_WEIGHT ---
    var tacticWeight = (T.TEAM_TACTIC_WEIGHT != null) ? T.TEAM_TACTIC_WEIGHT : 0.25;

    var mentality = tac.mentality || 'balanced';
    var tempo = tac.tempo || 'normal';
    var pressing = tac.pressing || 'medium';

    var mAtk = ((FM && FM.MENTALITY_ATTACK_MOD) || {})[mentality];
    var mDef = ((FM && FM.MENTALITY_DEFENCE_MOD) || {})[mentality];
    var tMod = ((FM && FM.TEMPO_MOD) || {})[tempo];
    var pMod = ((FM && FM.PRESSING_MOD) || {})[pressing];
    if (mAtk == null) mAtk = 0;
    if (mDef == null) mDef = 0;
    if (tMod == null) tMod = 0;
    if (pMod == null) pMod = 0;

    // Raw multiplicative modifier, then scale the *deviation from 1* by the
    // tactic weight so tactics can shift strength by at most ±TEAM_TACTIC_WEIGHT
    // of the raw modifier magnitude (keeps tactics influence bounded, §4.3).
    var atkModRaw = mAtk + tMod;     // e.g. allout+fast => +0.21
    var defModRaw = mDef + pMod;     // e.g. defensive+high => +0.18
    var atkMod = atkModRaw * (tacticWeight / 0.25); // 0.25 is the design baseline
    var defMod = defModRaw * (tacticWeight / 0.25);

    var attack = attackBase * (1 + atkMod);
    var defence = defenceBase * (1 + defMod);

    attack = clamp(attack, 1, 99);
    defence = clamp(defence, 1, 99);

    var overall = clamp(Math.round((attack + defence) / 2), 1, 99);

    return { attack: attack, defence: defence, overall: overall };
  }

  /* =======================================================================
   * squadRating(team) -> 1..99
   * Overall rating of a team's BEST XI. We need a lineup; at runtime we may
   * call FM.tactics.autoPickXI (legal — runtime only), guarded. If tactics.js
   * isn't available we greedily pick the 11 highest-ca players (GK first).
   * ===================================================================== */
  function squadRating(team) {
    if (!team) return 1;
    var players = (FM && FM.state && FM.state.players) || {};
    var formationKey = team.formation || '442';
    var lineup = null;

    // Prefer the real auto-picker (runtime only).
    if (FM && FM.tactics && typeof FM.tactics.autoPickXI === 'function') {
      try {
        var picked = FM.tactics.autoPickXI(team, formationKey);
        if (picked && picked.length) lineup = picked;
      } catch (e) { lineup = null; }
    }

    // Local greedy fallback: GK with best goalkeeping ca first, then top CA.
    if (!lineup) {
      var ids = (team.playerIds || []).slice();
      var withMeta = [];
      for (var i = 0; i < ids.length; i++) {
        var p = players[ids[i]];
        if (!p) continue;
        var ca = (p.ca != null) ? p.ca : computeCA(p);
        withMeta.push({ id: ids[i], ca: ca, isGK: p.posDetail === 'GK' });
      }
      withMeta.sort(function (a, b) { return b.ca - a.ca; });

      var xi = (FM && FM.STARTING_XI != null) ? FM.STARTING_XI : 11;
      var out = [];
      // Slot 0 must be a GK if we have one.
      var gkIdx = -1;
      for (var g = 0; g < withMeta.length; g++) {
        if (withMeta[g].isGK) { gkIdx = g; break; }
      }
      if (gkIdx >= 0) {
        out.push(withMeta[gkIdx].id);
        withMeta.splice(gkIdx, 1);
      }
      for (var j = 0; j < withMeta.length && out.length < xi; j++) {
        out.push(withMeta[j].id);
      }
      lineup = out;
    }

    if (!lineup || !lineup.length) return 1;
    var s = teamStrength(team, lineup, team.tactics);
    return clamp(Math.round(s.overall), 1, 99);
  }

  /* =======================================================================
   * §4.6  Value & wage
   *   value = VALUE_BASE * (ca/50)^VALUE_CA_EXP
   *           * (1 + (pa-ca)*VALUE_POTENTIAL_BONUS)
   *           * ageMultiplier(age)
   *   wage  = round(value * WAGE_FROM_VALUE)   // weekly
   *
   *   ageMultiplier: bell-ish curve centered at VALUE_AGE_PEAK=25,
   *   ≈0.6 at 18 and at 33, rising to 1.0 at peak.
   * ===================================================================== */
  function ageMultiplier(age) {
    var T = tuning();
    var peak = (T.VALUE_AGE_PEAK != null) ? T.VALUE_AGE_PEAK : 25;
    if (age == null) age = peak;

    // Bell curve with side-specific spread so we hit the spec landmarks:
    //   mult ≈ 1.0 at peak(25), ≈0.6 at 18 (7 yrs below) AND ≈0.6 at 33 (8 yrs
    //   above). Because 33 is 8 yrs from peak vs 18 being 7 yrs, we widen the
    //   OLD side so both landmarks land near 0.6.
    //   exp(-(d/spread)^2)=0.6  ->  spread = |d| / sqrt(-ln(0.6))
    //   young: 7 / 0.7147 ≈ 9.79   |   old: 8 / 0.7147 ≈ 11.19
    var d = age - peak;
    var spreadYoung = 9.79; // below peak (18 -> ~0.60)
    var spreadOld = 11.19;  // above peak (33 -> ~0.60)
    var spread = d < 0 ? spreadYoung : spreadOld;
    var mult = Math.exp(-Math.pow(d / spread, 2));

    // Hard floor so ancient/teen players still carry a little value.
    if (mult < 0.15) mult = 0.15;
    return mult;
  }

  function playerValue(p) {
    if (!p) return 0;
    var T = tuning();

    var ca = (p.ca != null) ? p.ca : computeCA(p);
    var pa = (p.pa != null) ? p.pa : ca;
    if (pa < ca) pa = ca;

    var base = (T.VALUE_BASE != null) ? T.VALUE_BASE : 250000;
    var caExp = (T.VALUE_CA_EXP != null) ? T.VALUE_CA_EXP : 3.2;
    var potBonus = (T.VALUE_POTENTIAL_BONUS != null) ? T.VALUE_POTENTIAL_BONUS : 0.02;

    var caFactor = Math.pow(ca / 50, caExp);
    var potFactor = 1 + (pa - ca) * potBonus;
    if (potFactor < 0) potFactor = 0;

    var ageMult = ageMultiplier(p.age);

    var value = base * caFactor * potFactor * ageMult;

    // Currency is integer credits — no decimals.
    value = Math.round(value);
    if (value < 0) value = 0;
    return value;
  }

  /** Task-requested alias name. Identical to playerValue. */
  function valuePlayer(p) { return playerValue(p); }

  function suggestedWage(p) {
    if (!p) return 0;
    var T = tuning();
    var wageRate = (T.WAGE_FROM_VALUE != null) ? T.WAGE_FROM_VALUE : 0.0009;
    var value = playerValue(p);
    var wage = Math.round(value * wageRate);
    if (wage < 0) wage = 0;
    return wage;
  }

  /* =======================================================================
   * §4.5  Growth / aging (season-level). Implemented here as the numeric
   * core so training.developPlayer / season.endSeason delegate to ONE place.
   *
   * developPlayer(player, trainingFocus, played):
   *   - young  (age < PEAK_AGE_LOW): grow toward pa, distribute across the
   *     position's top-weighted attrs; training focus & regular apps boost.
   *   - prime  (PEAK_AGE_LOW..PEAK_AGE_HIGH): tiny ±1 jitter toward pa.
   *   - veteran(age > PEAK_AGE_HIGH): decline physicals first.
   *   recompute ca; pa never increases (may drop slightly post-32).
   *
   * `played` may be a number (apps) or a context object {trained, apps}; we
   * accept both so the contract's training.developPlayer(p,{trained,apps})
   * shape and the task's developPlayer(p, focus, played) shape both work.
   * ===================================================================== */

  /** Determine the top-N weighted attrs for a position (for distribution). */
  function topWeightedAttrs(posDetail, n) {
    var w = weightsFor(posDetail);
    var arr = [];
    for (var a in w) {
      if (Object.prototype.hasOwnProperty.call(w, a) && w[a] > 0) {
        arr.push({ attr: a, wt: w[a] });
      }
    }
    arr.sort(function (x, y) { return y.wt - x.wt; });
    var out = [];
    for (var i = 0; i < arr.length && i < (n || arr.length); i++) out.push(arr[i].attr);
    return out;
  }

  function bumpAttr(player, key, delta) {
    if (!player.attrs) player.attrs = {};
    var cur = (player.attrs[key] != null) ? player.attrs[key] : ((FM && FM.ATTR_DEFAULT != null) ? FM.ATTR_DEFAULT : 50);
    player.attrs[key] = clamp(Math.round(cur + delta), attrMin(), attrMax());
  }

  /** Whether a training focus emphasises growth (youth/technique/etc). */
  function focusGrowthBoost(focus) {
    // Any explicit, non-default focus counts as "trained" emphasis.
    if (!focus) return false;
    if (focus === 'balanced') return false;
    return true;
  }

  /** Map a training focus to the attrs it preferentially grows. */
  function focusAttrs(focus) {
    switch (focus) {
      case 'attack':    return ['finishing', 'dribbling', 'composure', 'technique'];
      case 'defence':   return ['tackling', 'marking', 'positioning', 'heading'];
      case 'fitness':   return ['pace', 'stamina', 'strength', 'agility'];
      case 'technique': return ['technique', 'firstTouch', 'passing', 'vision'];
      case 'youth':     return null; // handled via natural top-weighted attrs
      default:          return null;
    }
  }

  /**
   * Normalize the third argument of developPlayer into {trained, apps}.
   * Accepts: number(apps) | {trained, apps} | boolean(trained) | undefined.
   */
  function normalizePlayed(trainingFocus, played) {
    var trained = focusGrowthBoost(trainingFocus);
    var apps = 0;
    if (played == null) {
      // nothing
    } else if (typeof played === 'number') {
      apps = played;
    } else if (typeof played === 'boolean') {
      trained = trained || played;
    } else if (typeof played === 'object') {
      if (played.apps != null) apps = played.apps;
      if (played.trained != null) trained = trained || !!played.trained;
    }
    return { trained: trained, apps: apps };
  }

  function developPlayer(player, trainingFocus, played) {
    if (!player) return player;
    var T = tuning();

    var peakLow = (T.PEAK_AGE_LOW != null) ? T.PEAK_AGE_LOW : 24;
    var peakHigh = (T.PEAK_AGE_HIGH != null) ? T.PEAK_AGE_HIGH : 29;
    var youthMax = (T.YOUTH_GROWTH_MAX != null) ? T.YOUTH_GROWTH_MAX : 4;
    var declineMax = (T.DECLINE_MAX != null) ? T.DECLINE_MAX : 3;
    var trainScale = (T.TRAIN_GROWTH_SCALE != null) ? T.TRAIN_GROWTH_SCALE : 0.5;
    var appsBonus = (T.APPS_GROWTH_BONUS != null) ? T.APPS_GROWTH_BONUS : 1;

    var ctx = normalizePlayed(trainingFocus, played);
    var age = (player.age != null) ? player.age : peakLow;

    // Ensure ca/pa exist & are coherent before we operate.
    if (player.ca == null) player.ca = computeCA(player);
    if (player.pa == null) player.pa = player.ca;
    if (player.pa < player.ca) player.pa = player.ca;

    if (age < peakLow) {
      /* ---- Youth growth: grow toward pa ---- */
      var gap = player.pa - player.ca;
      if (gap < 0) gap = 0;

      var rawGrowth = Math.min(youthMax, gap * 0.4)
        * (ctx.trained ? (1 + trainScale) : 1)
        + (ctx.apps >= 10 ? appsBonus : 0);
      var growth = Math.round(rawGrowth);
      if (growth < 0) growth = 0;

      if (growth > 0) {
        // Distribute growth across the position's top-weighted attrs, biased
        // toward the focus attrs when a focus is set.
        var targets = topWeightedAttrs(player.posDetail, 6);
        var fAttrs = focusAttrs(trainingFocus);
        if (fAttrs && fAttrs.length) {
          // Move focus attrs to the front of the distribution list.
          var merged = [];
          var seen = {};
          for (var f = 0; f < fAttrs.length; f++) {
            if (!seen[fAttrs[f]]) { merged.push(fAttrs[f]); seen[fAttrs[f]] = 1; }
          }
          for (var t = 0; t < targets.length; t++) {
            if (!seen[targets[t]]) { merged.push(targets[t]); seen[targets[t]] = 1; }
          }
          targets = merged;
        }
        if (!targets.length) targets = (FM && FM.ATTRS) ? FM.ATTRS.slice(0, 6) : ['passing'];

        // Spread `growth` points round-robin over the target attrs.
        for (var gi = 0; gi < growth; gi++) {
          var key = targets[gi % targets.length];
          bumpAttr(player, key, 1);
        }
      }
    } else if (age >= peakLow && age <= peakHigh) {
      /* ---- Prime: tiny ±1 jitter toward pa ---- */
      // Use a deterministic per-player jitter so season rollovers are
      // reproducible from the save seed (no Math.random in saved logic).
      var seedStr = String(player.id) + ':' + String(player.age) + ':prime';
      var rng = makeLocalRng(seedStr);
      var gapPrime = player.pa - player.ca;
      var primeTargets = topWeightedAttrs(player.posDetail, 4);
      if (primeTargets.length) {
        var pick = primeTargets[Math.floor(rng() * primeTargets.length)];
        // Drift toward pa: +1 if still below potential, else small -1 chance.
        if (gapPrime > 0 && rng() < 0.6) {
          bumpAttr(player, pick, 1);
        } else if (gapPrime <= 0 && rng() < 0.25) {
          bumpAttr(player, pick, -1);
        }
      }
    } else {
      /* ---- Veteran decline: physicals first ---- */
      var decline = Math.round(declineMax * (age - peakHigh) / 6);
      // Season-level amount; allow decline=0 (no decline) so just-past-peak
      // players are NOT forced to lose CA every season. Only deep veterans
      // (peakHigh+3 and beyond) get a guaranteed minimum touch of decline.
      if (decline < 1 && age >= peakHigh + 3) decline = 1;
      if (decline < 0) decline = 0;
      var physical = ['pace', 'stamina', 'agility', 'strength'];
      // Apply decline to physical attrs round-robin.
      for (var di = 0; di < decline; di++) {
        var pkey = physical[di % physical.length];
        bumpAttr(player, pkey, -1);
      }
      // pa may drop slightly post-32 (it never increases).
      if (age > 32 && player.pa > player.ca) {
        player.pa = clamp(player.pa - 1, 1, 99);
      }
    }

    // Recompute ca from the (possibly) changed attrs.
    player.ca = computeCA(player);
    // pa never increases; keep coherent.
    if (player.pa < player.ca) player.pa = player.ca;
    player.pa = clamp(player.pa, 1, 99);

    // Re-estimate value after development (kept in sync for transfer/UI).
    player.value = playerValue(player);

    return player;
  }

  /**
   * ageOnePlayer(player): season-rollover age bump + the §4.5 development for
   * that new age, plus a value re-estimate. This is the "one call per player
   * at season end" convenience used by season.endSeason. It increments age by
   * exactly 1, then applies developPlayer with the player's recent apps.
   *
   * It reads seasonStats.apps (if present) to decide the apps bonus, and any
   * `_trainingFocus` hint that training.js may have stamped on the player
   * (optional; falls back to no-focus). It does NOT reset seasonStats — that
   * is season.endSeason's responsibility per the contract division of labour.
   */
  function ageOnePlayer(player) {
    if (!player) return player;
    // Season-end age increment.
    player.age = ((player.age != null) ? player.age : 24) + 1;

    var apps = 0;
    if (player.seasonStats && player.seasonStats.apps != null) {
      apps = player.seasonStats.apps;
    }
    var focus = player._trainingFocus || null;

    developPlayer(player, focus, { trained: focusGrowthBoost(focus), apps: apps });
    return player;
  }

  /* -----------------------------------------------------------------------
   * Local deterministic RNG for the tiny prime-age jitter. We intentionally
   * do NOT depend on FM.makeRng existing at load (it does, from contract.js)
   * but we still guard for isolated testing. Seeded so saves are reproducible.
   * --------------------------------------------------------------------- */
  function makeLocalRng(seedStr) {
    var seed;
    if (FM && typeof FM.hashStr === 'function') {
      seed = FM.hashStr(seedStr);
    } else {
      // tiny inline FNV-1a fallback
      var h = 2166136261 >>> 0;
      var s = String(seedStr);
      for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      seed = h >>> 0;
    }
    if (FM && typeof FM.makeRng === 'function') return FM.makeRng(seed);
    // inline mulberry32 fallback
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* =======================================================================
   * PUBLIC API — EXACT keys required by contract.js FM.ratings stub:
   *   computeCA, effectiveCA, teamStrength, playerValue, suggestedWage,
   *   squadRating
   * Plus task-required numeric-core helpers consumed by training/season:
   *   developPlayer, ageOnePlayer, valuePlayer
   * ===================================================================== */
  return {
    // ---- contract-mandated public surface ----
    computeCA: computeCA,
    effectiveCA: effectiveCA,
    teamStrength: teamStrength,
    playerValue: playerValue,
    suggestedWage: suggestedWage,
    squadRating: squadRating,
    // ---- numeric-core development helpers (task-required) ----
    developPlayer: developPlayer,
    ageOnePlayer: ageOnePlayer,
    valuePlayer: valuePlayer
  };
})();
