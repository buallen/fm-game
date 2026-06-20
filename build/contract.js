/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * contract.js  —  THE SINGLE SOURCE OF TRUTH
 *
 * Load order (FIXED, non-negotiable):
 *   contract -> data -> ratings -> tactics -> match -> pitch -> season
 *            -> transfer -> training -> events -> save -> ui
 *
 * IRON RULE:
 *   A module's IIFE body (the part that runs at load time) MUST NOT call any
 *   other FM.* module function. Cross-module calls are only legal INSIDE
 *   functions that run later, at runtime. At load time other modules may not
 *   yet exist.
 *
 * This file is loaded FIRST. It defines:
 *   - window.FM namespace
 *   - ALL shared constants (ATTRS, POSITIONS, POS_WEIGHTS, FORMATIONS, COLORS,
 *     POINTS, TUNING, RNG seed helpers, enums)
 *   - data factories (makePlayer, makeTeam, makeLeague, makeState, ...)
 *   - FM.state container (empty)
 *   - mount placeholders for every module with JSDoc signatures
 *
 * Every field name / function signature / constant below is LOAD-BEARING.
 * Engineers must reference them verbatim.
 * =========================================================================== */

;(function () {
  'use strict';

  /** @namespace */
  var FM = (window.FM = window.FM || {});

  FM.VERSION = '1.0.0';
  FM.SAVE_KEY = 'fm_sega_save_v1';
  FM.DB_VERSION = 1; // bump when the World DB schema changes (db-*.js payloads)

  // i18n language codes — defined EARLY because §11 makeState reads
  // FM.DEFAULT_LANG, and §12 instantiates the blank FM.state at load time.
  // (Full i18n stub + DISCLAIMER live in §17/§18 below.)
  FM.LANGS = ['en', 'zh'];   // canonical language codes (order = menu order)
  FM.DEFAULT_LANG = 'en';    // settings.lang default; persisted per save

  /* =========================================================================
   * 1. ATTRIBUTES  (19 attributes, 1-99 scale)
   * Order is canonical. Use these exact string keys in Player.attrs.
   * ========================================================================= */
  FM.ATTRS = [
    'goalkeeping', // GK shot stopping / handling
    'tackling',    // winning the ball
    'marking',     // staying with an opponent
    'heading',     // aerial ability (both boxes)
    'passing',     // short/long pass accuracy
    'crossing',    // delivery from wide areas
    'finishing',   // converting chances
    'dribbling',   // beating a man with the ball
    'firstTouch',  // controlling the ball
    'technique',   // overall ball technique / set pieces
    'pace',        // sprint + acceleration combined
    'stamina',     // ability to sustain effort 90 min
    'strength',    // physical duels / hold-up play
    'agility',     // balance + nimbleness
    'vision',      // seeing + creating chances
    'positioning', // being in the right place (defensive + offensive)
    'composure',   // performing under pressure
    'decisions',   // choosing the right action
    'determination'// mentality / work rate driver
  ];
  // 'aggression' is intentionally folded into Team.tacticAggression (team-level),
  // NOT a per-player attr, to keep ATTRS at exactly 19 and avoid double counting.

  // Default attribute value used by factories when not specified.
  FM.ATTR_DEFAULT = 50;
  FM.ATTR_MIN = 1;
  FM.ATTR_MAX = 99;

  /* =========================================================================
   * 2. POSITIONS
   * posGroup: coarse bucket. posDetail: fine role.
   * ========================================================================= */
  FM.POS_GROUPS = ['GK', 'DF', 'MF', 'FW'];

  // Every fine position detail and the group it belongs to.
  FM.POS_DETAIL = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'WG', 'ST'];

  FM.POS_DETAIL_GROUP = {
    GK: 'GK',
    CB: 'DF', FB: 'DF',
    DM: 'MF', CM: 'MF', AM: 'MF', WG: 'MF',
    ST: 'FW'
  };

  // Human-readable labels for UI.
  FM.POS_LABEL = {
    GK: 'Goalkeeper', CB: 'Centre Back', FB: 'Full Back',
    DM: 'Def Mid', CM: 'Central Mid', AM: 'Att Mid',
    WG: 'Winger', ST: 'Striker'
  };

  /* =========================================================================
   * 3. POSITION WEIGHTS  (POS_WEIGHTS[posDetail] = { attr: weight, ... })
   * Used by ratings.computeCA. Weights need NOT sum to 1; computeCA normalizes
   * by the sum of weights for that position. Any attr not listed = weight 0.
   * Scale of weights is relative importance (0..10 typical).
   * ========================================================================= */
  FM.POS_WEIGHTS = {
    GK: {
      goalkeeping: 10, positioning: 6, composure: 4, decisions: 4,
      agility: 4, heading: 2, passing: 2, strength: 2, determination: 2
    },
    CB: {
      tackling: 8, marking: 9, heading: 8, strength: 7, positioning: 7,
      composure: 4, decisions: 4, pace: 4, passing: 3, determination: 3
    },
    FB: {
      tackling: 6, marking: 6, pace: 7, stamina: 7, crossing: 6,
      positioning: 5, passing: 4, dribbling: 4, decisions: 3, determination: 3
    },
    DM: {
      tackling: 8, marking: 6, positioning: 7, passing: 6, decisions: 6,
      composure: 5, strength: 5, vision: 4, stamina: 5, determination: 4
    },
    CM: {
      passing: 8, vision: 7, decisions: 6, technique: 6, firstTouch: 6,
      stamina: 6, composure: 5, positioning: 4, tackling: 4, determination: 4
    },
    AM: {
      passing: 7, vision: 8, technique: 7, dribbling: 7, firstTouch: 7,
      composure: 6, finishing: 5, decisions: 5, agility: 4, determination: 3
    },
    WG: {
      pace: 9, dribbling: 8, crossing: 7, technique: 6, agility: 6,
      firstTouch: 5, finishing: 4, stamina: 5, decisions: 3, determination: 3
    },
    ST: {
      finishing: 10, composure: 7, heading: 6, dribbling: 5, pace: 6,
      strength: 5, firstTouch: 6, technique: 5, positioning: 6, determination: 3
    }
  };

  /* =========================================================================
   * 4. FORMATIONS
   * Each formation: a name and an ordered list of 11 slots.
   * A slot = { pos: posDetail, x: 0..1, y: 0..1 } in HOME-attacking-up frame:
   *   x: 0 = left touchline, 1 = right touchline
   *   y: 0 = own goal line,  1 = opponent goal line
   * pitch.js mirrors y for the away team (y -> 1 - y, x -> 1 - x).
   * slot[0] is ALWAYS the GK.
   * ========================================================================= */
  FM.FORMATIONS = {
    '442': {
      name: '4-4-2',
      slots: [
        { pos: 'GK', x: 0.50, y: 0.05 },
        { pos: 'FB', x: 0.15, y: 0.25 }, { pos: 'CB', x: 0.38, y: 0.20 },
        { pos: 'CB', x: 0.62, y: 0.20 }, { pos: 'FB', x: 0.85, y: 0.25 },
        { pos: 'WG', x: 0.15, y: 0.55 }, { pos: 'CM', x: 0.38, y: 0.50 },
        { pos: 'CM', x: 0.62, y: 0.50 }, { pos: 'WG', x: 0.85, y: 0.55 },
        { pos: 'ST', x: 0.40, y: 0.82 }, { pos: 'ST', x: 0.60, y: 0.82 }
      ]
    },
    '433': {
      name: '4-3-3',
      slots: [
        { pos: 'GK', x: 0.50, y: 0.05 },
        { pos: 'FB', x: 0.15, y: 0.25 }, { pos: 'CB', x: 0.38, y: 0.20 },
        { pos: 'CB', x: 0.62, y: 0.20 }, { pos: 'FB', x: 0.85, y: 0.25 },
        { pos: 'DM', x: 0.50, y: 0.42 }, { pos: 'CM', x: 0.32, y: 0.55 },
        { pos: 'CM', x: 0.68, y: 0.55 }, { pos: 'WG', x: 0.15, y: 0.80 },
        { pos: 'ST', x: 0.50, y: 0.88 }, { pos: 'WG', x: 0.85, y: 0.80 }
      ]
    },
    '352': {
      name: '3-5-2',
      slots: [
        { pos: 'GK', x: 0.50, y: 0.05 },
        { pos: 'CB', x: 0.25, y: 0.20 }, { pos: 'CB', x: 0.50, y: 0.18 },
        { pos: 'CB', x: 0.75, y: 0.20 }, { pos: 'WG', x: 0.10, y: 0.50 },
        { pos: 'CM', x: 0.35, y: 0.48 }, { pos: 'DM', x: 0.50, y: 0.40 },
        { pos: 'CM', x: 0.65, y: 0.48 }, { pos: 'WG', x: 0.90, y: 0.50 },
        { pos: 'ST', x: 0.40, y: 0.85 }, { pos: 'ST', x: 0.60, y: 0.85 }
      ]
    },
    '451': {
      name: '4-5-1',
      slots: [
        { pos: 'GK', x: 0.50, y: 0.05 },
        { pos: 'FB', x: 0.15, y: 0.25 }, { pos: 'CB', x: 0.38, y: 0.20 },
        { pos: 'CB', x: 0.62, y: 0.20 }, { pos: 'FB', x: 0.85, y: 0.25 },
        { pos: 'WG', x: 0.12, y: 0.58 }, { pos: 'CM', x: 0.35, y: 0.50 },
        { pos: 'CM', x: 0.65, y: 0.50 }, { pos: 'WG', x: 0.88, y: 0.58 },
        { pos: 'AM', x: 0.50, y: 0.68 }, { pos: 'ST', x: 0.50, y: 0.88 }
      ]
    },
    '532': {
      name: '5-3-2',
      slots: [
        { pos: 'GK', x: 0.50, y: 0.05 },
        { pos: 'FB', x: 0.10, y: 0.30 }, { pos: 'CB', x: 0.30, y: 0.18 },
        { pos: 'CB', x: 0.50, y: 0.15 }, { pos: 'CB', x: 0.70, y: 0.18 },
        { pos: 'FB', x: 0.90, y: 0.30 }, { pos: 'CM', x: 0.30, y: 0.50 },
        { pos: 'DM', x: 0.50, y: 0.42 }, { pos: 'CM', x: 0.70, y: 0.50 },
        { pos: 'ST', x: 0.40, y: 0.82 }, { pos: 'ST', x: 0.60, y: 0.82 }
      ]
    }
  };

  // Canonical list of formation keys, for menus.
  FM.FORMATION_KEYS = ['442', '433', '352', '451', '532'];

  /* =========================================================================
   * 5. TACTICS ENUMS
   * tacticAggression is an integer 1..5 (1 = ultra defensive, 5 = gung-ho).
   * mentality / tempo / pressing live inside a Tactics object (see makeTactics).
   * ========================================================================= */
  FM.MENTALITY = ['defensive', 'cautious', 'balanced', 'attacking', 'allout'];
  FM.TEMPO = ['slow', 'normal', 'fast'];
  FM.PRESSING = ['low', 'medium', 'high'];
  FM.AGGRESSION_MIN = 1;
  FM.AGGRESSION_MAX = 5;

  // Numeric modifiers used by match.simulate & ratings.teamStrength.
  // teamStrength multiplies base strength by (1 + MENTALITY_ATTACK_MOD) etc.
  FM.MENTALITY_ATTACK_MOD = { defensive: -0.12, cautious: -0.06, balanced: 0.0, attacking: 0.08, allout: 0.16 };
  FM.MENTALITY_DEFENCE_MOD = { defensive: 0.12, cautious: 0.06, balanced: 0.0, attacking: -0.08, allout: -0.18 };
  FM.TEMPO_MOD = { slow: -0.03, normal: 0.0, fast: 0.05 };       // affects shot volume
  FM.PRESSING_MOD = { low: -0.04, medium: 0.0, high: 0.06 };     // affects possession + fatigue

  /* =========================================================================
   * 6. COLORS — Retro SEGA Mega Drive / Genesis palette (hex, load-bearing)
   * Used by BOTH CSS (mirrored as CSS vars in shell.html) and canvas (pitch.js).
   * Keep these EXACT; pitch.js reads FM.COLORS for dot-matrix rendering.
   * ========================================================================= */
  FM.COLORS = {
    // Core background / chrome
    bg0:        '#0a0e14', // deepest background (CRT black-green)
    bg1:        '#101820', // panel background
    bg2:        '#16202c', // raised panel
    ink:        '#d8f8e0', // primary foreground text (phosphor green-white)
    inkDim:     '#7fae8c', // secondary/dim text
    grid:       '#1d2b24', // faint grid lines / scanline tint

    // Pitch
    pitchDark:  '#0d3b1e', // dark grass stripe
    pitchLight: '#11521f', // light grass stripe (alt stripe — slightly brighter)
    pitchLine:  '#bdf5c8', // white-ish pitch markings
    ball:       '#f7f7d0', // ball (off-white)

    // Neon accents (high contrast 16-bit feel)
    accent:     '#39ff14', // primary neon green (highlights, active nav)
    accent2:    '#00e5ff', // cyan secondary (links, info)
    warn:       '#ffd60a', // amber (warnings, money)
    danger:     '#ff3864', // hot pink/red (injuries, errors, relegation)
    gold:       '#ffcf40', // trophies / champion
    purple:     '#b14aed', // rare / special events

    // Scoreboard
    boardBg:    '#1a0f00', // amber CRT scoreboard background
    boardLit:   '#ff7b00', // lit segment (amber)
    boardDim:   '#3a2200', // unlit segment

    // Default team kit fallbacks (used when team has no color1/color2)
    kitHome:    '#39ff14',
    kitAway:    '#ff3864'
  };

  /* =========================================================================
   * 7. POINTS / LEAGUE RULES
   * ========================================================================= */
  FM.POINTS = { win: 3, draw: 1, loss: 0 };

  // Table tie-break order (applied left to right): points -> GD -> GF -> wins -> name.
  FM.TABLE_TIEBREAK = ['points', 'gd', 'gf', 'won', 'name'];

  // League shape (used by data.js to generate the world).
  FM.LEAGUE_SIZE = 12;          // teams per league (each plays the other twice)
  FM.ROUNDS_PER_SEASON = (FM.LEAGUE_SIZE - 1) * 2; // 22 rounds, double round-robin
  FM.SQUAD_SIZE = 22;           // players generated per team
  FM.STARTING_XI = 11;
  FM.PROMOTION_SLOTS = 2;       // top N promoted (if a higher tier exists)
  FM.RELEGATION_SLOTS = 2;      // bottom N relegated (if a lower tier exists)

  /* =========================================================================
   * 8. TUNING — central numeric knobs. Engineers must read from here, never
   * hard-code magic numbers that overlap these.
   * ========================================================================= */
  FM.TUNING = {
    // --- Match engine ---
    BASE_SHOTS_PER_TEAM: 11,     // baseline shots before strength/tempo modifiers
    SHOT_STRENGTH_SCALE: 0.18,   // how much strength ratio swings shot count
    BASE_CONVERSION: 0.11,       // baseline P(shot -> goal) at neutral quality
    GK_SAVE_SCALE: 0.55,         // how strongly GK rating reduces conversion
    HOME_ADVANTAGE: 0.06,        // added to home attack ratio
    ON_TARGET_RATE: 0.42,        // fraction of shots on target (modulated by finishing)
    CORNER_RATE: 0.45,           // corners per (shot off target) approx
    FOUL_BASE: 11,               // base fouls per team, scaled by aggression
    INJURY_MATCH_PROB: 0.04,     // P(an injury event) per match per team
    MIN_GOALS_RANDOMNESS: 0.85,  // poisson jitter low bound multiplier
    MAX_GOALS_RANDOMNESS: 1.15,  // poisson jitter high bound multiplier

    // --- Ratings ---
    TEAM_TACTIC_WEIGHT: 0.25,    // share of teamStrength influenced by tactics
    FORM_RATING_SWING: 0.04,     // each form point shifts effective CA by 4%
    FITNESS_PENALTY_BELOW: 70,   // fitness under this starts reducing effective CA
    FITNESS_PENALTY_SCALE: 0.004,// CA penalty per fitness point below threshold

    // --- Growth / aging ---
    PEAK_AGE_LOW: 24,
    PEAK_AGE_HIGH: 29,
    YOUTH_GROWTH_MAX: 4,         // max CA points gained per season when young
    DECLINE_MAX: 3,              // max CA points lost per season when old (per yr over 30 scales)
    TRAIN_GROWTH_SCALE: 0.5,     // multiplier applied to growth from training focus
    APPS_GROWTH_BONUS: 1,        // extra growth if player got regular minutes

    // --- Value / wage ---
    VALUE_CA_EXP: 3.2,           // value grows ~ (ca/50)^EXP
    VALUE_BASE: 250000,          // base currency unit for value scaling
    VALUE_POTENTIAL_BONUS: 0.02, // per (pa-ca) point, % bump to value
    VALUE_AGE_PEAK: 25,          // age at which age multiplier = 1.0
    WAGE_FROM_VALUE: 0.0009,     // weekly wage ~= value * this

    // --- Match fitness / fatigue ---
    FITNESS_DROP_PER_MATCH: 18,  // fitness lost playing a full match
    FITNESS_RECOVER_PER_WEEK: 22,// fitness regained per idle week
    MORALE_WIN: 8, MORALE_DRAW: 0, MORALE_LOSS: -8, // morale delta after a result
    MORALE_DECAY: 0.5            // morale drifts toward 50 each week by this fraction*delta
  };

  /* =========================================================================
   * 9. NEWS / EVENT TYPES (meta-game news feed, distinct from MatchEvent)
   * ========================================================================= */
  FM.NEWS_TYPES = [
    'result', 'transfer_in', 'transfer_out', 'injury', 'milestone',
    'board', 'rumour', 'award', 'season_start', 'season_end', 'random'
  ];

  // MatchEvent.type enum (drives pitch.js animation). EXACT strings.
  FM.MATCH_EVENT_TYPES = [
    'kickoff', 'buildup', 'shot', 'goal', 'save', 'miss',
    'corner', 'foul', 'injury', 'halftime', 'fulltime'
  ];

  /* =========================================================================
   * 10. RNG — deterministic seeded PRNG so saves/replays are reproducible.
   * Mulberry32. Every module that needs randomness should call FM.rng(...)
   * from FM.state.settings.seed, NOT Math.random, when determinism matters
   * (match sim uses a per-match seed derived from state).
   * ========================================================================= */
  /**
   * Create a seeded PRNG.
   * @param {number} seed - 32-bit integer seed.
   * @returns {function(): number} fn returning float in [0,1).
   */
  FM.makeRng = function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /** Hash a string to a 32-bit int (for deriving per-match seeds). */
  FM.hashStr = function hashStr(str) {
    var h = 2166136261 >>> 0;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  /** Clamp helper used everywhere. */
  FM.clamp = function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };

  /** Integer id generator backed by FM.state._seq (monotonic). */
  FM.nextId = function nextId(prefix) {
    FM.state._seq = (FM.state._seq || 0) + 1;
    return (prefix || 'id') + '_' + FM.state._seq;
  };

  /* =========================================================================
   * 11. DATA FACTORIES
   * All factories return a fully-populated object with EVERY documented field
   * present (no undefined fields). Callers may override via the `over` object.
   * These live on FM.factory so data.js can extend/use them; data.js owns
   * world GENERATION, factories own SHAPE.
   * ========================================================================= */
  FM.factory = {};

  /**
   * @typedef {Object} Contract
   * @property {number} wage   - weekly wage (currency units)
   * @property {number} years  - years remaining on contract
   */

  /**
   * @typedef {Object} SeasonStats
   * @property {number} apps
   * @property {number} goals
   * @property {number} assists
   * @property {number} cleanSheets
   * @property {number} avgRating  - 0..10, average match rating this season
   * @property {number} _ratingSum - internal accumulator (avgRating = _ratingSum/apps)
   */

  /**
   * @typedef {Object} Player
   * @property {string} id
   * @property {string} name
   * @property {number} age
   * @property {('GK'|'DF'|'MF'|'FW')} posGroup
   * @property {('GK'|'CB'|'FB'|'DM'|'CM'|'AM'|'WG'|'ST')} posDetail
   * @property {Object.<string,number>} attrs  - keyed by FM.ATTRS, each 1..99
   * @property {number} ca     - current ability 1..99 (derived via ratings.computeCA)
   * @property {number} pa     - potential ability 1..99 (>= ca)
   * @property {number} form   - -3..+3
   * @property {number} fitness- 0..100
   * @property {number} morale - 0..100
   * @property {number} injuryDays - days until fit (0 = healthy)
   * @property {Contract} contract
   * @property {number} value  - transfer value (currency units)
   * @property {SeasonStats} seasonStats
   * @property {Array<Object>} history - per-season archived stat snapshots
   * @property {string|null} teamId - owning team id (null = free agent)
   */
  /**
   * Build a Player with sane defaults.
   * @param {Partial<Player>} over
   * @returns {Player}
   */
  FM.factory.makePlayer = function makePlayer(over) {
    over = over || {};
    var attrs = {};
    for (var i = 0; i < FM.ATTRS.length; i++) attrs[FM.ATTRS[i]] = FM.ATTR_DEFAULT;
    if (over.attrs) for (var k in over.attrs) if (k in attrs) attrs[k] = over.attrs[k];
    var posDetail = over.posDetail || 'CM';
    var p = {
      id: over.id || FM.nextId('p'),
      name: over.name || 'Unnamed',
      age: over.age != null ? over.age : 24,
      posDetail: posDetail,
      posGroup: over.posGroup || FM.POS_DETAIL_GROUP[posDetail] || 'MF',
      attrs: attrs,
      ca: over.ca != null ? over.ca : 50,
      pa: over.pa != null ? over.pa : 60,
      form: over.form != null ? over.form : 0,
      fitness: over.fitness != null ? over.fitness : 100,
      morale: over.morale != null ? over.morale : 60,
      injuryDays: over.injuryDays != null ? over.injuryDays : 0,
      contract: over.contract || { wage: 1000, years: 2 },
      value: over.value != null ? over.value : 0,
      seasonStats: over.seasonStats || FM.factory.makeSeasonStats(),
      history: over.history || [],
      teamId: over.teamId !== undefined ? over.teamId : null
    };
    if (p.pa < p.ca) p.pa = p.ca;
    return p;
  };

  /** @returns {SeasonStats} */
  FM.factory.makeSeasonStats = function makeSeasonStats() {
    return { apps: 0, goals: 0, assists: 0, cleanSheets: 0, avgRating: 0, _ratingSum: 0 };
  };

  /**
   * @typedef {Object} Finances
   * @property {number} balance        - cash on hand
   * @property {number} wageBudget     - weekly wage budget
   * @property {number} transferBudget - available transfer spend
   */

  /**
   * @typedef {Object} Team
   * @property {string} id
   * @property {string} name
   * @property {string} short  - 3-letter uppercase
   * @property {string} color1 - hex primary kit
   * @property {string} color2 - hex secondary kit
   * @property {Array<string>} playerIds
   * @property {string} formation  - one of FM.FORMATION_KEYS
   * @property {number} tacticAggression - 1..5
   * @property {Object} tactics    - see makeTactics
   * @property {Finances} finances
   * @property {number} reputation - 1..99
   * @property {number} stadiumCap
   * @property {boolean} isAI
   * @property {string} leagueId   - league the team currently belongs to
   */
  /**
   * @param {Partial<Team>} over
   * @returns {Team}
   */
  FM.factory.makeTeam = function makeTeam(over) {
    over = over || {};
    return {
      id: over.id || FM.nextId('t'),
      name: over.name || 'Unnamed FC',
      short: (over.short || 'UNF').toUpperCase().slice(0, 3),
      color1: over.color1 || FM.COLORS.kitHome,
      color2: over.color2 || FM.COLORS.kitAway,
      playerIds: over.playerIds || [],
      formation: over.formation || '442',
      tacticAggression: over.tacticAggression != null ? over.tacticAggression : 3,
      tactics: over.tactics || FM.factory.makeTactics(),
      finances: over.finances || { balance: 5000000, wageBudget: 200000, transferBudget: 2000000 },
      reputation: over.reputation != null ? over.reputation : 50,
      stadiumCap: over.stadiumCap != null ? over.stadiumCap : 20000,
      isAI: over.isAI !== undefined ? over.isAI : true,
      leagueId: over.leagueId || null
    };
  };

  /**
   * @typedef {Object} Tactics
   * @property {string} formation   - mirror of team.formation (the lineup uses this)
   * @property {string} mentality   - one of FM.MENTALITY
   * @property {string} tempo       - one of FM.TEMPO
   * @property {string} pressing    - one of FM.PRESSING
   * @property {number} aggression  - 1..5 (mirror of team.tacticAggression)
   * @property {Array<string>} lineup - 11 player ids (index 0 = GK). May be empty
   *                                    until selected; match.simulate auto-picks if empty.
   */
  /**
   * @param {Partial<Tactics>} over
   * @returns {Tactics}
   */
  FM.factory.makeTactics = function makeTactics(over) {
    over = over || {};
    return {
      formation: over.formation || '442',
      mentality: over.mentality || 'balanced',
      tempo: over.tempo || 'normal',
      pressing: over.pressing || 'medium',
      aggression: over.aggression != null ? over.aggression : 3,
      lineup: over.lineup || []
    };
  };

  /**
   * @typedef {Object} Fixture
   * @property {number} round
   * @property {string} homeId
   * @property {string} awayId
   * @property {boolean} played
   * @property {?MatchResult} result  - null until played
   */
  /** @returns {Fixture} */
  FM.factory.makeFixture = function makeFixture(over) {
    over = over || {};
    return {
      round: over.round != null ? over.round : 1,
      homeId: over.homeId,
      awayId: over.awayId,
      played: over.played || false,
      result: over.result || null
    };
  };

  /**
   * @typedef {Object} TableRow
   * @property {string} teamId
   * @property {number} played
   * @property {number} won
   * @property {number} drawn
   * @property {number} lost
   * @property {number} gf  - goals for
   * @property {number} ga  - goals against
   * @property {number} gd  - goal difference
   * @property {number} points
   */
  /** @returns {TableRow} */
  FM.factory.makeTableRow = function makeTableRow(teamId) {
    return { teamId: teamId, played: 0, won: 0, drawn: 0, lost: 0, gf: 0, ga: 0, gd: 0, points: 0 };
  };

  /**
   * @typedef {Object} League
   * @property {string} id
   * @property {string} name
   * @property {number} tier  - 1 = top flight
   * @property {Array<string>} teamIds
   * @property {Array<Fixture>} fixtures
   * @property {Array<TableRow>} table
   * @property {number} season
   */
  /**
   * @param {Partial<League>} over
   * @returns {League}
   */
  FM.factory.makeLeague = function makeLeague(over) {
    over = over || {};
    return {
      id: over.id || FM.nextId('lg'),
      name: over.name || 'Division',
      tier: over.tier != null ? over.tier : 1,
      teamIds: over.teamIds || [],
      fixtures: over.fixtures || [],
      table: over.table || [],
      season: over.season != null ? over.season : 1
    };
  };

  /**
   * @typedef {Object} NewsItem
   * @property {string} id
   * @property {number} season
   * @property {number} round
   * @property {string} type   - one of FM.NEWS_TYPES
   * @property {string} title
   * @property {string} body
   * @property {boolean} read
   * @property {?Object} meta   - optional structured payload (ids etc.)
   */
  /** @returns {NewsItem} */
  FM.factory.makeNews = function makeNews(over) {
    over = over || {};
    return {
      id: over.id || FM.nextId('n'),
      season: over.season != null ? over.season : (FM.state.season || 1),
      round: over.round != null ? over.round : (FM.state.round || 0),
      type: over.type || 'random',
      title: over.title || '',
      body: over.body || '',
      titleZh: over.titleZh || '',
      bodyZh: over.bodyZh || '',
      read: over.read || false,
      meta: over.meta || null
    };
  };

  /**
   * @typedef {Object} GameSettings
   * @property {number} seed       - master RNG seed
   * @property {boolean} sound      - sfx toggle (reserved)
   * @property {boolean} fastMatch  - skip animation if true
   * @property {string} difficulty  - 'easy'|'normal'|'hard'
   * @property {('en'|'zh')} lang   - UI language. Default 'en'. Persisted in saves.
   *                                  FM.i18n mirrors this; setLang writes both.
   * @property {?string} leagueId   - DB league id this world was built from
   *                                  (FM.DB.buildWorld writes it; null for legacy
   *                                  procedurally-generated worlds). Lets a save
   *                                  remember which real league it started in.
   */

  /**
   * @typedef {Object} GameState
   * @property {string} managerName
   * @property {?string} myTeamId
   * @property {number} season       - 1-based
   * @property {number} round        - current league round (1..ROUNDS_PER_SEASON), 0 = preseason
   * @property {number} date         - day index within season (0-based)
   * @property {Array<League>} leagues
   * @property {Object.<string,Player>} players - id -> Player
   * @property {Object.<string,Team>} teams     - id -> Team
   * @property {Array<string>} freeAgents        - player ids without a team
   * @property {Array<NewsItem>} news            - newest last
   * @property {Array<Object>} history           - per-season summaries (champions etc.)
   * @property {boolean} transferWindowOpen
   * @property {GameSettings} settings
   * @property {number} _seq         - id sequence counter (internal)
   */
  /**
   * @param {Partial<GameState>} over
   * @returns {GameState}
   */
  FM.factory.makeState = function makeState(over) {
    over = over || {};
    return {
      managerName: over.managerName || 'Gaffer',
      myTeamId: over.myTeamId || null,
      season: over.season != null ? over.season : 1,
      round: over.round != null ? over.round : 0,
      date: over.date != null ? over.date : 0,
      leagues: over.leagues || [],
      players: over.players || {},
      teams: over.teams || {},
      freeAgents: over.freeAgents || [],
      news: over.news || [],
      history: over.history || [],
      transferWindowOpen: over.transferWindowOpen != null ? over.transferWindowOpen : true,
      settings: over.settings || {
        seed: 12345, sound: true, fastMatch: false, difficulty: 'normal',
        lang: FM.DEFAULT_LANG, leagueId: null
      },
      _seq: over._seq || 0
    };
  };

  /* =========================================================================
   * 12. FM.state — the LIVE singleton. Starts as a blank state.
   * data.js / save.js replace its CONTENTS but NEVER reassign FM.state
   * (other modules hold the reference). Use FM.setState to swap contents.
   * ========================================================================= */
  FM.state = FM.factory.makeState();

  /**
   * Replace the live state contents in-place (preserves the reference).
   * @param {GameState} next
   */
  FM.setState = function setState(next) {
    var s = FM.state;
    for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) delete s[k];
    for (var j in next) if (Object.prototype.hasOwnProperty.call(next, j)) s[j] = next[j];
    return s;
  };

  /* =========================================================================
   * 13. EVENT BUS — tiny pub/sub for UI <-> game decoupling.
   * Modules emit; ui.js subscribes. No module subscribes at load time except ui.
   * ========================================================================= */
  FM.bus = (function () {
    var map = {};
    return {
      on: function (evt, fn) { (map[evt] = map[evt] || []).push(fn); return fn; },
      off: function (evt, fn) { if (map[evt]) map[evt] = map[evt].filter(function (f) { return f !== fn; }); },
      emit: function (evt, payload) { (map[evt] || []).forEach(function (f) { try { f(payload); } catch (e) { /* swallow */ } }); }
    };
  })();
  // Canonical bus event names (emit/subscribe with these EXACT strings):
  FM.EVENTS = {
    STATE_CHANGED: 'state:changed',
    NEWS_ADDED: 'news:added',
    MATCH_START: 'match:start',
    MATCH_TICK: 'match:tick',       // payload: a MatchEvent
    MATCH_END: 'match:end',         // payload: MatchResult
    ROUND_ADVANCED: 'round:advanced',
    SEASON_ENDED: 'season:ended',
    TRANSFER_DONE: 'transfer:done',
    SCREEN_CHANGE: 'screen:change'  // payload: screen name string
  };

  /* =========================================================================
   * 14. MODULE MOUNT POINTS
   * Each module replaces its placeholder object below with a real
   * IIFE-returned object. The stubs document the EXACT public surface.
   * Stub methods throw so missing implementations fail loudly during assembly.
   * Engineers: keep these signatures byte-for-byte.
   * ========================================================================= */
  function NI(name) { return function () { throw new Error('[FM] not implemented: ' + name); }; }

  /* ---- data.js : world generation -------------------------------------- */
  FM.data = {
    /** Build a brand-new world into FM.state. @param {Object} opts {managerName, myTeamId?, seed?} @returns {GameState} */
    newGame: NI('data.newGame'),
    /** Generate one league with teams+squads. @param {Object} cfg {name,tier} @returns {League} */
    generateLeague: NI('data.generateLeague'),
    /** Generate a single team with a full squad of players. @param {Object} cfg @returns {Team} */
    generateTeam: NI('data.generateTeam'),
    /** Generate one player for a position. @param {string} posDetail @param {Object} cfg {ageBias?, repBias?} @returns {Player} */
    generatePlayer: NI('data.generatePlayer'),
    /** Random realistic name. @param {function():number} rng @returns {string} */
    randomName: NI('data.randomName'),
    /** Build double round-robin fixtures for a team list. @param {Array<string>} teamIds @param {function():number} rng @returns {Array<Fixture>} */
    makeFixtures: NI('data.makeFixtures')
  };

  /* ---- ratings.js : numbers & strength --------------------------------- */
  FM.ratings = {
    /** Weighted CA from attrs by position. @param {Player} player @returns {number} 1..99 */
    computeCA: NI('ratings.computeCA'),
    /** Effective CA after form+fitness+morale modifiers. @param {Player} p @returns {number} */
    effectiveCA: NI('ratings.effectiveCA'),
    /** Team strength for a given lineup & tactics. @param {Team} team @param {Array<Player>} lineup @param {Tactics} tactics @returns {{attack:number,defence:number,overall:number}} */
    teamStrength: NI('ratings.teamStrength'),
    /** Suggested transfer value. @param {Player} p @returns {number} */
    playerValue: NI('ratings.playerValue'),
    /** Suggested weekly wage. @param {Player} p @returns {number} */
    suggestedWage: NI('ratings.suggestedWage'),
    /** Overall 1-99 squad rating for a team (best XI). @param {Team} team @returns {number} */
    squadRating: NI('ratings.squadRating')
  };

  /* ---- tactics.js : lineup selection & roles --------------------------- */
  FM.tactics = {
    /** Auto-pick best 11 for a formation. @param {Team} team @param {string} formationKey @returns {Array<string>} 11 player ids (index0=GK) */
    autoPickXI: NI('tactics.autoPickXI'),
    /** Validate a manual lineup against a formation. @param {Team} team @param {Array<string>} lineup @returns {{ok:boolean, reason?:string}} */
    validateLineup: NI('tactics.validateLineup'),
    /** Map lineup ids to formation slots with x,y. @param {Array<string>} lineup @param {string} formationKey @returns {Array<{playerId:string,pos:string,x:number,y:number}>} */
    positionsFor: NI('tactics.positionsFor'),
    /** How well a player fits a slot pos. @param {Player} p @param {string} slotPos @returns {number} 0..1 */
    roleFitness: NI('tactics.roleFitness')
  };

  /* ---- match.js : LOGIC layer ------------------------------------------ */
  FM.match = {
    /**
     * Simulate a match (logic only — produces data, not pixels).
     * @param {Team} homeTeam
     * @param {Team} awayTeam
     * @param {Tactics} homeTactics
     * @param {Tactics} awayTactics
     * @returns {{result: MatchResult, events: Array<MatchEvent>}}
     */
    simulate: NI('match.simulate'),
    /** Quick result with no event stream (for AI-vs-AI bulk sim). @returns {MatchResult} */
    quickSim: NI('match.quickSim')
  };

  /* ---- pitch.js : PRESENTATION layer (canvas dot-matrix) --------------- */
  FM.pitch = {
    /** Bind to a canvas element. @param {HTMLCanvasElement} canvas @returns {void} */
    init: NI('pitch.init'),
    /**
     * Play an event stream as animation.
     * @param {{result:MatchResult, events:Array<MatchEvent>}} sim
     * @param {Team} home @param {Team} away
     * @param {Object} opts {speed?:number, fast?:boolean, onEnd?:function(MatchResult)}
     * @returns {void}
     */
    play: NI('pitch.play'),
    /** Render a single static frame (used when fastMatch). @param {MatchResult} result @returns {void} */
    renderResult: NI('pitch.renderResult'),
    /** Stop/teardown current animation. @returns {void} */
    stop: NI('pitch.stop')
  };

  /* ---- season.js : schedule, advancing time, tables -------------------- */
  FM.season = {
    /** Current league of my team. @returns {League} */
    myLeague: NI('season.myLeague'),
    /** Fixtures for a given round. @param {League} lg @param {number} round @returns {Array<Fixture>} */
    fixturesForRound: NI('season.fixturesForRound'),
    /** Play every fixture in the current round (AI matches via quickSim; my match expects an injected result). @param {?MatchResult} myResult @returns {void} */
    playRound: NI('season.playRound'),
    /** Apply one MatchResult to the league table + player stats. @param {League} lg @param {MatchResult} r @returns {void} */
    applyResult: NI('season.applyResult'),
    /** Recompute & sort a league table from scratch. @param {League} lg @returns {Array<TableRow>} */
    recomputeTable: NI('season.recomputeTable'),
    /** Advance the clock one week (recover fitness, decay morale, heal injuries). @returns {void} */
    advanceWeek: NI('season.advanceWeek'),
    /** Wrap up a season: crown champions, promote/relegate, age+grow, reset stats, open new season. @returns {Object} summary */
    endSeason: NI('season.endSeason')
  };

  /* ---- transfer.js : market ------------------------------------------- */
  FM.transfer = {
    /** List buyable players (free agents + AI-listed). @param {Object} filter @returns {Array<Player>} */
    market: NI('transfer.market'),
    /** Estimate the asking price for a player. @param {Player} p @returns {number} */
    askingPrice: NI('transfer.askingPrice'),
    /** Attempt to buy. @param {string} buyerTeamId @param {string} playerId @param {number} offer @returns {{ok:boolean, reason?:string, fee?:number}} */
    buy: NI('transfer.buy'),
    /** Attempt to sell. @param {string} sellerTeamId @param {string} playerId @returns {{ok:boolean, reason?:string, fee?:number}} */
    sell: NI('transfer.sell'),
    /** AI clubs do their own transfer business. @returns {Array<NewsItem>} */
    runAITransfers: NI('transfer.runAITransfers'),
    /** Open/close the transfer window. @param {boolean} open @returns {void} */
    setWindow: NI('transfer.setWindow')
  };

  /* ---- training.js : weekly development -------------------------------- */
  FM.training = {
    /** Set a team's training focus. @param {string} teamId @param {string} focus  (one of FM.training.FOCI) @returns {void} */
    setFocus: NI('training.setFocus'),
    /** Apply one week of training to a team's squad. @param {string} teamId @returns {void} */
    trainWeek: NI('training.trainWeek'),
    /** Apply end-of-season growth/aging to a single player. @param {Player} p @param {Object} ctx {trained:boolean, apps:number} @returns {void} */
    developPlayer: NI('training.developPlayer'),
    /** Valid training foci. */
    FOCI: ['balanced', 'attack', 'defence', 'fitness', 'technique', 'youth']
  };

  /* ---- events.js : random news & happenings ---------------------------- */
  FM.events = {
    /** Maybe fire random events for the current week. @returns {Array<NewsItem>} */
    weeklyRoll: NI('events.weeklyRoll'),
    /** Push a news item to FM.state.news and emit NEWS_ADDED. @param {Object} newsOver @returns {NewsItem} */
    pushNews: NI('events.pushNews'),
    /** Build a result news item from a MatchResult. @param {MatchResult} r @returns {NewsItem} */
    resultNews: NI('events.resultNews'),
    /** Mark all/one news read. @param {?string} id @returns {void} */
    markRead: NI('events.markRead')
  };

  /* ---- save.js : persistence ------------------------------------------ */
  FM.save = {
    /** Serialize FM.state to a JSON string. @returns {string} */
    serialize: NI('save.serialize'),
    /** Parse a JSON string into a GameState (validated/migrated). @param {string} json @returns {GameState} */
    deserialize: NI('save.deserialize'),
    /** Write current state to localStorage. @returns {boolean} */
    save: NI('save.save'),
    /** Load from localStorage into FM.state. @returns {boolean} found */
    load: NI('save.load'),
    /** Does a save exist? @returns {boolean} */
    hasSave: NI('save.hasSave'),
    /** Delete the save. @returns {void} */
    clear: NI('save.clear'),
    /** Export as downloadable string (base64 / raw). @returns {string} */
    exportData: NI('save.exportData'),
    /** Import from a string produced by exportData. @param {string} data @returns {boolean} */
    importData: NI('save.importData')
  };

  /* ---- ui.js : screens, navigation, rendering -------------------------- */
  FM.ui = {
    /** Boot the whole UI; called once on DOMContentLoaded. @returns {void} */
    init: NI('ui.init'),
    /** Switch to a screen by name (see FM.ui.SCREENS). @param {string} name @param {Object=} params @returns {void} */
    show: NI('ui.show'),
    /** Re-render the active screen. @returns {void} */
    refresh: NI('ui.refresh'),
    /** Toast/notification. @param {string} msg @param {string=} kind ('info'|'warn'|'danger') @returns {void} */
    toast: NI('ui.toast'),
    /** Render the top scoreboard widget. @param {Object} data @returns {void} */
    renderScoreboard: NI('ui.renderScoreboard'),
    /** Canonical screen names. */
    SCREENS: ['title', 'newGame', 'hub', 'squad', 'player', 'tactics',
      'fixtures', 'table', 'match', 'transfer', 'training', 'news',
      'finances', 'history', 'settings']
  };

  /* =========================================================================
   * 15. MATCH DATA STRUCTURE TEMPLATES (for reference & validation)
   * match.js MUST emit objects shaped exactly like these.
   * ========================================================================= */
  /**
   * @typedef {Object} MatchStats
   * @property {{shots:number,onTarget:number,possession:number,corners:number,fouls:number}} home
   * @property {{shots:number,onTarget:number,possession:number,corners:number,fouls:number}} away
   *   possession is a percentage 0..100; home.possession + away.possession === 100
   */
  /**
   * @typedef {Object} Scorer
   * @property {string} playerId
   * @property {('home'|'away')} team
   * @property {number} minute
   * @property {?string} assistId
   */
  /**
   * @typedef {Object} MatchResult
   * @property {string} homeId
   * @property {string} awayId
   * @property {number} homeGoals
   * @property {number} awayGoals
   * @property {MatchStats} stats
   * @property {Array<Scorer>} scorers
   * @property {Object.<string,number>} playerRatings - playerId -> 0..10
   * @property {?string} mom - man of the match playerId
   */
  /**
   * @typedef {Object} MatchEvent
   * @property {number} minute   - 0..90 (+ injury time)
   * @property {('kickoff'|'buildup'|'shot'|'goal'|'save'|'miss'|'corner'|'foul'|'injury'|'halftime'|'fulltime')} type
   * @property {('home'|'away')} team
   * @property {?string} playerId
   * @property {number} x - 0..1 pitch coord (home-attacking-up frame)
   * @property {number} y - 0..1 pitch coord
   * @property {string} detail - short human caption
   */

  /** Factory helpers so match.js doesn't reinvent shapes. */
  FM.factory.makeMatchStatsSide = function () {
    return { shots: 0, onTarget: 0, possession: 50, corners: 0, fouls: 0 };
  };
  FM.factory.makeMatchResult = function (homeId, awayId) {
    return {
      homeId: homeId, awayId: awayId, homeGoals: 0, awayGoals: 0,
      stats: { home: FM.factory.makeMatchStatsSide(), away: FM.factory.makeMatchStatsSide() },
      scorers: [], playerRatings: {}, mom: null
    };
  };
  FM.factory.makeMatchEvent = function (over) {
    over = over || {};
    return {
      minute: over.minute != null ? over.minute : 0,
      type: over.type || 'kickoff',
      team: over.team || 'home',
      playerId: over.playerId != null ? over.playerId : null,
      x: over.x != null ? over.x : 0.5,
      y: over.y != null ? over.y : 0.5,
      detail: over.detail || ''
    };
  };

  /* =========================================================================
   * 16. DATA-DRIVEN WORLD DB  —  FM.DB
   *
   * The world is no longer purely procedurally generated. Real (public-fact)
   * league/club/player labels live in inlined data modules (db-*.js, loaded
   * right after this contract and BEFORE data.js). Each db-*.js calls
   * FM.DB.register(payload) at LOAD time (legal: register only pushes into an
   * array on the already-defined FM.DB container; it calls NO other module).
   *
   * data.js (the world generator) consumes FM.DB at RUNTIME via FM.DB.buildWorld
   * to materialise the existing League/Team/Player structures. The DB stores
   * ONLY thin labels; all numeric attributes are produced by
   * FM.data.generatePlayer shaping (original, non-official estimates).
   *
   * ── IRON RULE for db-*.js authors ──
   *   At load time you may ONLY call FM.DB.register(payload). You may reference
   *   FM constants (FM.POS_DETAIL etc.) but MUST NOT call FM.data/FM.ratings/etc.
   *
   * ── IP & ACCURACY ──
   *   Real names are public-fact labels (real:true). ALL numeric values are
   *   original, approximate, non-official estimates derived from ratingHint via
   *   FM.data.generatePlayer. Never copy any official/third-party rating database.
   *   Uncertain entries: prefer real:false. Algorithmic filler: always real:false.
   *
   * ── SCHEMA (every field LOAD-BEARING; db-*.js authors reference verbatim) ──
   *
   *   @typedef {Object} DBPlayer
   *   @property {string} name        - "First Last" public-fact label
   *   @property {('GK'|'CB'|'FB'|'DM'|'CM'|'AM'|'WG'|'ST')} pos - FM.POS_DETAIL
   *   @property {number} age         - integer, 15..45 (clamped on build)
   *   @property {string} nat         - 3-letter UPPER nationality code (e.g. ENG,
   *                                    ESP, BRA, FRA, GER, ITA, NED, POR, ARG)
   *   @property {number} ratingHint  - TARGET current ability 1..99. data.js
   *                                    shapes the 19 attrs to land near this.
   *                                    Bands (guidance only): elite 85-92,
   *                                    starter 75-84, role 65-74, youth 55-70.
   *   @property {boolean} real       - true = real public-fact name; false =
   *                                    algorithmic/uncertain (NOT a real person)
   *   @property {boolean} youth      - true = academy/U19 depth player (age<19)
   *
   *   @typedef {Object} DBClub
   *   @property {string} name        - club name (public-fact label)
   *   @property {string} short       - 3-letter UPPER short code (e.g. MUN, RMA)
   *   @property {string} city        - home city (cosmetic; "" allowed)
   *   @property {string} color1      - primary kit hex (#rrggbb)
   *   @property {string} color2      - secondary kit hex (#rrggbb)
   *   @property {number} rep         - reputation 1..99 by real-world standing.
   *                                    Drives finances/stadium and AI strength;
   *                                    also the repBias for filler players.
   *   @property {Array<DBPlayer>} squad - real first-teamers + some youth. May be
   *                                    SHORTER than FM.SQUAD_SIZE; buildWorld pads
   *                                    with algorithmic (real:false) fillers.
   *
   *   @typedef {Object} DBLeaguePayload   (what db-*.js passes to register)
   *   @property {string} id          - stable league id, e.g. 'epl','laliga'
   *   @property {string} name        - league name (public-fact label)
   *   @property {string} country     - 3-letter country code (ENG, ESP, ITA…)
   *   @property {number} tier        - 1 = top flight
   *   @property {Array<DBClub>} clubs
   *
   *   @typedef {Object} DBNation     (db-nations.js registers these via addNation)
   *   @property {string} name        - nation name (public-fact label)
   *   @property {string} code        - 3-letter UPPER code (matches DBPlayer.nat)
   *   @property {Array<DBPlayer>} squad - notable players of that nationality.
   *                                    Reserved for a future international mode;
   *                                    buildWorld does NOT require nations.
   * ========================================================================= */
  FM.DB = (function () {
    var _leagues = [];   // Array<DBLeaguePayload>, in registration order
    var _nations = [];   // Array<DBNation>

    /**
     * Register one league payload. Called by db-<league>.js at LOAD time.
     * Pure container mutation — must not trigger world generation.
     * Last registration with a given id wins is NOT assumed; duplicates are
     * de-duped by id (first wins) so re-including a module is harmless.
     * @param {DBLeaguePayload} payload
     * @returns {DBLeaguePayload} the stored payload
     */
    function register(payload) {
      if (!payload || typeof payload !== 'object') {
        throw new Error('[FM.DB] register: payload must be an object');
      }
      if (!payload.id) throw new Error('[FM.DB] register: payload.id is required');
      for (var i = 0; i < _leagues.length; i++) {
        if (_leagues[i].id === payload.id) return _leagues[i]; // de-dupe by id
      }
      _leagues.push(payload);
      return payload;
    }

    /**
     * Register one nation payload (international squads). Called by db-nations.js.
     * @param {DBNation} nation
     * @returns {DBNation}
     */
    function addNation(nation) {
      if (!nation || !nation.code) throw new Error('[FM.DB] addNation: nation.code required');
      for (var i = 0; i < _nations.length; i++) {
        if (_nations[i].code === nation.code) return _nations[i];
      }
      _nations.push(nation);
      return nation;
    }

    /** @returns {Array<DBLeaguePayload>} live array of registered leagues. */
    function leagues() { return _leagues; }
    /** @returns {Array<DBNation>} live array of registered nations. */
    function nations() { return _nations; }
    /** @param {string} id @returns {?DBLeaguePayload} */
    function getLeague(id) {
      for (var i = 0; i < _leagues.length; i++) if (_leagues[i].id === id) return _leagues[i];
      return null;
    }
    /** Render-ready league menu for new-game: [{id,name,country,tier,clubCount}]. */
    function listLeagues() {
      return _leagues.map(function (lg) {
        return {
          id: lg.id, name: lg.name, country: lg.country, tier: lg.tier,
          clubCount: Array.isArray(lg.clubs) ? lg.clubs.length : 0
        };
      });
    }

    /**
     * Build the live game world from the registered DB into FM.state.
     *
     * CONTRACT (implemented by data.js, which OWNS world generation; the stub
     * here THROWS until data.js overrides FM.DB.buildWorld — exactly like the
     * module stubs below):
     *
     *   @param {Object} opts
     *   @param {string}  opts.leagueId  - which registered league the human plays
     *                                     in (REQUIRED; must exist in FM.DB).
     *   @param {?string} opts.myTeamId  - club id to manage. If absent, data.js
     *                                     picks a mid-table side (same policy as
     *                                     the legacy newGame).
     *   @param {?number} opts.seed      - master RNG seed for reproducibility.
     *                                     If absent, data.js derives one.
     *   @param {?string} opts.managerName
     *   @param {?Array<string>} opts.alsoLeagues - extra league ids to include as
     *                                     AI divisions (promotion/relegation /
     *                                     transfer pool). data.js may default this.
     *
     * REQUIRED BEHAVIOUR (data.js must honour):
     *   1. Reset FM.state via FM.setState(makeState({...})) with the chosen seed
     *      and settings.leagueId = opts.leagueId, settings.lang preserved.
     *   2. For each selected DBLeaguePayload, create a League (FM.factory.makeLeague)
     *      whose teams come from its DBClubs:
     *        - Team via makeTeam: name/short/city→(cosmetic)/color1/color2,
     *          reputation = club.rep; finances/stadium scale from rep as today.
     *        - Squad: for each DBPlayer build a Player with
     *            FM.data.generatePlayer(dbp.pos, { rng, caHint: dbp.ratingHint,
     *              age: dbp.age, name: dbp.name, nat: dbp.nat, real: dbp.real,
     *              youth: dbp.youth, repBias: club.rep })
     *          (see the EXTENDED generatePlayer cfg below). attrs are shaped to
     *          land near ratingHint; ca then set authoritatively by ratings.computeCA.
     *        - If squad.length < FM.SQUAD_SIZE, pad with algorithmic fillers:
     *            FM.data.generatePlayer(neededPos, { rng, repBias: club.rep })
     *          (real:false). Fillers fill missing positions first (squadPositions).
     *   3. Build double round-robin fixtures (FM.data.makeFixtures) + zeroed table.
     *   4. Assign opts.myTeamId (or mid-table default); set that team's isAI=false.
     *   5. Leave transferWindowOpen=true; return FM.state.
     *
     *   Determinism: same {leagueId,myTeamId,seed,DB} ⇒ identical world.
     *
     *   NOTE on generatePlayer: data.js EXTENDS its cfg with these OPTIONAL keys
     *   (all backward-compatible — legacy procedural newGame passes none of them):
     *     caHint {number} - use as the target CA directly (skip rep-based roll)
     *     age    {number} - force this exact age (skip generateAge)
     *     name   {string} - use this name verbatim (skip randomName)
     *     nat    {string} - 3-letter nationality, stored on player.nat
     *     real   {boolean}- stored on player.real (false for fillers)
     *     youth  {boolean}- stored on player.youth
     *   The Player object gains three NEW, optional, additive fields:
     *     player.nat:string|null, player.real:boolean, player.youth:boolean
     *   (makePlayer in §11 already tolerates unknown over-keys for attrs; data.js
     *   sets these three on the returned object. save.js must round-trip them.)
     */
    function buildWorld(opts) {
      throw new Error('[FM.DB] buildWorld not implemented — data.js must override it (load order: data.js after db-*.js)');
    }

    /**
     * Export the CURRENT registered DB (all leagues + nations) as a JSON string.
     * Lets the user back up / share / hand-edit the world catalogue. This is the
     * DB CATALOGUE, NOT a save game (use FM.save.exportData for saves).
     * @returns {string}
     */
    function exportJSON() {
      return JSON.stringify({
        _fmdb: true,
        dbVersion: FM.DB_VERSION,
        exportedAt: Date.now(),
        leagues: _leagues,
        nations: _nations
      });
    }

    /**
     * Import a DB catalogue JSON produced by exportJSON (or a hand-authored blob
     * of the same shape). MERGES into the registry (de-dupe by id/code; existing
     * entries win to protect the inlined defaults unless opts.replace===true).
     * @param {string|Object} str
     * @param {?Object} opts {replace?:boolean}
     * @returns {{ok:boolean, leagues:number, nations:number, reason?:string}}
     */
    function importJSON(str, opts) {
      opts = opts || {};
      var parsed;
      try {
        parsed = (typeof str === 'string') ? JSON.parse(str) : str;
      } catch (e) {
        return { ok: false, leagues: 0, nations: 0, reason: 'malformed JSON: ' + (e && e.message) };
      }
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, leagues: 0, nations: 0, reason: 'unrecognised DB shape' };
      }
      var added = { leagues: 0, nations: 0 };
      var inLeagues = Array.isArray(parsed.leagues) ? parsed.leagues : [];
      var inNations = Array.isArray(parsed.nations) ? parsed.nations : [];
      var i;
      for (i = 0; i < inLeagues.length; i++) {
        var lp = inLeagues[i];
        if (!lp || !lp.id) continue;
        var existing = getLeague(lp.id);
        if (existing && opts.replace) {
          // replace in place
          for (var j = 0; j < _leagues.length; j++) {
            if (_leagues[j].id === lp.id) { _leagues[j] = lp; added.leagues++; break; }
          }
        } else if (!existing) {
          _leagues.push(lp); added.leagues++;
        }
      }
      for (i = 0; i < inNations.length; i++) {
        var na = inNations[i];
        if (!na || !na.code) continue;
        var have = false;
        for (var k = 0; k < _nations.length; k++) if (_nations[k].code === na.code) { have = true; break; }
        if (!have) { _nations.push(na); added.nations++; }
      }
      return { ok: true, leagues: added.leagues, nations: added.nations };
    }

    return {
      // live arrays (read-only intent; do not reassign)
      leagues: leagues,
      nations: nations,
      // registration (db-*.js load-time)
      register: register,
      addNation: addNation,
      // lookups / menus (runtime)
      getLeague: getLeague,
      listLeagues: listLeagues,
      // world build (data.js overrides buildWorld at load time)
      buildWorld: buildWorld,
      // catalogue import/export (ui/save)
      exportJSON: exportJSON,
      importJSON: importJSON
    };
  })();

  /* =========================================================================
   * 17. i18n  —  FM.i18n  (UI STATIC TEXT ONLY)
   *
   * Translates UI chrome (nav, buttons, screen titles, labels, system messages,
   * disclaimers). It MUST NOT translate dynamic content — player names, club
   * names, news bodies, nationalities — those stay in their source language.
   *
   * The dictionary itself (FM.i18n.dict.en / .zh) is OWNED BY ui.js (the only
   * module that knows every string key it renders). i18n.js (loaded right after
   * contract, before db-*) provides the ENGINE (t/setLang/toggle) and a SMALL
   * seed dict (LANGS, disclaimer keys pre-loaded from FM.DISCLAIMER). ui.js
   * MERGES its full key set in at load time via FM.i18n.extend(en, zh).
   *
   * KEY NAMING (dot namespaces — ui.js authors MUST follow):
   *   nav.*        top navigation items     e.g. nav.squad, nav.tactics
   *   btn.*        buttons / actions        e.g. btn.continue, btn.newGame
   *   screen.*     screen titles/headers    e.g. screen.transfer
   *   label.*      inline field labels      e.g. label.age, label.position, label.rep
   *   msg.*        toasts / system messages e.g. msg.saved, msg.transferDone
   *   disclaimer.* legal / data notices     e.g. disclaimer.data (PRE-SEEDED here)
   *
   * t(key, vars?) :
   *   - returns dict[lang][key]; falls back to dict.en[key]; falls back to the
   *     raw key string (so a missing key is visible but never crashes the UI).
   *   - vars: optional {name:value} for "{name}" placeholders inside the string.
   *
   * setLang(l): set FM.i18n.lang AND FM.state.settings.lang, persist, emit
   *   FM.EVENTS.STATE_CHANGED so ui re-renders. toggle(): flips en<->zh.
   *
   * i18n.js IRON RULE: at load time it may seed dict and read FM.DISCLAIMER /
   * FM.DEFAULT_LANG; it must NOT call ui/data/save. setLang touches FM.state &
   * FM.bus only at RUNTIME.
   *
   * (FM.LANGS / FM.DEFAULT_LANG are defined near the TOP of this file because
   *  §11 makeState and §12 FM.state need them at load time.)
   * ========================================================================= */

  /* i18n.js REPLACES this stub object with the real engine (same shape).
   * Stub methods throw / no-op loudly so a missing i18n.js fails at assembly. */
  FM.i18n = {
    /** Current language code, one of FM.LANGS. i18n.js initialises from
     *  FM.state.settings.lang || FM.DEFAULT_LANG. */
    lang: FM.DEFAULT_LANG,
    /** Dictionaries: { en:{key:string,...}, zh:{key:string,...} }. ui.js fills. */
    dict: { en: {}, zh: {} },
    /** Canonical language list (mirror of FM.LANGS). */
    LANGS: FM.LANGS,
    /** Translate a key with optional {name} interpolation. @param {string} key @param {Object=} vars @returns {string} */
    t: NI('i18n.t'),
    /** Set the active language, persist to settings, emit STATE_CHANGED. @param {('en'|'zh')} l @returns {void} */
    setLang: NI('i18n.setLang'),
    /** Toggle en<->zh. @returns {('en'|'zh')} the new lang */
    toggle: NI('i18n.toggle'),
    /** Merge additional dictionary entries (ui.js calls this at load time to
     *  register its full key set). @param {Object} en @param {Object} zh @returns {void} */
    extend: NI('i18n.extend')
  };

  /* =========================================================================
   * 18. DATA DISCLAIMER  —  FM.DISCLAIMER  (shown prominently by ui.js)
   *
   * The world catalogue uses real club/player NAMES as public-fact labels for a
   * personal, non-commercial retro game. Every numeric value is an ORIGINAL,
   * approximate, NON-OFFICIAL estimate — never copied from any official or
   * third-party rating database. Data may be out of date and is user-editable.
   *
   * i18n.js pre-seeds disclaimer.data (en/zh) from these strings; ui.js renders
   * the active-language text on the title/new-game screen and a Settings notice.
   * ========================================================================= */
  FM.DISCLAIMER = {
    /** disclaimer.data — the primary notice (both languages). */
    en: 'Unofficial fan-made retro game for personal, non-commercial use. ' +
        'Club and player names are public-fact labels only. All ratings and ' +
        'attributes are original, approximate estimates — NOT taken from any ' +
        'official or third-party database — and may be outdated. You can edit ' +
        'and correct any data, and import/export your own world.',
    zh: '非官方粉丝向复古游戏，仅供个人、非商业用途。球队与球员姓名仅作为公开事实标签使用。' +
        '所有能力评分与属性均为原创的、近似的估算值——并非取自任何官方或第三方数据库——且可能已过时。' +
        '你可以编辑和校正任何数据，并导入/导出你自己的世界数据。'
  };

  /* =========================================================================
   * 19. BOOTSTRAP HOOK
   * ui.js (last to load) wires this. Engineers must NOT auto-run game logic at
   * module load — only register. The HTML shell calls FM.boot() after all
   * <script> blocks have executed.
   * ========================================================================= */
  FM.boot = function boot() {
    // ui.init is the only thing called at boot; everything else is lazy.
    if (FM.ui && typeof FM.ui.init === 'function') FM.ui.init();
  };

})();
