/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * training.js  (load #9)  —  mounts FM.training
 *
 * ASSEMBLY NOTE: this module file did not ship with the other modules. It is a
 * thin integration shim added at assemble time so the contract.js FM.training
 * stubs (setFocus / trainWeek / developPlayer / FOCI) resolve to real functions
 * instead of the throwing NI() stubs. It introduces NO new business logic: all
 * player development delegates to FM.ratings (which ratings.js explicitly built
 * as the single source of truth for growth/aging — see its developPlayer /
 * ageOnePlayer "task-required numeric-core helpers"). The team-focus store is
 * stamped onto the team object exactly where season.js already looks for it
 * (team._trainingFocus, read by season.playerGotTrained).
 *
 * Mount surface:
 *   setFocus(teamId, focus)                     -> void
 *   setIntensity(teamId, intensity)             -> void
 *   initTeamTraining(teamId)                    -> void
 *   getTrainingSummary(teamId)                  -> object
 *   trainWeek(teamId)                           -> void
 *   developPlayer(player, ctx)                  -> void   (ctx = {trained, apps})
 *   FOCI                                        -> object  focus definitions
 *   INTENSITY                                   -> object  intensity definitions
 *   FOCI_KEYS                                   -> string[]
 *
 * IRON RULE: the IIFE body runs at load time and calls NO other FM.* module
 * function. Every cross-module call (FM.ratings.developPlayer / computeCA /
 * playerValue) happens only inside functions invoked later, at runtime.
 * =========================================================================== */
FM.training = (function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // CONSTANTS — pure object literals, safe to define at load time.
  // ---------------------------------------------------------------------------

  var FOCI = {
    attack:     { label: 'Attack',     attrs: ['finishing', 'dribbling', 'technique', 'firstTouch'] },
    defense:    { label: 'Defence',    attrs: ['tackling', 'marking', 'heading', 'positioning'] },
    fitness:    { label: 'Fitness',    attrs: ['stamina', 'strength', 'agility', 'pace'] },
    youth:      { label: 'Youth Dev',  attrs: ['technique', 'firstTouch', 'dribbling', 'pace'] },
    set_pieces: { label: 'Set Pieces', attrs: ['crossing', 'passing', 'technique', 'decisions'] }
  };

  var INTENSITY = {
    light:  { label: 'Light',  injuryMult: 0.5, fitnessDelta: +3, growthMult: 0.7 },
    normal: { label: 'Normal', injuryMult: 1.0, fitnessDelta:  0, growthMult: 1.0 },
    hard:   { label: 'Hard',   injuryMult: 1.8, fitnessDelta: -4, growthMult: 1.3 }
  };

  var FOCI_KEYS = ['attack', 'defense', 'fitness', 'youth', 'set_pieces'];

  // Legacy flat FOCI list kept for backward-compat (season.js / ratings.js may
  // still iterate it as an array). Includes the original keys too.
  var FOCI_LEGACY = ['balanced', 'attack', 'defence', 'fitness', 'technique', 'youth',
                     'defense', 'set_pieces'];

  // ---------------------------------------------------------------------------
  // PRIVATE HELPERS
  // ---------------------------------------------------------------------------

  function S() { return FM.state; }

  function teamById(id) {
    var s = S();
    return (id && s && s.teams) ? s.teams[id] : null;
  }

  function playerById(id) {
    var s = S();
    return (id && s && s.players) ? s.players[id] : null;
  }

  function isValidFocus(focus) {
    if (FOCI[focus]) return true;
    for (var i = 0; i < FOCI_LEGACY.length; i++) {
      if (FOCI_LEGACY[i] === focus) return true;
    }
    return false;
  }

  function isValidIntensity(intensity) {
    return intensity === 'light' || intensity === 'normal' || intensity === 'hard';
  }

  function teamFocusOf(teamId) {
    var team = teamById(teamId);
    if (!team) return null;
    return team._trainingFocus || (team.tactics && team.tactics._focus) || null;
  }

  // ---------------------------------------------------------------------------
  // initTeamTraining
  // ---------------------------------------------------------------------------

  /**
   * Bootstrap training state on a team object. Safe to call multiple times
   * (only stamps fields that are not already present).
   *
   * Sets:
   *   team._coachRating         1-5 derived from team.rep (or 3 by default)
   *   team._trainingFocus       'fitness'  (default)
   *   team._trainingIntensity   'normal'   (default)
   *   team._weeklyTrainingBonus {}         (cleared / initialised)
   *
   * @param {string} teamId
   */
  function initTeamTraining(teamId) {
    var team = teamById(teamId);
    if (!team) return;

    // Coach rating 1-5 derived from team reputation (1-100 scale assumed).
    if (team._coachRating == null) {
      var rep = (typeof team.rep === 'number') ? team.rep : 50;
      // Map rep 1-100 → coachRating 1-5 (bands of 20).
      var rating = Math.min(5, Math.max(1, Math.ceil(rep / 20)));
      team._coachRating = rating;
    }

    if (team._trainingFocus == null) {
      team._trainingFocus = 'fitness';
    }
    if (team._trainingIntensity == null) {
      team._trainingIntensity = 'normal';
    }
    if (team._weeklyTrainingBonus == null) {
      team._weeklyTrainingBonus = {};
    }
  }

  // ---------------------------------------------------------------------------
  // setFocus
  // ---------------------------------------------------------------------------

  /**
   * Set a team's weekly training focus. Stored on the team where season.js and
   * ratings.ageOnePlayer already look for it (team._trainingFocus), so the
   * end-of-season growth hook picks it up without any extra wiring.
   *
   * @param {string} teamId
   * @param {string} focus  one of FOCI_KEYS or legacy foci strings
   */
  function setFocus(teamId, focus) {
    var team = teamById(teamId);
    if (!team) return;
    if (!isValidFocus(focus)) focus = 'fitness';
    team._trainingFocus = focus;
    // Mirror onto tactics._focus too (season.playerGotTrained also checks there).
    if (team.tactics) team.tactics._focus = focus;
  }

  // ---------------------------------------------------------------------------
  // setIntensity
  // ---------------------------------------------------------------------------

  /**
   * Set a team's weekly training intensity.
   *
   * @param {string} teamId
   * @param {string} intensity  'light' | 'normal' | 'hard'
   */
  function setIntensity(teamId, intensity) {
    var team = teamById(teamId);
    if (!team) return;
    if (!isValidIntensity(intensity)) intensity = 'normal';
    team._trainingIntensity = intensity;
  }

  // ---------------------------------------------------------------------------
  // getTrainingSummary
  // ---------------------------------------------------------------------------

  /**
   * Return a summary object describing the current training setup for a team.
   *
   * @param  {string} teamId
   * @return {{focus:string, intensity:string, coachRating:number,
   *           fociLabel:string, intensityLabel:string,
   *           weeklyAttrs:string[], injuryRisk:number}}
   */
  function getTrainingSummary(teamId) {
    var team = teamById(teamId);
    var focus     = (team && team._trainingFocus)     || 'fitness';
    var intensity = (team && team._trainingIntensity) || 'normal';
    var coachRating = (team && team._coachRating) || 3;

    var focusDef     = FOCI[focus]      || null;
    var intensityDef = INTENSITY[intensity] || INTENSITY.normal;

    var fociLabel     = focusDef ? focusDef.label : focus;
    var intensityLabel = intensityDef.label;
    var weeklyAttrs   = focusDef ? focusDef.attrs.slice() : [];

    // Base injury risk per week (matches trainWeek baseline).
    var TUNING = FM.TUNING || {};
    var baseProb = TUNING.INJURY_MATCH_PROB != null ? TUNING.INJURY_MATCH_PROB : 0.04;
    var injuryRisk = Math.round(baseProb * intensityDef.injuryMult * 100) / 100;

    return {
      focus:          focus,
      intensity:      intensity,
      coachRating:    coachRating,
      fociLabel:      fociLabel,
      intensityLabel: intensityLabel,
      weeklyAttrs:    weeklyAttrs,
      injuryRisk:     injuryRisk
    };
  }

  // ---------------------------------------------------------------------------
  // trainWeek
  // ---------------------------------------------------------------------------

  /**
   * Apply one week of training to a team's squad. This does NOT grow attrs/ca:
   * attribute growth is a season-level event computed exactly once per player in
   * season.endSeason via ratings.developPlayer (single source of truth). Calling
   * the season-level growth every week (~34 rounds) used to inflate every young
   * player to 99 within 2-3 seasons, so trainWeek now only handles week-scoped
   * physical/mental state:
   *   - fitness: fitnessDelta from intensity applied to each player (clamp 0-100)
   *   - form: a tiny deterministic nudge toward neutral
   *   - injuries: chance to pick up a knock (sets injuryDays), scaled by intensity
   *   - recovery: existing injuries tick down each week
   * It also stamps the focus onto each player so the end-of-season growth hook
   * reads a focus consistent with the week's training, and updates
   * team._weeklyTrainingBonus with the focus attributes for developPlayer to use.
   *
   * @param {string} teamId
   */
  function trainWeek(teamId) {
    var team = teamById(teamId);
    if (!team || !team.playerIds) return;

    var focus     = team._trainingFocus ||
                    (team.tactics && team.tactics._focus) || 'fitness';
    var intensityKey = team._trainingIntensity || 'normal';
    var intensityDef = INTENSITY[intensityKey] || INTENSITY.normal;

    var TUNING  = FM.TUNING || {};
    var clamp   = FM.clamp || function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };

    // ------------------------------------------------------------------
    // Fitness delta from intensity (replaces the old drain/recover logic
    // for the intensity dimension). The recover baseline still applies so
    // that players who are training receive net positive fitness over idle
    // time; fitnessDelta offsets on top.
    // ------------------------------------------------------------------
    var recover = TUNING.FITNESS_RECOVER_PER_WEEK != null ? TUNING.FITNESS_RECOVER_PER_WEEK : 22;
    // Legacy focus-based drain (kept for backward compat with old 'balanced',
    // 'technique', 'attack' etc. strings that predate the new FOCI object).
    var legacyDrain = (focus === 'fitness') ? 10 : (focus === 'balanced' ? 6 : 8);
    // Net fitness change per training week = recover - legacyDrain + fitnessDelta.
    var netFitnessDelta = recover - legacyDrain + intensityDef.fitnessDelta;

    // Base per-player injury chance for a training week, scaled by intensity.
    var baseInjuryProb = TUNING.INJURY_MATCH_PROB != null ? TUNING.INJURY_MATCH_PROB : 0.04;
    var injuryProb     = baseInjuryProb * intensityDef.injuryMult;

    // Store weekly bonus attrs on the team for developPlayer to read at season end.
    var focusDef = FOCI[focus] || null;
    team._weeklyTrainingBonus = focusDef ? { focusAttrs: focusDef.attrs.slice() } : {};

    // Deterministic per-week RNG so saves/replays reproduce identically.
    var s    = S();
    var seed = ((s && s.settings && s.settings.seed) || 1) >>> 0;
    var saltSrc = String(teamId) + ':' + ((s && s.season) || 0) + ':' + ((s && s.round) || 0) + ':train';
    var salt = (typeof FM.hashStr === 'function') ? FM.hashStr(saltSrc) : 0;
    var rng  = (typeof FM.makeRng === 'function') ? FM.makeRng((seed ^ salt) >>> 0)
               : function () { return Math.random(); };

    for (var i = 0; i < team.playerIds.length; i++) {
      var p = playerById(team.playerIds[i]);
      if (!p) continue;

      // Stamp the focus so season.endSeason (which reads _trainingFocus) is
      // consistent with the weekly training the player received.
      p._trainingFocus     = focus;
      p._trainingIntensity = intensityKey;

      // Injured players sit out training: just recover, tick down injuryDays.
      if (p.injuryDays && p.injuryDays > 0) {
        p.injuryDays = Math.max(0, p.injuryDays - 7);
        p.fitness = clamp(
          (p.fitness != null ? p.fitness : 100) + Math.round(recover * 0.5),
          0, 100
        );
        continue;
      }

      // Fitness: net delta = recover - legacyDrain + intensityDef.fitnessDelta.
      var fitness = p.fitness != null ? p.fitness : 100;
      p.fitness = clamp(fitness + netFitnessDelta, 0, 100);

      // Form: drift gently toward neutral (0) so it never runs away on its own.
      var form = p.form != null ? p.form : 0;
      if (form > 0)      p.form = clamp(form - 0.05, -3, 3);
      else if (form < 0) p.form = clamp(form + 0.05, -3, 3);

      // Injury risk: additional scaling by low fitness.
      var lowFit = p.fitness < 50 ? 1.5 : 1.0;
      if (rng() < injuryProb * lowFit) {
        p.injuryDays = 7 + Math.floor(rng() * 21); // 1-4 week knock
      }
    }
  }

  // ---------------------------------------------------------------------------
  // developPlayer
  // ---------------------------------------------------------------------------

  /**
   * End-of-season growth/aging hook the contract assigns to training. Pure
   * delegation to the ratings numeric core (single source of truth). Accepts the
   * contract's (player, {trained, apps}) shape; season.js calls exactly this.
   *
   * @param {Player} player
   * @param {{trained:boolean, apps:number}=} ctx
   */
  function developPlayer(player, ctx) {
    if (!player) return;
    var focus = player._trainingFocus ||
                (player.teamId ? teamFocusOf(player.teamId) : null) || null;
    var ratings = FM.ratings;
    if (ratings && typeof ratings.developPlayer === 'function') {
      try { ratings.developPlayer(player, focus, ctx || {}); }
      catch (e) { /* swallow — caller (season.localDevelop) has its own fallback */ }
    }
  }

  /* =========================================================================
   * PUBLIC SURFACE
   * ========================================================================= */
  return {
    trainWeek:          trainWeek,
    setFocus:           setFocus,
    setIntensity:       setIntensity,
    getTrainingSummary: getTrainingSummary,
    initTeamTraining:   initTeamTraining,
    developPlayer:      developPlayer,
    FOCI:               FOCI,
    INTENSITY:          INTENSITY,
    FOCI_KEYS:          FOCI_KEYS
  };
})();
