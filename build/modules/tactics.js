/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * tactics.js  (load #4)  —  mounts FM.tactics
 *
 * Responsibility: formations & starting XI.
 *   - autoPickXI(team, formationKey)     → 11 player ids (index 0 = GK)
 *   - validateLineup(team, lineup)       → { ok, reason? }
 *   - positionsFor(lineup, formationKey) → [{ playerId, pos, x, y }]
 *   - roleFitness(p, slotPos)            → 0..1   (how well a player fits a slot)
 *
 * Consumers (runtime only): ui, match (match.simulate auto-picks when a
 * tactics.lineup is empty), ratings.teamStrength (uses roleFitness to discount
 * out-of-position players), season.
 *
 * IRON RULE: the IIFE body below runs at load time and MUST NOT call any other
 * FM.* module function. It only *references* contract constants (FM.FORMATIONS,
 * FM.POS_DETAIL, FM.POS_DETAIL_GROUP, FM.POS_WEIGHTS, FM.STARTING_XI, ...).
 * roleFitness is deliberately self-contained (no cross-module calls) because
 * ratings.teamStrength calls it; everything it needs is in contract.js.
 * =========================================================================== */
FM.tactics = (function () {
  'use strict';

  /* -------------------------------------------------------------------------
   * Position affinity model (self-contained — no cross-module calls).
   *
   * roleFitness answers "how naturally does a player whose home role is
   * p.posDetail perform when fielded in slotPos?". 1.0 = perfect fit (home
   * role), lower = increasingly foreign. Derived purely from the contract's
   * POS_DETAIL set + POS_DETAIL_GROUP buckets; no invented attribute fields.
   *
   * AFFINITY[fromRole][toRole] = 0..1. Symmetric-ish but tuned per real-world
   * positional transferability (e.g. CM→AM is easier than CM→GK).
   * ----------------------------------------------------------------------- */
  var AFFINITY = {
    GK: { GK: 1.00, CB: 0.30, FB: 0.20, DM: 0.15, CM: 0.10, AM: 0.10, WG: 0.10, ST: 0.10 },
    CB: { GK: 0.25, CB: 1.00, FB: 0.78, DM: 0.70, CM: 0.45, AM: 0.30, WG: 0.30, ST: 0.40 },
    FB: { GK: 0.20, CB: 0.72, FB: 1.00, DM: 0.62, CM: 0.55, AM: 0.45, WG: 0.78, ST: 0.35 },
    DM: { GK: 0.18, CB: 0.70, FB: 0.60, DM: 1.00, CM: 0.85, AM: 0.55, WG: 0.45, ST: 0.35 },
    CM: { GK: 0.15, CB: 0.45, FB: 0.55, DM: 0.82, CM: 1.00, AM: 0.85, WG: 0.62, ST: 0.50 },
    AM: { GK: 0.12, CB: 0.30, FB: 0.45, DM: 0.52, CM: 0.82, AM: 1.00, WG: 0.78, ST: 0.72 },
    WG: { GK: 0.12, CB: 0.28, FB: 0.72, DM: 0.42, CM: 0.58, AM: 0.78, WG: 1.00, ST: 0.66 },
    ST: { GK: 0.12, CB: 0.38, FB: 0.32, DM: 0.32, CM: 0.48, AM: 0.72, WG: 0.66, ST: 1.00 }
  };

  // Fallback used if a role pairing is somehow missing from the table.
  var AFFINITY_FALLBACK = 0.25;

  /* -------------------------------------------------------------------------
   * Internal helpers
   * ----------------------------------------------------------------------- */

  // Resolve a player object from an id using the LIVE state at call time.
  // (Runtime only — never invoked during the load-time IIFE body.)
  function playerById(id) {
    if (id == null) return null;
    var players = FM.state && FM.state.players;
    return (players && players[id]) || null;
  }

  // Normalize a formation key to a real FORMATIONS entry; falls back to '442'.
  function resolveFormation(formationKey) {
    if (formationKey && FM.FORMATIONS[formationKey]) return formationKey;
    if (FM.FORMATIONS['442']) return '442';
    // Last resort: first available key.
    var keys = FM.FORMATION_KEYS || Object.keys(FM.FORMATIONS);
    return keys[0];
  }

  // Return the 11-slot array for a formation (each { pos, x, y }).
  function slotsFor(formationKey) {
    var key = resolveFormation(formationKey);
    return FM.FORMATIONS[key].slots;
  }

  // Crude positional strength used ONLY for picking/ordering inside tactics.
  // We avoid calling FM.ratings.computeCA (cross-module). Instead we read the
  // player's own cached `ca` (set by ratings during world-gen / training) and
  // gently bias it by form & fitness so the auto-picker prefers in-form, fit
  // players. This is intentionally simple — true strength lives in ratings.
  function pickScore(p, slotPos) {
    if (!p) return -Infinity;
    var ca = typeof p.ca === 'number' ? p.ca : (FM.ATTR_DEFAULT || 50);
    var fit = roleFitness(p, slotPos);          // 0..1 positional suitability
    var formAdj = 1;
    if (typeof p.form === 'number') {
      var swing = (FM.TUNING && FM.TUNING.FORM_RATING_SWING) || 0.04;
      formAdj = 1 + p.form * swing;
    }
    var fitnessAdj = 1;
    if (typeof p.fitness === 'number' && FM.TUNING) {
      var below = FM.TUNING.FITNESS_PENALTY_BELOW;
      var scale = FM.TUNING.FITNESS_PENALTY_SCALE;
      if (below != null && scale != null && p.fitness < below) {
        fitnessAdj = 1 - (below - p.fitness) * scale;
        if (fitnessAdj < 0.4) fitnessAdj = 0.4;
      }
    }
    // Injured players are heavily de-prioritised but still selectable as a last
    // resort (so an injury-ravaged squad can still field 11).
    var injuredPenalty = (p.injuryDays && p.injuryDays > 0) ? 0.35 : 1;

    return ca * fit * formAdj * fitnessAdj * injuredPenalty;
  }

  // Collect the squad's player objects (skipping ids with no live player).
  function squadPlayers(team) {
    var out = [];
    if (!team || !team.playerIds) return out;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = playerById(team.playerIds[i]);
      if (p) out.push(p);
    }
    return out;
  }

  /* -------------------------------------------------------------------------
   * PUBLIC: roleFitness(p, slotPos) → 0..1
   * How well player p (natural role p.posDetail) fits a slot whose role is
   * slotPos. Pure function of the two role strings — safe to call from ratings.
   * ----------------------------------------------------------------------- */
  function roleFitness(p, slotPos) {
    if (!p) return 0;
    var from = p.posDetail;
    // Guard against malformed players / unknown roles.
    if (!from || !AFFINITY[from]) {
      // Unknown source role: fall back to group-level proximity if possible.
      var grp = p.posGroup;
      if (grp && slotPos && FM.POS_DETAIL_GROUP[slotPos] === grp) return 0.6;
      return AFFINITY_FALLBACK;
    }
    if (!slotPos) return AFFINITY_FALLBACK;
    var row = AFFINITY[from];
    var v = row[slotPos];
    return typeof v === 'number' ? v : AFFINITY_FALLBACK;
  }

  /* -------------------------------------------------------------------------
   * PUBLIC: autoPickXI(team, formationKey) → string[11]
   * Greedy best-XI selection. Fills the GK slot first (slot[0] is always GK),
   * then assigns remaining slots in a priority order using a
   * candidate × slot score matrix so high-rated players land in their best fit
   * while every slot still gets filled. Returns exactly STARTING_XI ids
   * (index 0 = GK). If the squad is short, the lineup is padded with whatever
   * ids remain (or [] when the team has fewer than 1 player).
   * ----------------------------------------------------------------------- */
  function autoPickXI(team, formationKey) {
    var key = resolveFormation(formationKey || (team && team.formation));
    var slots = slotsFor(key);
    var xiSize = FM.STARTING_XI || 11;

    var pool = squadPlayers(team);
    // Deterministic baseline ordering: best ca first, ties broken by id so the
    // result is stable across calls (no Math.random in selection logic).
    pool.sort(function (a, b) {
      var d = (b.ca || 0) - (a.ca || 0);
      if (d !== 0) return d;
      return String(a.id).localeCompare(String(b.id));
    });

    var lineup = new Array(slots.length);
    var used = {}; // playerId -> true once assigned

    // --- 1. Goalkeeper: slot 0. Prefer a real GK, else best available. ------
    var gkSlotPos = slots[0].pos; // 'GK'
    var gkId = bestCandidateForSlot(pool, gkSlotPos, used);
    if (gkId == null && pool.length) gkId = pool[0].id; // emergency keeper
    if (gkId != null) { lineup[0] = gkId; used[gkId] = true; }

    // --- 2. Outfield slots: assign in a stable priority order. --------------
    // Order outfield slots so that the most "specialist" slots (those with the
    // narrowest pool of natural fits) get first pick, reducing the chance a
    // specialist (e.g. a lone ST) is stolen by a generalist slot.
    var outfield = [];
    for (var s = 1; s < slots.length; s++) outfield.push(s);
    outfield.sort(function (i, j) {
      var pi = slotSpecialism(pool, slots[i].pos, used);
      var pj = slotSpecialism(pool, slots[j].pos, used);
      if (pi !== pj) return pi - pj;          // fewer good fits → earlier
      return i - j;                            // stable
    });

    for (var o = 0; o < outfield.length; o++) {
      var idx = outfield[o];
      var slotPos = slots[idx].pos;
      var pick = bestCandidateForSlot(pool, slotPos, used);
      if (pick != null) { lineup[idx] = pick; used[pick] = true; }
    }

    // --- 3. Backfill any still-empty slots with leftovers. ------------------
    var leftovers = [];
    for (var li = 0; li < pool.length; li++) {
      if (!used[pool[li].id]) leftovers.push(pool[li].id);
    }
    var lp = 0;
    for (var f = 0; f < lineup.length; f++) {
      if (lineup[f] == null && lp < leftovers.length) {
        lineup[f] = leftovers[lp++];
        used[lineup[f]] = true;
      }
    }

    // --- 4. Trim/normalise to exactly xiSize ids. ---------------------------
    var result = [];
    for (var r = 0; r < lineup.length && result.length < xiSize; r++) {
      if (lineup[r] != null) result.push(lineup[r]);
    }
    // If still short (tiny squad), there is nothing more to add — return what
    // we have (callers/validateLineup will surface the shortfall).
    return result;
  }

  // Best unused candidate for a slot, by pickScore. Returns id or null.
  function bestCandidateForSlot(pool, slotPos, used) {
    var bestId = null;
    var bestScore = -Infinity;
    for (var i = 0; i < pool.length; i++) {
      var p = pool[i];
      if (used[p.id]) continue;
      var sc = pickScore(p, slotPos);
      if (sc > bestScore) { bestScore = sc; bestId = p.id; }
    }
    return bestId;
  }

  // How "specialist" a slot is: count of remaining players with a strong
  // natural fit (roleFitness ≥ 0.8). Fewer = more specialist = pick earlier.
  function slotSpecialism(pool, slotPos, used) {
    var n = 0;
    for (var i = 0; i < pool.length; i++) {
      var p = pool[i];
      if (used[p.id]) continue;
      if (roleFitness(p, slotPos) >= 0.8) n++;
    }
    return n;
  }

  /* -------------------------------------------------------------------------
   * PUBLIC: validateLineup(team, lineup) → { ok, reason? }
   * Checks a (manually chosen) lineup against the team's formation rules:
   *   - correct count (=== STARTING_XI)
   *   - no null/empty entries
   *   - no duplicates
   *   - every id belongs to the team's squad
   *   - slot 0 must be a goalkeeper (natural GK preferred; warns otherwise via
   *     reason but a non-GK in goal is still flagged as not-ok since the
   *     contract guarantees slot[0] is the GK slot)
   * ----------------------------------------------------------------------- */
  function validateLineup(team, lineup) {
    var xiSize = FM.STARTING_XI || 11;

    if (!team) return { ok: false, reason: 'No team supplied.' };
    if (!Array.isArray(lineup)) return { ok: false, reason: 'Lineup is not a list.' };
    if (lineup.length !== xiSize) {
      return { ok: false, reason: 'Lineup must name exactly ' + xiSize + ' players (got ' + lineup.length + ').' };
    }

    var squad = {};
    if (team.playerIds) {
      for (var i = 0; i < team.playerIds.length; i++) squad[team.playerIds[i]] = true;
    }

    var seen = {};
    for (var j = 0; j < lineup.length; j++) {
      var id = lineup[j];
      if (id == null || id === '') {
        return { ok: false, reason: 'Slot ' + (j + 1) + ' is empty.' };
      }
      if (seen[id]) {
        return { ok: false, reason: 'Player ' + id + ' is selected more than once.' };
      }
      seen[id] = true;
      if (!squad[id]) {
        return { ok: false, reason: 'Player ' + id + ' is not in this squad.' };
      }
    }

    // Slot 0 must be a goalkeeper.
    var gk = playerById(lineup[0]);
    if (!gk) {
      return { ok: false, reason: 'Goalkeeper slot is empty.' };
    }
    if (gk.posDetail !== 'GK' && gk.posGroup !== 'GK') {
      return { ok: false, reason: (gk.name || lineup[0]) + ' is not a goalkeeper but is in goal.' };
    }

    return { ok: true };
  }

  /* -------------------------------------------------------------------------
   * PUBLIC: positionsFor(lineup, formationKey) → [{ playerId, pos, x, y }]
   * Maps each lineup id onto its formation slot, carrying the slot's role and
   * home-attacking-up coordinates (pitch.js mirrors for the away side). The i-th
   * lineup id is paired with the i-th formation slot. Extra ids beyond the slot
   * count are ignored; missing ids yield a slot with playerId: null so callers
   * (pitch/ui) can still render the empty position.
   * ----------------------------------------------------------------------- */
  function positionsFor(lineup, formationKey) {
    var slots = slotsFor(formationKey);
    var list = Array.isArray(lineup) ? lineup : [];
    var out = [];
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      out.push({
        playerId: list[i] != null ? list[i] : null,
        pos: slot.pos,
        x: slot.x,
        y: slot.y
      });
    }
    return out;
  }

  /* -------------------------------------------------------------------------
   * EXTRA (named in the module brief): formationCoords & pickBestXI.
   * These are thin, contract-safe conveniences requested by the brief
   * ("formationCoords(formation,side)", "pickBestXI(team,formation)"). They do
   * NOT replace the canonical contract.js surface; they sit alongside it.
   * ----------------------------------------------------------------------- */

  // formationCoords(formationKey, side) → 11 × { x, y } in the frame used by
  // pitch.js. side === 'away' mirrors (x→1−x, y→1−y) per the contract; any
  // other value (incl. 'home'/undefined) returns the home-attacking-up frame.
  function formationCoords(formationKey, side) {
    var slots = slotsFor(formationKey);
    var away = side === 'away';
    var out = [];
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i];
      out.push(away ? { x: 1 - s.x, y: 1 - s.y } : { x: s.x, y: s.y });
    }
    return out;
  }

  // pickBestXI(team, formationKey) → { lineupIds, subs }.
  // lineupIds is exactly autoPickXI's output; subs are the remaining squad ids
  // ordered best-first (by the same pickScore against their own natural role),
  // which season/transfer/ui can present as the bench.
  function pickBestXI(team, formationKey) {
    var key = resolveFormation(formationKey || (team && team.formation));
    var lineupIds = autoPickXI(team, key);

    var inXI = {};
    for (var i = 0; i < lineupIds.length; i++) inXI[lineupIds[i]] = true;

    var bench = squadPlayers(team).filter(function (p) { return !inXI[p.id]; });
    bench.sort(function (a, b) {
      var sa = pickScore(a, a.posDetail);
      var sb = pickScore(b, b.posDetail);
      if (sb !== sa) return sb - sa;
      return String(a.id).localeCompare(String(b.id));
    });
    var subs = bench.map(function (p) { return p.id; });

    return { lineupIds: lineupIds, subs: subs };
  }

  /* -------------------------------------------------------------------------
   * Public surface. The first four keys are byte-for-byte the contract.js
   * mount signature; the last two are the brief's named conveniences.
   * ----------------------------------------------------------------------- */
  return {
    autoPickXI: autoPickXI,
    validateLineup: validateLineup,
    positionsFor: positionsFor,
    roleFitness: roleFitness,
    // extras (brief-named, non-canonical):
    formationCoords: formationCoords,
    pickBestXI: pickBestXI
  };
})();
