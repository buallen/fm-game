/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * data.js  (load #2)  —  WORLD & ENTITY GENERATION
 *
 * Mount: FM.data
 * Public surface (EXACT, from contract.js):
 *   newGame({managerName, leagueId?, myTeamId?, seed?, difficulty?}) -> GameState
 *   generateLeague({name, tier})             -> League
 *   generateTeam(cfg)                        -> Team   (+ squad into FM.state.players)
 *   generatePlayer(posDetail, cfg)           -> Player
 *   randomName(rng)                          -> string
 *   makeFixtures(teamIds, rng)               -> Fixture[]  (double round-robin)
 *
 * v2 DATA-DRIVEN WORLD:
 *   data.js OVERRIDES FM.DB.buildWorld(opts) at load time (pure assignment over
 *   the throwing stub — no cross-module call, so the IRON RULE holds). newGame
 *   becomes a thin router:
 *     - FM.DB has ≥1 registered league → delegate to FM.DB.buildWorld (real
 *       Clubs/DBPlayers → existing League/Team/Player; real players keep their
 *       name/age/nat/posDetail/real/youth, attrs shaped from ratingHint via the
 *       SAME generatePlayer shaping; squads padded with real:false fillers).
 *     - FM.DB empty (db-*.js stripped / headless tests) → legacy PROCEDURAL path
 *       (proceduralNewGame), unchanged. Full backward compatibility.
 *   generatePlayer cfg is EXTENDED with optional caHint/age/name/nat/real/youth
 *   (legacy callers pass none → identical behaviour). The returned Player gains
 *   three additive default-safe fields: nat:string|null, real:boolean, youth:boolean.
 *
 * IRON RULE honoured: no FM.* module FUNCTION is called at load time. The
 * FM.DB.buildWorld assignment is a container mutation only. The only cross-module
 * call is FM.ratings.computeCA(...), invoked at RUNTIME inside generatePlayer
 * (which only runs when newGame/buildWorld/generate* are called — never during
 * this IIFE's immediate execution).
 *
 * Determinism: every generator threads an RNG (FM.makeRng) so a given seed
 * reproduces the same world. No Math.random in any saved/world-gen path.
 * =========================================================================== */
FM.data = (function () {
  'use strict';

  /* =========================================================================
   * 0. Small seeded-random helpers (operate on an rng = fn(): [0,1) )
   * ========================================================================= */

  /** Integer in [lo, hi] inclusive. */
  function ri(rng, lo, hi) {
    return lo + Math.floor(rng() * (hi - lo + 1));
  }

  /** Float in [lo, hi). */
  function rf(rng, lo, hi) {
    return lo + rng() * (hi - lo);
  }

  /** Pick a random element of an array. */
  function pick(rng, arr) {
    return arr[Math.floor(rng() * arr.length)];
  }

  /** Fisher-Yates shuffle (returns a NEW array, does not mutate input). */
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /**
   * Approximate normal-ish jitter (sum of 3 uniforms, centred on 0, range ~±1.5).
   * Gives attribute spreads that cluster near the mean rather than flat-random.
   */
  function bell(rng) {
    return (rng() + rng() + rng() - 1.5);
  }

  /* =========================================================================
   * 1. RETRO 16-BIT TEAM NAME LIBRARY
   * Original tribute names (no real clubs). Each entry carries a 3-letter
   * short code and a two-colour kit (hex). Vibrant SEGA Mega Drive palette.
   * ========================================================================= */
  var TEAM_LIBRARY = [
    { name: 'Neon Strikers',     short: 'NEO', color1: '#39ff14', color2: '#0a0e14' },
    { name: 'Sega United',       short: 'SGU', color1: '#00e5ff', color2: '#101820' },
    { name: 'Pixel Rovers',      short: 'PXR', color1: '#ffd60a', color2: '#1a0f00' },
    { name: 'Phosphor Athletic', short: 'PHA', color1: '#d8f8e0', color2: '#0d3b1e' },
    { name: 'Cathode City',      short: 'CTH', color1: '#ff7b00', color2: '#16202c' },
    { name: 'Vector Wanderers',  short: 'VEC', color1: '#b14aed', color2: '#f7f7d0' },
    { name: 'Megabyte FC',       short: 'MEG', color1: '#ff3864', color2: '#0a0e14' },
    { name: 'Arcade Albion',     short: 'ARC', color1: '#ffcf40', color2: '#11521f' },
    { name: 'Sprite Town',       short: 'SPR', color1: '#00e5ff', color2: '#ff3864' },
    { name: 'Glitch Rangers',    short: 'GLR', color1: '#39ff14', color2: '#b14aed' },
    { name: 'Raster Rovers',     short: 'RAS', color1: '#bdf5c8', color2: '#0a0e14' },
    { name: 'Quantum Dynamos',   short: 'QTM', color1: '#00e5ff', color2: '#0d3b1e' },
    { name: 'Bitwise Borough',   short: 'BIT', color1: '#ffd60a', color2: '#16202c' },
    { name: 'Chiptune City',     short: 'CHP', color1: '#b14aed', color2: '#101820' },
    { name: 'Polygon Park',      short: 'PLY', color1: '#39ff14', color2: '#ff7b00' },
    { name: 'Scanline SC',       short: 'SCN', color1: '#d8f8e0', color2: '#16202c' },
    { name: 'Voltage Villa',     short: 'VLT', color1: '#ffd60a', color2: '#0a0e14' },
    { name: 'Neon Knights',      short: 'NEK', color1: '#00e5ff', color2: '#1a0f00' },
    { name: 'Cassette County',   short: 'CAS', color1: '#ff3864', color2: '#11521f' },
    { name: 'Joystick Juniors',  short: 'JOY', color1: '#39ff14', color2: '#16202c' },
    { name: 'Hex Harbour',       short: 'HEX', color1: '#b14aed', color2: '#f7f7d0' },
    { name: 'Turbo Thunder',     short: 'TUR', color1: '#ff7b00', color2: '#0a0e14' },
    { name: 'Mega Drive Mariners', short: 'MDM', color1: '#00e5ff', color2: '#0d3b1e' },
    { name: 'Cyber Saints',      short: 'CYB', color1: '#39ff14', color2: '#101820' },
    { name: 'Laser Lions',       short: 'LAS', color1: '#ffcf40', color2: '#ff3864' },
    { name: 'Static Spartans',   short: 'STA', color1: '#d8f8e0', color2: '#0a0e14' },
    { name: 'Plasma Pirates',    short: 'PLS', color1: '#ff3864', color2: '#16202c' },
    { name: 'Render Riders',     short: 'RND', color1: '#bdf5c8', color2: '#1a0f00' },
    { name: 'Pulse Panthers',    short: 'PUL', color1: '#b14aed', color2: '#0a0e14' },
    { name: 'Octave Olympians',  short: 'OCT', color1: '#ffd60a', color2: '#0d3b1e' },
    { name: 'Frame Buffer FC',   short: 'FRB', color1: '#00e5ff', color2: '#ff7b00' },
    { name: 'Synthwave Spurs',   short: 'SYN', color1: '#ff3864', color2: '#b14aed' },
    { name: 'Dot Matrix Dons',   short: 'DMX', color1: '#39ff14', color2: '#16202c' },
    { name: 'Coin-Op Casuals',   short: 'CON', color1: '#ffcf40', color2: '#101820' },
    { name: 'Boot Sector Boys',  short: 'BSB', color1: '#d8f8e0', color2: '#11521f' },
    { name: 'Modem Mavericks',   short: 'MOD', color1: '#00e5ff', color2: '#0a0e14' }
  ];

  /* =========================================================================
   * 2. PLAYER NAME LIBRARY (retro-roster flavour; broad international mix)
   * Combined first + last to build "First Last" names. randomName() draws here.
   * ========================================================================= */
  var FIRST_NAMES = [
    'Alex', 'Marco', 'Diego', 'Yuki', 'Kenji', 'Luca', 'Pablo', 'Andre', 'Tariq',
    'Ivan', 'Bruno', 'Carlos', 'Mateo', 'Felix', 'Hugo', 'Omar', 'Niko', 'Rafa',
    'Sven', 'Joao', 'Kofi', 'Sergi', 'Milan', 'Dario', 'Eric', 'Tomas', 'Aris',
    'Leo', 'Nico', 'Theo', 'Bo', 'Kai', 'Remi', 'Vito', 'Enzo', 'Cesar', 'Iker',
    'Jin', 'Hiro', 'Sami', 'Reza', 'Adem', 'Goran', 'Vlad', 'Petr', 'Janos',
    'Olu', 'Sefa', 'Nuri', 'Dani', 'Gabri', 'Mads', 'Erik', 'Finn', 'Axel',
    'Pavel', 'Dimi', 'Stefan', 'Lukas', 'Matej', 'Bao', 'Tae', 'Min', 'Cruz'
  ];
  var LAST_NAMES = [
    'Vega', 'Moreno', 'Tanaka', 'Rossi', 'Silva', 'Mendez', 'Kovac', 'Petrov',
    'Bianchi', 'Costa', 'Diallo', 'Sato', 'Nielsen', 'Ferro', 'Marin', 'Okafor',
    'Lindqvist', 'Adebayo', 'Romero', 'Kane', 'Vidal', 'Janssen', 'Novak',
    'Mensah', 'Boateng', 'Carvalho', 'Esposito', 'Larsson', 'Haddad', 'Yilmaz',
    'Bauer', 'Kruse', 'Sokolov', 'Marchetti', 'Delgado', 'Quinn', 'Castro',
    'Verdi', 'Sanchez', 'Watanabe', 'Berisha', 'Horvat', 'Cisse', 'Owusu',
    'Toth', 'Nagy', 'Ricci', 'Falco', 'Reyes', 'Aydin', 'Demir', 'Park',
    'Choi', 'Nakamura', 'Fischer', 'Weiss', 'Conti', 'Greco', 'Pereira',
    'Almeida', 'Traore', 'Keita', 'Salas', 'Brandt', 'Vogel', 'Lima'
  ];

  /* =========================================================================
   * 3. POSITION / AGE / ATTRIBUTE GENERATION HELPERS
   * ========================================================================= */

  /**
   * The canonical squad blueprint: per-position-detail count, totalling
   * SQUAD_SIZE (22). Structure ≈ 2 GK / 7 DF / 7 MF / 5 FW. The 22nd slot is
   * a versatile extra CM (depth). Order roughly mirrors a real squad list.
   *
   * GK x2 | CB x3, FB x4 (=7 DF) | DM x2, CM x3, AM x1, WG x2 (=8 MF... )
   * We tune to land exactly on SQUAD_SIZE; if SQUAD_SIZE differs from 22 the
   * builder pads/trims with CM so it is robust to contract changes.
   */
  var SQUAD_BLUEPRINT = [
    'GK', 'GK',
    'CB', 'CB', 'CB', 'FB', 'FB', 'FB', 'FB',   // 7 DF
    'DM', 'DM', 'CM', 'CM', 'CM', 'AM', 'WG',    // 7 MF (DM2 CM3 AM1 WG1)... topped below
    'ST', 'ST', 'ST', 'ST', 'ST'                 // 5 FW
  ];
  // Note: blueprint above is 20 entries -> we expand to SQUAD_SIZE at runtime
  // by inserting wingers/mids so the MF/FW balance stays ~7 MF / ~5 FW.

  /**
   * Build the exact list of posDetail strings for one squad, length SQUAD_SIZE.
   * Guarantees: >=2 GK, a spread of DF/MF/FW close to 2/7/7/5, and total length
   * === FM.SQUAD_SIZE no matter what that constant is set to.
   */
  function squadPositions(rng) {
    var size = FM.SQUAD_SIZE;
    // Target counts → groups: 2 GK / 7 DF (CB3+FB4) / 7 MF (DM2+CM3+AM1+WG1) /
    // 5 FW (ST5) = 21, plus a single WG depth slot to reach SQUAD_SIZE 22.
    var base = { GK: 2, CB: 3, FB: 4, DM: 2, CM: 3, AM: 1, WG: 2, ST: 5 }; // = 22
    var order = ['GK', 'CB', 'FB', 'DM', 'CM', 'AM', 'WG', 'ST'];
    var list = [];
    var i, det, n;
    for (i = 0; i < order.length; i++) {
      det = order[i];
      n = base[det];
      for (var k = 0; k < n; k++) list.push(det);
    }
    // Reconcile to exact size: trim from the most-numerous fillable role,
    // or pad with CM/WG depth for larger squads.
    while (list.length > size) {
      // remove a non-GK, prefer trimming ST then CM then FB to keep ≥1 GK spare
      var trimPriority = ['ST', 'CM', 'FB', 'WG', 'DM', 'CB', 'AM'];
      var removed = false;
      for (var t = 0; t < trimPriority.length && !removed; t++) {
        var idx = list.lastIndexOf(trimPriority[t]);
        if (idx !== -1 && countOf(list, 'GK') >= 2) {
          list.splice(idx, 1); removed = true;
        }
      }
      if (!removed) list.pop();
    }
    while (list.length < size) {
      // pad depth: alternate CM / WG / FB so larger squads stay balanced
      var padPool = ['CM', 'WG', 'FB', 'CB', 'ST', 'DM'];
      list.push(padPool[(list.length) % padPool.length]);
    }
    // Keep the two GKs first (lineup[0] convention friendliness), shuffle the rest
    var gks = list.filter(function (p) { return p === 'GK'; });
    var rest = shuffle(rng, list.filter(function (p) { return p !== 'GK'; }));
    return gks.concat(rest);
  }

  function countOf(arr, v) {
    var c = 0;
    for (var i = 0; i < arr.length; i++) if (arr[i] === v) c++;
    return c;
  }

  /**
   * Age generator. Squads need a realistic age curve: a few youngsters, a core
   * of peak-age players, some veterans. ageBias nudges the centre (-1 younger,
   * +1 older). Returns an integer age in [16, 38].
   */
  function generateAge(rng, ageBias) {
    ageBias = ageBias || 0;
    // base centre near peak, spread wide; bias shifts the mean by up to ~4 yrs
    var centre = (FM.TUNING.PEAK_AGE_LOW + FM.TUNING.PEAK_AGE_HIGH) / 2; // ~26.5
    var spread = 6.5;
    var age = Math.round(centre + bell(rng) * spread + ageBias * 4);
    return FM.clamp(age, 16, 38);
  }

  /**
   * Roll a target CA for a player given the team reputation (repBias 0..99) and
   * a per-player luck factor. Higher-rep teams produce higher CA on average.
   * Returns a number 1..99 (this is the TARGET; final ca is recomputed from
   * attrs via ratings.computeCA at runtime, but attrs are built to hit ~target).
   */
  function targetCA(rng, repBias) {
    // repBias ~ team reputation 1..99. Map to a CA centre ~ rep, with spread.
    var centre = FM.clamp(repBias, 20, 90);
    var ca = Math.round(centre + bell(rng) * 9); // ±~13 spread
    return FM.clamp(ca, 18, 95);
  }

  /**
   * Roll potential ability given current target CA and age. Young players get a
   * bigger gap (room to grow); older players sit near their CA. pa >= ca always.
   */
  function targetPA(rng, ca, age) {
    var room;
    if (age <= 19) room = ri(rng, 6, 22);
    else if (age <= 23) room = ri(rng, 3, 14);
    else if (age <= 28) room = ri(rng, 0, 7);
    else room = ri(rng, 0, 2);
    var pa = FM.clamp(ca + room, ca, 99);
    return pa;
  }

  /**
   * Build the 19-attribute object for a player at a given posDetail so that the
   * position-weighted CA lands near `target`. We:
   *   1. seed every attr with a baseline derived from target,
   *   2. boost the attributes this position weights heavily,
   *   3. add per-attr bell jitter,
   *   4. iteratively scale toward the target weighted CA.
   * The actual final ca is then computed by ratings.computeCA at runtime.
   */
  function buildAttrs(rng, posDetail, target) {
    var weights = FM.POS_WEIGHTS[posDetail] || {};
    var attrs = {};
    var a, i;

    // 1. baseline: cluster all attrs a bit below target (non-key attrs lower)
    var baseline = FM.clamp(target - 8, FM.ATTR_MIN, FM.ATTR_MAX);
    for (i = 0; i < FM.ATTRS.length; i++) {
      a = FM.ATTRS[i];
      attrs[a] = baseline + Math.round(bell(rng) * 5);
    }

    // 2. boost weighted attrs proportional to their weight (max weight ~10)
    var maxW = 0;
    for (var wk in weights) if (weights[wk] > maxW) maxW = weights[wk];
    for (var k in weights) {
      var lift = (weights[k] / (maxW || 1)) * 16; // up to +16 on the key attr
      attrs[k] = target - 2 + Math.round(lift * 0.6) + Math.round(bell(rng) * 3);
    }

    // 3. position physical flavour: GKs need goalkeeping high & finishing low,
    //    outfielders should have goalkeeping low (cosmetic realism).
    if (posDetail === 'GK') {
      attrs.goalkeeping = FM.clamp(target + ri(rng, 2, 8), FM.ATTR_MIN, FM.ATTR_MAX);
      attrs.finishing = FM.clamp(ri(rng, 8, 22), FM.ATTR_MIN, FM.ATTR_MAX);
      attrs.crossing = FM.clamp(ri(rng, 8, 25), FM.ATTR_MIN, FM.ATTR_MAX);
    } else {
      attrs.goalkeeping = FM.clamp(ri(rng, 5, 18), FM.ATTR_MIN, FM.ATTR_MAX);
    }

    // 4. clamp everything into legal range
    for (i = 0; i < FM.ATTRS.length; i++) {
      a = FM.ATTRS[i];
      attrs[a] = FM.clamp(Math.round(attrs[a]), FM.ATTR_MIN, FM.ATTR_MAX);
    }

    // 5. iteratively nudge toward target weighted CA (a couple of passes is
    //    plenty; this purely shapes attrs — ratings.computeCA is authoritative).
    for (var pass = 0; pass < 4; pass++) {
      var cur = weightedCA(attrs, weights);
      var diff = target - cur;
      if (Math.abs(diff) <= 1) break;
      // shift the weighted attrs toward target; bigger weight moves more
      for (var key in weights) {
        var step = diff * (weights[key] / (maxW || 1)) * 0.5;
        attrs[key] = FM.clamp(Math.round(attrs[key] + step), FM.ATTR_MIN, FM.ATTR_MAX);
      }
    }

    return attrs;
  }

  /**
   * Local re-implementation of the CA formula (contract §4.1) used ONLY to SHAPE
   * attrs during generation. The authoritative ca on the player is set by
   * FM.ratings.computeCA at runtime. Kept in sync with FM.POS_WEIGHTS logic.
   */
  function weightedCA(attrs, weights) {
    var sumW = 0, acc = 0;
    for (var a in weights) {
      sumW += weights[a];
      acc += (attrs[a] || 0) * weights[a];
    }
    if (sumW === 0) return FM.ATTR_DEFAULT;
    return FM.clamp(Math.round(acc / sumW), FM.ATTR_MIN, FM.ATTR_MAX);
  }

  /**
   * Compute a contract (weekly wage + years) for a player roughly from CA.
   * value/wage are refined by ratings.playerValue elsewhere; here we set a sane
   * starting contract so finances are never zero/undefined.
   */
  function buildContract(rng, ca, age) {
    // crude value estimate mirroring ratings.playerValue shape (contract §4.6)
    var value = FM.TUNING.VALUE_BASE * Math.pow(ca / 50, FM.TUNING.VALUE_CA_EXP);
    var wage = Math.max(500, Math.round(value * FM.TUNING.WAGE_FROM_VALUE));
    // veterans on shorter deals, youngsters on longer ones
    var years = age >= 31 ? ri(rng, 1, 2) : (age <= 21 ? ri(rng, 3, 5) : ri(rng, 1, 4));
    return { wage: wage, years: years, _value: Math.round(value) };
  }

  /* =========================================================================
   * 4. PUBLIC: randomName(rng) -> "First Last"
   * ========================================================================= */
  function randomName(rng) {
    // tolerate being called without an rng (cosmetic fallback only)
    var r = (typeof rng === 'function') ? rng : Math.random;
    return pick(r, FIRST_NAMES) + ' ' + pick(r, LAST_NAMES);
  }

  /* =========================================================================
   * 5. PUBLIC: generatePlayer(posDetail, cfg) -> Player
   * Builds a fully-shaped Player via FM.factory.makePlayer, then sets the
   * authoritative ca/pa via FM.ratings.computeCA at RUNTIME.
   *
   * cfg (all OPTIONAL — the legacy procedural path passes none of the v2 keys,
   * so its behaviour is byte-for-byte unchanged):
   *   rng     {function} seeded PRNG (determinism)
   *   ageBias {number}   nudge the age curve (-1 younger .. +1 older)
   *   repBias {number}   team reputation 1..99, drives the rep-based targetCA roll
   *   --- v2 data-driven keys (set by FM.DB.buildWorld for REAL players) ---
   *   caHint  {number}   use as the TARGET CA directly, skipping the rep-based roll
   *   age     {number}   force this exact age (clamped 15..45), skipping generateAge
   *   name    {string}   use verbatim, skipping randomName
   *   nat     {string}   3-letter nationality → stored on player.nat
   *   real    {boolean}  stored on player.real (true = public-fact name)
   *   youth   {boolean}  stored on player.youth (academy/U19 depth)
   *
   * The returned Player gains three NEW additive fields (always present so legacy
   * saves / the procedural path stay consistent):
   *   player.nat:string|null (default null), player.real:boolean (default false),
   *   player.youth:boolean (default false).
   * ========================================================================= */
  function generatePlayer(posDetail, cfg) {
    cfg = cfg || {};
    var rng = cfg.rng || FM.makeRng((FM.state._seq + 1) >>> 0); // deterministic if seeded rng passed
    posDetail = (FM.POS_DETAIL.indexOf(posDetail) !== -1) ? posDetail : 'CM';

    var ageBias = cfg.ageBias != null ? cfg.ageBias : 0;
    var repBias = cfg.repBias != null ? cfg.repBias : 50;

    // v2: a forced age (clamped to the schema's realistic 15..45 band) skips the
    // procedural age curve; otherwise roll the legacy age distribution.
    var age = (cfg.age != null)
      ? FM.clamp(Math.round(cfg.age), 15, 45)
      : generateAge(rng, ageBias);

    // v2: caHint (the DB's ratingHint) is the TARGET CA directly; without it we
    // roll the rep-based target exactly as before.
    var target = (cfg.caHint != null)
      ? FM.clamp(Math.round(cfg.caHint), 18, 95)
      : targetCA(rng, repBias);

    var attrs = buildAttrs(rng, posDetail, target);
    var paTarget = targetPA(rng, target, age);
    var contract = buildContract(rng, target, age);

    var player = FM.factory.makePlayer({
      name: (cfg.name != null && String(cfg.name).length) ? String(cfg.name) : randomName(rng),
      age: age,
      posDetail: posDetail,
      posGroup: FM.POS_DETAIL_GROUP[posDetail],
      attrs: attrs,
      // ca/pa filled authoritatively below; seed pa so makePlayer keeps pa>=ca
      pa: paTarget,
      form: 0,
      fitness: 100,
      morale: ri(rng, 55, 80),
      injuryDays: 0,
      contract: { wage: contract.wage, years: contract.years },
      value: contract._value
    });

    // ---- v2 additive Player fields (always present; default-safe) ----------
    // makePlayer does not know these, so we assign them explicitly afterwards
    // (mirrors how save.js round-trips _trainingFocus / _milestone*).
    player.nat = (cfg.nat != null) ? String(cfg.nat) : null;
    player.real = (cfg.real === true);
    player.youth = (cfg.youth === true);

    // ---- RUNTIME cross-module call (legal: we are inside a function) --------
    // ratings.js is loaded after data.js, but these functions only EVER run
    // when newGame/generate* are invoked — never at this IIFE's load time.
    if (FM.ratings && typeof FM.ratings.computeCA === 'function') {
      player.ca = FM.ratings.computeCA(player);
    } else {
      // Defensive fallback (should not happen once assembled): local formula.
      player.ca = weightedCA(player.attrs, FM.POS_WEIGHTS[posDetail] || {});
    }
    if (player.pa < player.ca) player.pa = player.ca;

    return player;
  }

  /* =========================================================================
   * 6. PUBLIC: generateTeam(cfg) -> Team
   * cfg: { name?, short?, color1?, color2?, reputation?, leagueId?, isAI?,
   *        formation?, rng?, identity?:{name,short,color1,color2} }
   * Generates SQUAD_SIZE players, registers them in FM.state.players, links
   * playerIds, and returns the Team (also registered in FM.state.teams).
   * ========================================================================= */
  function generateTeam(cfg) {
    cfg = cfg || {};
    var rng = cfg.rng || FM.makeRng((FM.hashStr(String(cfg.name || 'team')) ^ (FM.state.settings.seed || 1)) >>> 0);

    var reputation = cfg.reputation != null
      ? FM.clamp(Math.round(cfg.reputation), 1, 99)
      : ri(rng, 30, 75);

    // Stadium + finances scale with reputation (bigger clubs, bigger budgets).
    var stadiumCap = FM.clamp(6000 + reputation * 350 + ri(rng, -2000, 4000), 4000, 60000);
    var balance = Math.round(500000 + reputation * 120000 + ri(rng, 0, 1500000));
    var wageBudget = Math.round(20000 + reputation * 4000);
    var transferBudget = Math.round(balance * rf(rng, 0.25, 0.6));

    var team = FM.factory.makeTeam({
      id: cfg.id || FM.nextId('t'),
      name: cfg.name || ('Team ' + ri(rng, 1, 999)),
      short: cfg.short || (cfg.name ? cfg.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() : 'TMX'),
      color1: cfg.color1 || FM.COLORS.kitHome,
      color2: cfg.color2 || FM.COLORS.kitAway,
      formation: cfg.formation || pick(rng, FM.FORMATION_KEYS),
      tacticAggression: ri(rng, FM.AGGRESSION_MIN, FM.AGGRESSION_MAX),
      reputation: reputation,
      stadiumCap: stadiumCap,
      isAI: cfg.isAI !== undefined ? cfg.isAI : true,
      leagueId: cfg.leagueId || null,
      finances: { balance: balance, wageBudget: wageBudget, transferBudget: transferBudget }
    });

    // Tactics object mirrors team formation/aggression (contract §2.3).
    team.tactics = FM.factory.makeTactics({
      formation: team.formation,
      mentality: pick(rng, FM.MENTALITY),
      tempo: pick(rng, FM.TEMPO),
      pressing: pick(rng, FM.PRESSING),
      aggression: team.tacticAggression,
      lineup: [] // match.simulate / tactics.autoPickXI fills this at runtime
    });

    // ---- Generate the squad ------------------------------------------------
    var posList = squadPositions(rng);
    var playerIds = [];
    for (var i = 0; i < posList.length; i++) {
      // young-skew the deeper squad slightly; key players near peak
      var ageBias = (i >= posList.length - 4) ? -0.6 : rf(rng, -0.3, 0.3);
      var player = generatePlayer(posList[i], {
        rng: rng,
        ageBias: ageBias,
        repBias: reputation
      });
      player.teamId = team.id;
      FM.state.players[player.id] = player;
      playerIds.push(player.id);
    }
    team.playerIds = playerIds;

    FM.state.teams[team.id] = team;
    return team;
  }

  /* =========================================================================
   * 7. PUBLIC: makeFixtures(teamIds, rng) -> Fixture[]
   * Double round-robin (each pair plays twice, home & away swapped) over
   * FM.ROUNDS_PER_SEASON rounds. Uses the circle ("polygon") scheduling method
   * with a BYE for odd counts. Returns Fixtures via FM.factory.makeFixture.
   * ========================================================================= */
  function makeFixtures(teamIds, rng) {
    rng = rng || FM.makeRng((FM.state.settings.seed || 1) >>> 0);
    var teams = shuffle(rng, teamIds.slice());

    var hasBye = (teams.length % 2 !== 0);
    if (hasBye) teams.push(null); // BYE marker

    var n = teams.length;              // even
    var roundsFirstHalf = n - 1;       // single round-robin rounds
    var half = n / 2;

    var fixtures = [];
    // Build single round-robin first, then mirror for the second half.
    var firstHalf = []; // array of rounds; each round = [{homeId,awayId}]

    // Fixed-first circle method: team[0] stays, others rotate.
    var arr = teams.slice();
    for (var r = 0; r < roundsFirstHalf; r++) {
      var roundMatches = [];
      for (var m = 0; m < half; m++) {
        var t1 = arr[m];
        var t2 = arr[n - 1 - m];
        if (t1 === null || t2 === null) continue; // BYE
        // alternate home/away per round so home counts stay balanced
        if ((r + m) % 2 === 0) {
          roundMatches.push({ homeId: t1, awayId: t2 });
        } else {
          roundMatches.push({ homeId: t2, awayId: t1 });
        }
      }
      firstHalf.push(roundMatches);
      // rotate: keep arr[0] fixed, rotate the rest clockwise
      var fixed = arr[0];
      var rotating = arr.slice(1);
      rotating.unshift(rotating.pop());
      arr = [fixed].concat(rotating);
    }

    // Emit first half rounds (rounds 1..roundsFirstHalf).
    var round = 1;
    var i, j;
    for (i = 0; i < firstHalf.length; i++) {
      for (j = 0; j < firstHalf[i].length; j++) {
        fixtures.push(FM.factory.makeFixture({
          round: round,
          homeId: firstHalf[i][j].homeId,
          awayId: firstHalf[i][j].awayId,
          played: false,
          result: null
        }));
      }
      round++;
    }

    // Second half: same pairings with home/away reversed.
    for (i = 0; i < firstHalf.length; i++) {
      for (j = 0; j < firstHalf[i].length; j++) {
        fixtures.push(FM.factory.makeFixture({
          round: round,
          homeId: firstHalf[i][j].awayId,
          awayId: firstHalf[i][j].homeId,
          played: false,
          result: null
        }));
      }
      round++;
    }

    return fixtures;
  }

  /* =========================================================================
   * 8. PUBLIC: generateLeague({name, tier}) -> League
   * Generates FM.LEAGUE_SIZE teams (reputation scaled by tier), builds the
   * fixture list and an initial (zeroed) table, registers everything in
   * FM.state, and returns the League. `usedNames` lets newGame avoid dupes.
   * ========================================================================= */
  function generateLeague(cfg) {
    cfg = cfg || {};
    var tier = cfg.tier != null ? cfg.tier : 1;
    var rng = cfg.rng || FM.makeRng(
      (FM.hashStr((cfg.name || 'league') + ':' + tier) ^ (FM.state.settings.seed || 1)) >>> 0
    );

    var league = FM.factory.makeLeague({
      id: cfg.id || FM.nextId('lg'),
      name: cfg.name || ('Division ' + tier),
      tier: tier,
      season: FM.state.season || 1,
      teamIds: [],
      fixtures: [],
      table: []
    });

    // Pick distinct team identities. Higher tier (tier 1) = higher reputation.
    // usedNames is a shared Set passed by newGame to keep names unique across
    // leagues; if absent we de-dupe within this league only.
    var usedNames = cfg.usedNames || {};
    var available = TEAM_LIBRARY.filter(function (lib) { return !usedNames[lib.name]; });
    var identities = shuffle(rng, available);

    // Reputation band by tier: tier 1 ≈ 60-88, tier 2 ≈ 40-68, tier 3 ≈ 25-52 …
    var repHigh = FM.clamp(90 - (tier - 1) * 20, 35, 90);
    var repLow = FM.clamp(repHigh - 28, 15, repHigh - 5);

    var teamIds = [];
    for (var i = 0; i < FM.LEAGUE_SIZE; i++) {
      var identity = identities[i];
      if (!identity) {
        // ran out of library entries — synthesize a unique fallback identity
        identity = {
          name: 'Club ' + (tier) + '-' + (i + 1),
          short: ('C' + tier + (i + 1)).toUpperCase().slice(0, 3),
          color1: FM.COLORS.accent,
          color2: FM.COLORS.bg0
        };
      }
      usedNames[identity.name] = true;

      // distribute reputation across the band (top of table stronger)
      var repFrac = 1 - (i / Math.max(1, FM.LEAGUE_SIZE - 1)); // 1..0
      var reputation = Math.round(repLow + repFrac * (repHigh - repLow) + ri(rng, -4, 4));
      reputation = FM.clamp(reputation, 10, 99);

      var team = generateTeam({
        rng: rng,
        name: identity.name,
        short: identity.short,
        color1: identity.color1,
        color2: identity.color2,
        reputation: reputation,
        leagueId: league.id,
        isAI: true
      });
      teamIds.push(team.id);
    }

    league.teamIds = teamIds;
    league.fixtures = makeFixtures(teamIds, rng);
    league.table = teamIds.map(function (tid) { return FM.factory.makeTableRow(tid); });

    FM.state.leagues.push(league);
    return league;
  }

  /* =========================================================================
   * 9. LEGACY PROCEDURAL WORLD: proceduralNewGame({managerName, myTeamId?, seed?})
   * Builds a brand-new PROCEDURAL world INTO FM.state (never reassigns the
   * reference; uses FM.setState to swap contents in place). Generates the
   * top-flight league (+ a feeder lower tier for promotion/relegation flavour),
   * assigns the manager's team, and returns the live state.
   *
   * This is the v1 path, kept intact as the FALLBACK for when FM.DB is empty
   * (e.g. db-*.js stripped out, or headless engine tests). The public newGame
   * (§11 below) delegates here when there is no data-driven world to build.
   * ========================================================================= */
  function proceduralNewGame(opts) {
    opts = opts || {};
    var seed = (opts.seed != null) ? (opts.seed >>> 0) : ((Date.now() ^ 0x9e3779b9) >>> 0);

    // Preserve the user's current UI language across the reset (v2 contract §3.2).
    var prevLang = currentLang();

    // Fresh blank state with our seed; setState preserves the live reference.
    var fresh = FM.factory.makeState({
      managerName: opts.managerName || 'Gaffer',
      season: 1,
      round: 0,
      date: 0,
      settings: {
        seed: seed,
        sound: true,
        fastMatch: false,
        difficulty: opts.difficulty || 'normal',
        lang: prevLang,
        leagueId: null
      }
    });
    FM.setState(fresh);

    var rng = FM.makeRng(seed);
    var usedNames = {};

    // Top flight + one lower division (gives promotion/relegation meaning).
    var top = generateLeague({
      name: 'Premier Circuit',
      tier: 1,
      rng: rng,
      usedNames: usedNames
    });
    generateLeague({
      name: 'Challenger League',
      tier: 2,
      rng: rng,
      usedNames: usedNames
    });

    // Assign the manager's team.
    var myTeamId = opts.myTeamId;
    if (!myTeamId || !FM.state.teams[myTeamId]) {
      // default: a mid-table side in the top flight (not the strongest — leaves
      // room to climb). Pick around 60% down the reputation-ordered list.
      var topTeams = top.teamIds;
      var idx = Math.min(topTeams.length - 1, Math.floor(topTeams.length * 0.6));
      myTeamId = topTeams[idx];
    }
    FM.state.myTeamId = myTeamId;

    // The human-managed club is no longer purely AI-driven.
    if (FM.state.teams[myTeamId]) FM.state.teams[myTeamId].isAI = false;

    // Transfer window starts open for preseason.
    FM.state.transferWindowOpen = true;

    return FM.state;
  }

  /* =========================================================================
   * 10. DATA-DRIVEN WORLD  (FM.DB.buildWorld + helpers)
   *
   * Materialises the existing League/Team/Player runtime structures from the
   * thin public-fact labels registered in FM.DB (db-*.js). The DB stores only
   * labels + a per-player ratingHint; ALL 19 attrs are produced by the SAME
   * generatePlayer shaping used by the procedural path (original, non-official
   * estimates) — keeping downstream modules completely unaware of the source.
   * ========================================================================= */

  /** Read the user's current UI language WITHOUT touching other modules at load
   *  time. Runs only inside runtime functions, so reading FM.i18n / FM.state is
   *  legal. Falls back to the contract default. */
  function currentLang() {
    var l = (FM.i18n && FM.i18n.lang) ||
            (FM.state && FM.state.settings && FM.state.settings.lang) ||
            FM.DEFAULT_LANG || 'en';
    return l;
  }

  /**
   * Compute the list of filler positions needed to top a squad up to
   * FM.SQUAD_SIZE, covering MISSING positions first. `have` is the array of
   * posDetail strings already present (from the real squad). Returns posDetail[].
   */
  function fillerPositions(rng, have) {
    var need = FM.SQUAD_SIZE - have.length;
    if (need <= 0) return [];
    // The canonical balanced blueprint a full squad should look like.
    var target = squadPositions(rng); // length === SQUAD_SIZE, balanced
    // Tally what we already have vs. the target distribution; queue the deficits.
    var haveCount = {};
    var i, det;
    for (i = 0; i < have.length; i++) {
      det = have[i];
      haveCount[det] = (haveCount[det] || 0) + 1;
    }
    var fillers = [];
    // First pass: walk the target blueprint, emit a slot only where we're short
    // of that position — this naturally covers fully-missing positions (e.g. a
    // club with no GK in its real squad gets a GK filler first).
    for (i = 0; i < target.length && fillers.length < need; i++) {
      det = target[i];
      var used = (haveCount[det] || 0);
      if (used > 0) { haveCount[det] = used - 1; continue; } // already covered
      fillers.push(det);
    }
    // Safety pad (if the blueprint somehow under-fills): depth CMs.
    while (fillers.length < need) fillers.push('CM');
    return fillers;
  }

  /**
   * Build ONE Team + its squad from a DBClub, registering players into
   * FM.state.players and the team into FM.state.teams. Real DBPlayers are shaped
   * via generatePlayer({caHint,...}); the squad is padded with algorithmic
   * fillers (real:false) up to FM.SQUAD_SIZE, covering missing positions first.
   *
   * Finances/stadium reuse the EXACT rep-based scaling of the procedural
   * generateTeam so downstream finance/stadium logic is unchanged.
   *
   * @param {function} rng    seeded PRNG (determinism)
   * @param {Object}   club   DBClub
   * @param {string}   leagueId
   * @returns {Object} Team
   */
  function buildTeamFromClub(rng, club, leagueId) {
    club = club || {};
    var reputation = club.rep != null
      ? FM.clamp(Math.round(club.rep), 1, 99)
      : ri(rng, 30, 75);

    // Same scaling as generateTeam (§6) — keep finances/stadium identical shape.
    var stadiumCap = FM.clamp(6000 + reputation * 350 + ri(rng, -2000, 4000), 4000, 60000);
    var balance = Math.round(500000 + reputation * 120000 + ri(rng, 0, 1500000));
    var wageBudget = Math.round(20000 + reputation * 4000);
    var transferBudget = Math.round(balance * rf(rng, 0.25, 0.6));

    var team = FM.factory.makeTeam({
      id: FM.nextId('t'),
      name: club.name || ('Team ' + ri(rng, 1, 999)),
      short: (club.short || (club.name ? club.name.replace(/[^A-Za-z]/g, '').slice(0, 3) : 'TMX')).toUpperCase().slice(0, 3),
      color1: club.color1 || FM.COLORS.kitHome,
      color2: club.color2 || FM.COLORS.kitAway,
      formation: pick(rng, FM.FORMATION_KEYS),
      tacticAggression: ri(rng, FM.AGGRESSION_MIN, FM.AGGRESSION_MAX),
      reputation: reputation,
      stadiumCap: stadiumCap,
      isAI: true,
      leagueId: leagueId || null,
      finances: { balance: balance, wageBudget: wageBudget, transferBudget: transferBudget }
    });

    team.tactics = FM.factory.makeTactics({
      formation: team.formation,
      mentality: pick(rng, FM.MENTALITY),
      tempo: pick(rng, FM.TEMPO),
      pressing: pick(rng, FM.PRESSING),
      aggression: team.tacticAggression,
      lineup: []
    });

    // city is cosmetic & not part of the Team contract — stash as an additive,
    // non-load-bearing field (downstream modules ignore unknown keys).
    if (club.city != null) team._city = String(club.city);

    var playerIds = [];
    var havePositions = [];

    // ---- Real first-teamers (+ youth) from the DB squad --------------------
    var squad = Array.isArray(club.squad) ? club.squad : [];
    // If a club ships MORE than SQUAD_SIZE players, keep the first SQUAD_SIZE
    // (db authors list real first-teamers first; this never drops below 22 need).
    var realCount = Math.min(squad.length, FM.SQUAD_SIZE);
    for (var i = 0; i < realCount; i++) {
      var dbp = squad[i] || {};
      var pos = (FM.POS_DETAIL.indexOf(dbp.pos) !== -1) ? dbp.pos : 'CM';
      var player = generatePlayer(pos, {
        rng: rng,
        caHint: dbp.ratingHint,
        age: dbp.age,
        name: dbp.name,
        nat: dbp.nat,
        real: dbp.real,
        youth: dbp.youth,
        repBias: reputation
      });
      player.teamId = team.id;
      FM.state.players[player.id] = player;
      playerIds.push(player.id);
      havePositions.push(player.posDetail);
    }

    // ---- Algorithmic fillers (real:false) up to SQUAD_SIZE ------------------
    var fillers = fillerPositions(rng, havePositions);
    for (var f = 0; f < fillers.length; f++) {
      var fp = generatePlayer(fillers[f], {
        rng: rng,
        repBias: reputation
        // no caHint/age/name → fully procedural; real defaults to false, youth false
      });
      fp.teamId = team.id;
      FM.state.players[fp.id] = fp;
      playerIds.push(fp.id);
    }

    team.playerIds = playerIds;
    FM.state.teams[team.id] = team;
    return team;
  }

  /**
   * Build ONE League from a DBLeaguePayload: a Team per DBClub, double
   * round-robin fixtures, zeroed table. Registers the league into FM.state.
   * @param {function} rng
   * @param {Object}   payload  DBLeaguePayload
   * @returns {Object} League
   */
  function buildLeagueFromPayload(rng, payload) {
    payload = payload || {};
    var league = FM.factory.makeLeague({
      id: FM.nextId('lg'),
      name: payload.name || 'Division',
      tier: payload.tier != null ? payload.tier : 1,
      season: FM.state.season || 1,
      teamIds: [],
      fixtures: [],
      table: []
    });

    var clubs = Array.isArray(payload.clubs) ? payload.clubs : [];
    var teamIds = [];
    for (var i = 0; i < clubs.length; i++) {
      var team = buildTeamFromClub(rng, clubs[i], league.id);
      teamIds.push(team.id);
    }

    league.teamIds = teamIds;
    league.fixtures = makeFixtures(teamIds, rng);
    league.table = teamIds.map(function (tid) { return FM.factory.makeTableRow(tid); });

    FM.state.leagues.push(league);
    return league;
  }

  /**
   * FM.DB.buildWorld(opts) — the data-driven world builder (overrides the
   * throwing stub in contract §16 at load time, via an assignment below).
   *
   * @param {Object} opts {leagueId, myTeamId?, seed?, managerName?, alsoLeagues?}
   * @returns {GameState}
   */
  function buildWorld(opts) {
    opts = opts || {};
    var seed = (opts.seed != null) ? (opts.seed >>> 0) : ((Date.now() ^ 0x9e3779b9) >>> 0);

    var primary = FM.DB.getLeague(opts.leagueId);
    if (!primary) {
      // No such league registered — defer to the procedural fallback so we never
      // throw out of a new-game flow (contract §4: empty/unknown DB → v1 path).
      return proceduralNewGame({
        managerName: opts.managerName,
        myTeamId: opts.myTeamId,
        seed: seed
      });
    }

    // Which other leagues to include as AI divisions / transfer pool. Default:
    // EVERY other registered league (so the world has a full transfer market and
    // promotion/relegation flavour). Caller may override via opts.alsoLeagues.
    var alsoIds;
    if (Array.isArray(opts.alsoLeagues)) {
      alsoIds = opts.alsoLeagues.slice();
    } else {
      alsoIds = FM.DB.leagues()
        .map(function (lg) { return lg.id; })
        .filter(function (id) { return id !== primary.id; });
    }

    // ---- 1. Reset state, preserving the user's UI language -----------------
    var prevLang = currentLang();
    var fresh = FM.factory.makeState({
      managerName: opts.managerName || 'Gaffer',
      season: 1,
      round: 0,
      date: 0,
      settings: {
        seed: seed,
        sound: true,
        fastMatch: false,
        difficulty: opts.difficulty || 'normal',
        lang: prevLang,
        leagueId: primary.id
      }
    });
    FM.setState(fresh);

    var rng = FM.makeRng(seed);

    // ---- 2. Build the human's league first, then the AI divisions ----------
    var humanLeague = buildLeagueFromPayload(rng, primary);
    for (var a = 0; a < alsoIds.length; a++) {
      var payload = FM.DB.getLeague(alsoIds[a]);
      if (payload) buildLeagueFromPayload(rng, payload);
    }

    // ---- 3. Assign the human team (mid-table default — same policy as v1) ---
    var myTeamId = opts.myTeamId;
    if (!myTeamId || !FM.state.teams[myTeamId]) {
      var humanTeams = humanLeague.teamIds;
      var idx = Math.min(humanTeams.length - 1, Math.floor(humanTeams.length * 0.6));
      myTeamId = humanTeams[idx];
    }
    FM.state.myTeamId = myTeamId;
    if (FM.state.teams[myTeamId]) FM.state.teams[myTeamId].isAI = false;

    // ---- 4. Open the preseason transfer window & return --------------------
    FM.state.transferWindowOpen = true;
    return FM.state;
  }

  /* =========================================================================
   * 11. PUBLIC: newGame(opts) -> GameState  (thin wrapper over buildWorld)
   *
   * v2 signature: newGame({managerName, leagueId?, myTeamId?, seed?, difficulty?})
   *
   * Routing:
   *   - If FM.DB has ≥1 registered league → resolve leagueId (opts.leagueId or
   *     the FIRST registered league) and delegate to FM.DB.buildWorld(...).
   *   - If FM.DB is EMPTY (e.g. db-*.js stripped, headless engine tests) →
   *     fall back to the v1 PROCEDURAL world so the engine still boots.
   *
   * Backward compatible: the legacy call newGame({managerName, seed}) with an
   * empty DB behaves exactly as before (procedural world, unchanged assertions).
   * ========================================================================= */
  function newGame(opts) {
    opts = opts || {};
    var registered = (FM.DB && typeof FM.DB.leagues === 'function') ? FM.DB.leagues() : [];

    if (registered && registered.length) {
      // Default to the first registered league when none chosen.
      var leagueId = opts.leagueId;
      if (!leagueId || !FM.DB.getLeague(leagueId)) {
        leagueId = registered[0].id;
      }
      return buildWorld({
        leagueId: leagueId,
        myTeamId: opts.myTeamId,
        seed: opts.seed,
        managerName: opts.managerName,
        difficulty: opts.difficulty,
        alsoLeagues: opts.alsoLeagues
      });
    }

    // Empty DB → legacy procedural fallback (engine tests live here).
    return proceduralNewGame(opts);
  }

  // ---- Override the throwing FM.DB.buildWorld stub (contract §16) ----------
  // This is a PURE container mutation (assign a function onto an existing object)
  // — it calls NO other module function, so it is legal at IIFE load time per the
  // IRON RULE. buildWorld itself only runs LATER, at runtime.
  if (FM.DB && typeof FM.DB === 'object') {
    FM.DB.buildWorld = buildWorld;
  }

  /* =========================================================================
   * PUBLIC SURFACE — EXACT keys from contract.js FM.data stub.
   * ========================================================================= */
  return {
    newGame: newGame,
    generateLeague: generateLeague,
    generateTeam: generateTeam,
    generatePlayer: generatePlayer,
    randomName: randomName,
    makeFixtures: makeFixtures
  };
})();
