/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * save.js  (load #11)  —  PERSISTENCE & NEW GAME
 *
 * Mount: FM.save
 *
 * Responsibility:
 *   - serialize()/deserialize()  : lossless JSON round-trip of FM.state,
 *     including the id->object dictionaries (players, teams) and every array.
 *   - save()/load()/hasSave()/clear() : the single canonical slot at FM.SAVE_KEY.
 *   - exportData()/importData()  : portable string (for download / paste-in).
 *   - newGame(managerName, teamId): build a full world (delegates to FM.data)
 *     and initialise FM.state.
 *   - Multi-slot helpers (prompt scope): saveGame(slot)/loadGame(slot)/
 *     listSaves()/deleteSave(slot)/autosave()/getTeamsForNewGame() — these use
 *     the 'fm_save_' key prefix and never touch the canonical FM.SAVE_KEY.
 *
 * IRON RULE compliance:
 *   This IIFE body runs at LOAD time. It MUST NOT call any other FM.* module
 *   function. It only *references* FM constants (FM.SAVE_KEY, FM.VERSION,
 *   FM.factory.*, FM.setState, FM.clamp, FM.EVENTS, FM.bus). Cross-module calls
 *   (e.g. FM.data.newGame, FM.factory.makeState) happen ONLY inside functions
 *   that run later, at runtime.
 *
 * Public surface — EXACTLY the keys from the contract.js FM.save stub, plus the
 * additive helpers required by the build brief:
 *   serialize, deserialize, save, load, hasSave, clear, exportData, importData,
 *   newGame, saveGame, loadGame, listSaves, deleteSave, autosave,
 *   getTeamsForNewGame
 * =========================================================================== */
FM.save = (function () {
  'use strict';

  /* =========================================================================
   * 0. Constants (resolved lazily so we never depend on load order of values
   *    that don't yet exist; FM.SAVE_KEY / FM.VERSION come from contract.js,
   *    which is guaranteed loaded before us).
   * ========================================================================= */
  var SLOT_PREFIX = 'fm_save_';      // multi-slot key prefix (per brief)
  var SLOT_INDEX_KEY = 'fm_save_index'; // small index of known slots
  var AUTOSAVE_SLOT = 'auto';        // reserved slot name for autosave
  var ENVELOPE_VERSION = 1;          // bump if the save envelope shape changes

  // The single canonical key the rest of the engine (ui.hasSave/load) uses.
  function canonicalKey() {
    // FM.SAVE_KEY is defined in contract.js (load #1) — safe to read at runtime.
    return (typeof FM.SAVE_KEY === 'string' && FM.SAVE_KEY) || 'fm_sega_save_v1';
  }

  function gameVersion() {
    return (typeof FM.VERSION === 'string' && FM.VERSION) || '1.0.0';
  }

  /* =========================================================================
   * 1. localStorage guards — never throw at the call site; degrade gracefully
   *    (private-mode / quota / disabled storage all surface as a clean false).
   * ========================================================================= */
  function storageAvailable() {
    try {
      if (typeof localStorage === 'undefined' || localStorage === null) return false;
      var probe = '__fm_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  }

  function rawGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  function rawSet(key, val) {
    try { localStorage.setItem(key, val); return true; } catch (e) { return false; }
  }

  function rawDel(key) {
    try { localStorage.removeItem(key); return true; } catch (e) { return false; }
  }

  /* =========================================================================
   * 2. ENVELOPE — every persisted blob is wrapped so we can validate, migrate
   *    and show metadata (manager/team/season) without deserialising the whole
   *    world. The state itself lives under `.state` exactly as FM.state is
   *    shaped (id->object maps preserved natively by JSON).
   * ========================================================================= */
  function buildEnvelope(state) {
    var s = state || {};
    var myTeam = null;
    if (s.myTeamId && s.teams && s.teams[s.myTeamId]) {
      myTeam = { id: s.myTeamId, name: s.teams[s.myTeamId].name, short: s.teams[s.myTeamId].short };
    }
    return {
      _fm: true,
      env: ENVELOPE_VERSION,
      version: gameVersion(),
      savedAt: Date.now(),
      meta: {
        managerName: s.managerName || 'Gaffer',
        season: s.season != null ? s.season : 1,
        round: s.round != null ? s.round : 0,
        myTeamId: s.myTeamId || null,
        myTeam: myTeam,
        playerCount: s.players ? countKeys(s.players) : 0,
        teamCount: s.teams ? countKeys(s.teams) : 0
      },
      state: s
    };
  }

  function countKeys(obj) {
    var n = 0;
    for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) n++;
    return n;
  }

  /* =========================================================================
   * 3. SERIALIZE / DESERIALIZE  (contract surface)
   *    serialize() -> string : JSON envelope of the LIVE FM.state.
   *    deserialize(json) -> GameState : a validated, fully-shaped state object
   *      (NOT applied to FM.state — caller decides; load()/importData() apply).
   * ========================================================================= */
  function serialize() {
    var envelope = buildEnvelope(FM.state);
    // JSON natively preserves nested objects (id->Player / id->Team maps) and
    // arrays (leagues, fixtures, news, history, playerIds, lineup, attrs...).
    return JSON.stringify(envelope);
  }

  function deserialize(json) {
    if (json == null) throw new Error('[FM.save] deserialize: empty input');
    var parsed;
    if (typeof json === 'string') {
      try {
        parsed = JSON.parse(json);
      } catch (e) {
        throw new Error('[FM.save] deserialize: malformed JSON — ' + (e && e.message));
      }
    } else if (typeof json === 'object') {
      parsed = json; // tolerate an already-parsed object
    } else {
      throw new Error('[FM.save] deserialize: unsupported input type');
    }

    // Accept either an enveloped blob (preferred) or a bare GameState (legacy /
    // hand-crafted). Detect by the _fm marker / presence of .state.
    var rawState;
    if (parsed && parsed._fm === true && parsed.state && typeof parsed.state === 'object') {
      rawState = migrateEnvelope(parsed).state;
    } else if (parsed && (parsed.leagues || parsed.players || parsed.teams)) {
      rawState = parsed; // looks like a bare state
    } else {
      throw new Error('[FM.save] deserialize: unrecognised save shape');
    }

    return normaliseState(rawState);
  }

  /* Forward-migration hook for older envelope versions. Today there is a single
   * version; the switchboard keeps future-proofing explicit. */
  function migrateEnvelope(env) {
    var v = env.env != null ? env.env : 0;
    // (no historical versions yet) — pass through, clamping the marker.
    if (v > ENVELOPE_VERSION) {
      // Newer save than this build understands: best-effort, keep going but warn.
      try { if (typeof console !== 'undefined') console.warn('[FM.save] save from a newer version (' + v + '); attempting best-effort load.'); } catch (e2) {}
    }
    return env;
  }

  /* =========================================================================
   * 4. NORMALISE — pour the parsed plain-object state through FM.factory.*
   *    so EVERY documented field exists (no undefined holes if a save predates
   *    a field). This is the lossless-restore guarantee for dicts & arrays.
   *    Runs at RUNTIME only (uses FM.factory.* cross-module-safe constants).
   * ========================================================================= */
  function normaliseState(raw) {
    raw = raw || {};

    // Rebuild the players dictionary (id -> Player), each through makePlayer so
    // attrs/seasonStats/contract/history are guaranteed present & well-shaped.
    var players = {};
    if (raw.players && typeof raw.players === 'object') {
      for (var pid in raw.players) {
        if (!Object.prototype.hasOwnProperty.call(raw.players, pid)) continue;
        var rp = raw.players[pid] || {};
        var p = FM.factory.makePlayer(rp);
        // makePlayer copies known attrs only; preserve the original id verbatim.
        p.id = rp.id || pid;
        // Restore runtime-private fields the factory doesn't know about
        // (training focus + milestone bookkeeping), else they're lost on every
        // save/load round-trip and milestone news re-fires.
        if (rp._trainingFocus != null) p._trainingFocus = rp._trainingFocus;
        if (rp._milestoneGoals != null) p._milestoneGoals = rp._milestoneGoals;
        if (rp._milestoneApps != null) p._milestoneApps = rp._milestoneApps;
        // v2 additive Player fields (data.js sets these on the built world).
        // makePlayer doesn't know them, so restore explicitly like the private
        // fields above, else nat/real/youth are lost on every save/load.
        p.nat = rp.nat != null ? rp.nat : null;
        p.real = !!rp.real;
        p.youth = !!rp.youth;
        // Restore the seasonStats accumulator faithfully (makePlayer would reset
        // it if `over.seasonStats` was missing — but here it's present).
        if (rp.seasonStats) p.seasonStats = restoreSeasonStats(rp.seasonStats);
        if (Array.isArray(rp.history)) p.history = rp.history;
        players[p.id] = p;
      }
    }

    // Rebuild the teams dictionary (id -> Team), each through makeTeam so
    // finances/tactics/playerIds are well-shaped.
    var teams = {};
    if (raw.teams && typeof raw.teams === 'object') {
      for (var tid in raw.teams) {
        if (!Object.prototype.hasOwnProperty.call(raw.teams, tid)) continue;
        var rt = raw.teams[tid] || {};
        var t = FM.factory.makeTeam(rt);
        t.id = rt.id || tid;
        if (Array.isArray(rt.playerIds)) t.playerIds = rt.playerIds.slice();
        if (rt.tactics) t.tactics = restoreTactics(rt.tactics);
        if (rt.finances) t.finances = restoreFinances(rt.finances);
        // Restore runtime-private team field the factory doesn't know about.
        if (rt._trainingFocus != null) t._trainingFocus = rt._trainingFocus;
        // And the private tactics focus (restoreTactics rebuilds via factory,
        // which drops it), so re-attach after t.tactics is in place.
        if (rt.tactics && rt.tactics._focus != null && t.tactics) t.tactics._focus = rt.tactics._focus;
        teams[t.id] = t;
      }
    }

    // Rebuild leagues (array), each fixture & table row through factories.
    var leagues = [];
    if (Array.isArray(raw.leagues)) {
      for (var li = 0; li < raw.leagues.length; li++) {
        leagues.push(restoreLeague(raw.leagues[li]));
      }
    }

    // News (array), each through makeNews.
    var news = [];
    if (Array.isArray(raw.news)) {
      for (var ni = 0; ni < raw.news.length; ni++) {
        var rn = raw.news[ni] || {};
        var n = FM.factory.makeNews(rn);
        n.id = rn.id || n.id;
        news.push(n);
      }
    }

    // Assemble via makeState so top-level scalars/defaults are all present,
    // then overlay the rebuilt collections.
    var state = FM.factory.makeState({
      managerName: raw.managerName,
      myTeamId: raw.myTeamId != null ? raw.myTeamId : null,
      season: raw.season,
      round: raw.round,
      date: raw.date,
      leagues: leagues,
      players: players,
      teams: teams,
      freeAgents: Array.isArray(raw.freeAgents) ? raw.freeAgents.slice() : [],
      news: news,
      history: Array.isArray(raw.history) ? raw.history : [],
      transferWindowOpen: raw.transferWindowOpen,
      settings: restoreSettings(raw.settings),
      _seq: raw._seq
    });

    // _seq must be at least as large as any id already minted, otherwise
    // FM.nextId could collide with restored ids. Repair defensively.
    state._seq = Math.max(state._seq || 0, highestSeq(state));

    return state;
  }

  function restoreSeasonStats(rs) {
    var base = FM.factory.makeSeasonStats();
    base.apps = num(rs.apps, 0);
    base.goals = num(rs.goals, 0);
    base.assists = num(rs.assists, 0);
    base.cleanSheets = num(rs.cleanSheets, 0);
    base._ratingSum = num(rs._ratingSum, 0);
    base.avgRating = base.apps > 0 ? (base._ratingSum / base.apps) : num(rs.avgRating, 0);
    return base;
  }

  function restoreTactics(rt) {
    var t = FM.factory.makeTactics(rt);
    if (Array.isArray(rt.lineup)) t.lineup = rt.lineup.slice();
    return t;
  }

  function restoreFinances(rf) {
    return {
      balance: num(rf.balance, 0),
      wageBudget: num(rf.wageBudget, 0),
      transferBudget: num(rf.transferBudget, 0)
    };
  }

  function restoreSettings(rs) {
    rs = rs || {};
    return {
      seed: rs.seed != null ? (rs.seed >>> 0) : 12345,
      sound: rs.sound != null ? !!rs.sound : true,
      fastMatch: rs.fastMatch != null ? !!rs.fastMatch : false,
      difficulty: rs.difficulty || 'normal',
      // v2: UI language (en/zh). Persist verbatim if it's a known language,
      // else fall back to the engine default so a stale/garbled value can't
      // wedge i18n. FM.LANGS / FM.DEFAULT_LANG come from contract.js (load #1).
      lang: normaliseLang(rs.lang),
      // v2: DB league id this world was built from (null for legacy procedural
      // worlds). Lets a save remember which real league it started in.
      leagueId: rs.leagueId != null ? rs.leagueId : null
    };
  }

  /* Coerce a persisted lang to a known FM.LANGS code, else FM.DEFAULT_LANG. */
  function normaliseLang(lang) {
    var dflt = (typeof FM.DEFAULT_LANG === 'string' && FM.DEFAULT_LANG) || 'en';
    if (lang == null) return dflt;
    var langs = Array.isArray(FM.LANGS) ? FM.LANGS : ['en', 'zh'];
    return langs.indexOf(lang) !== -1 ? lang : dflt;
  }

  function restoreLeague(rl) {
    rl = rl || {};
    var lg = FM.factory.makeLeague({
      id: rl.id,
      name: rl.name,
      tier: rl.tier,
      teamIds: Array.isArray(rl.teamIds) ? rl.teamIds.slice() : [],
      season: rl.season
    });

    // Fixtures — preserve each fixture and its embedded MatchResult (if played).
    lg.fixtures = [];
    if (Array.isArray(rl.fixtures)) {
      for (var i = 0; i < rl.fixtures.length; i++) {
        var rf = rl.fixtures[i] || {};
        var fx = FM.factory.makeFixture({
          round: rf.round,
          homeId: rf.homeId,
          awayId: rf.awayId,
          played: rf.played
        });
        fx.result = rf.result ? restoreMatchResult(rf.result) : null;
        lg.fixtures.push(fx);
      }
    }

    // Table — each row through makeTableRow then overlaid.
    lg.table = [];
    if (Array.isArray(rl.table)) {
      for (var j = 0; j < rl.table.length; j++) {
        var rr = rl.table[j] || {};
        var row = FM.factory.makeTableRow(rr.teamId);
        row.played = num(rr.played, 0);
        row.won = num(rr.won, 0);
        row.drawn = num(rr.drawn, 0);
        row.lost = num(rr.lost, 0);
        row.gf = num(rr.gf, 0);
        row.ga = num(rr.ga, 0);
        row.gd = rr.gd != null ? num(rr.gd, 0) : (row.gf - row.ga);
        row.points = num(rr.points, 0);
        lg.table.push(row);
      }
    }
    return lg;
  }

  function restoreMatchResult(rmr) {
    var mr = FM.factory.makeMatchResult(rmr.homeId, rmr.awayId);
    mr.homeGoals = num(rmr.homeGoals, 0);
    mr.awayGoals = num(rmr.awayGoals, 0);
    if (rmr.stats) {
      mr.stats.home = restoreStatsSide(rmr.stats.home);
      mr.stats.away = restoreStatsSide(rmr.stats.away);
    }
    mr.scorers = Array.isArray(rmr.scorers) ? rmr.scorers.map(restoreScorer) : [];
    mr.playerRatings = (rmr.playerRatings && typeof rmr.playerRatings === 'object')
      ? shallowNumberMap(rmr.playerRatings) : {};
    mr.mom = rmr.mom != null ? rmr.mom : null;
    return mr;
  }

  function restoreStatsSide(rs) {
    var side = FM.factory.makeMatchStatsSide();
    if (!rs) return side;
    side.shots = num(rs.shots, 0);
    side.onTarget = num(rs.onTarget, 0);
    side.possession = num(rs.possession, 50);
    side.corners = num(rs.corners, 0);
    side.fouls = num(rs.fouls, 0);
    return side;
  }

  function restoreScorer(s) {
    s = s || {};
    return {
      playerId: s.playerId,
      team: s.team === 'away' ? 'away' : 'home',
      minute: num(s.minute, 0),
      assistId: s.assistId != null ? s.assistId : null
    };
  }

  function shallowNumberMap(obj) {
    var out = {};
    for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = num(obj[k], 0);
    return out;
  }

  /* Find the largest numeric suffix among all minted ids so _seq won't collide.
   * Ids look like 'p_123', 't_4', 'lg_2', 'n_77' (prefix '_' + FM.state._seq). */
  function highestSeq(state) {
    var max = 0;
    function scanIds(container) {
      for (var key in container) {
        if (!Object.prototype.hasOwnProperty.call(container, key)) continue;
        var n = suffixNum(key);
        if (n > max) max = n;
        var obj = container[key];
        if (obj && obj.id) { var m = suffixNum(obj.id); if (m > max) max = m; }
      }
    }
    if (state.players) scanIds(state.players);
    if (state.teams) scanIds(state.teams);
    if (Array.isArray(state.leagues)) {
      state.leagues.forEach(function (lg) { if (lg && lg.id) { var m = suffixNum(lg.id); if (m > max) max = m; } });
    }
    if (Array.isArray(state.news)) {
      state.news.forEach(function (n) { if (n && n.id) { var m = suffixNum(n.id); if (m > max) max = m; } });
    }
    return max;
  }

  function suffixNum(id) {
    if (typeof id !== 'string') return 0;
    var idx = id.lastIndexOf('_');
    if (idx < 0) return 0;
    var n = parseInt(id.slice(idx + 1), 10);
    return isFinite(n) ? n : 0;
  }

  function num(v, dflt) {
    var n = Number(v);
    return isFinite(n) ? n : dflt;
  }

  /* Apply a fully-normalised state to the LIVE singleton WITHOUT reassigning
   * FM.state (other modules hold the reference) — exactly per contract §0.5. */
  function applyState(state) {
    FM.setState(state);
    emit(FM.EVENTS && FM.EVENTS.STATE_CHANGED, FM.state);
    return FM.state;
  }

  function emit(evtName, payload) {
    if (!evtName) return;
    try { if (FM.bus && typeof FM.bus.emit === 'function') FM.bus.emit(evtName, payload); } catch (e) {}
  }

  /* =========================================================================
   * 5. CANONICAL SLOT  (contract surface): save / load / hasSave / clear
   *    Backed by FM.SAVE_KEY — the key ui.js checks to decide title vs continue.
   * ========================================================================= */
  function save() {
    if (!storageAvailable()) return false;
    var ok = rawSet(canonicalKey(), serialize());
    if (ok) emit(FM.EVENTS && FM.EVENTS.STATE_CHANGED, FM.state);
    return ok;
  }

  function load() {
    if (!storageAvailable()) return false;
    var blob = rawGet(canonicalKey());
    if (blob == null || blob === '') return false;
    var state;
    try {
      state = deserialize(blob);
    } catch (e) {
      try { if (typeof console !== 'undefined') console.warn('[FM.save] load failed: ' + (e && e.message)); } catch (e2) {}
      return false;
    }
    applyState(state);
    return true;
  }

  function hasSave() {
    if (!storageAvailable()) return false;
    var blob = rawGet(canonicalKey());
    return blob != null && blob !== '';
  }

  function clear() {
    rawDel(canonicalKey());
  }

  /* =========================================================================
   * 6. EXPORT / IMPORT  (contract surface)
   *    exportData() -> string : portable, line-wrapped, prefixed blob the user
   *      can copy or download. We base64-encode so it survives copy/paste and
   *      can't be mistaken for editable JSON in a text field.
   *    importData(data) -> boolean : accept either our prefixed/base64 form OR
   *      raw JSON, restore into FM.state.
   * ========================================================================= */
  var EXPORT_PREFIX = 'FMSV1:'; // FM SaVe v1 marker on exported strings

  function exportData() {
    var json = serialize();
    var encoded = b64encode(json);
    return EXPORT_PREFIX + encoded;
  }

  function importData(data) {
    if (data == null) return false;
    var text = String(data).trim();
    if (text === '') return false;

    var json = null;
    if (text.indexOf(EXPORT_PREFIX) === 0) {
      var payload = text.slice(EXPORT_PREFIX.length).replace(/\s+/g, '');
      json = b64decode(payload);
      if (json == null) return false;
    } else if (text.charAt(0) === '{') {
      // raw JSON pasted directly
      json = text;
    } else {
      // last resort: maybe a bare base64 blob without our prefix
      json = b64decode(text.replace(/\s+/g, ''));
      if (json == null) return false;
    }

    var state;
    try {
      state = deserialize(json);
    } catch (e) {
      try { if (typeof console !== 'undefined') console.warn('[FM.save] importData failed: ' + (e && e.message)); } catch (e2) {}
      return false;
    }
    applyState(state);
    return true;
  }

  /* Unicode-safe base64 (handles player names with non-ASCII chars). */
  function b64encode(str) {
    try {
      if (typeof btoa === 'function') {
        return btoa(unescape(encodeURIComponent(str)));
      }
    } catch (e) {}
    // Fallback: return raw (still importable via the JSON branch).
    return str;
  }

  function b64decode(b64) {
    try {
      if (typeof atob === 'function') {
        return decodeURIComponent(escape(atob(b64)));
      }
    } catch (e) {
      // Not valid base64 — caller will treat as failure.
      return null;
    }
    return null;
  }

  /* =========================================================================
   * 7. NEW GAME  (brief surface): newGame(managerName, teamId)
   *    Delegates world generation to FM.data.newGame (RUNTIME cross-module call
   *    — legal, because this function runs after load). Then writes the
   *    canonical autosave so a fresh game is immediately "continuable".
   * ========================================================================= */
  function newGame(managerName, teamId) {
    if (!FM.data || typeof FM.data.newGame !== 'function') {
      throw new Error('[FM.save] newGame: FM.data.newGame unavailable (load order broken)');
    }
    var state = FM.data.newGame({
      managerName: managerName || 'Gaffer',
      myTeamId: teamId || undefined
    });
    // data.newGame already wrote into FM.state via FM.setState; persist it so a
    // brand-new game survives a reload and ui sees hasSave()===true.
    save();
    emit(FM.EVENTS && FM.EVENTS.STATE_CHANGED, FM.state);
    return state;
  }

  /* =========================================================================
   * 8. TEAM PICKER  (brief surface): getTeamsForNewGame()
   *    To choose a club at new-game time we need a world to choose from. If no
   *    world exists yet (fresh page), we generate a TEMPORARY one to read the
   *    team list, then DISCARD it (restore a blank state) so the real newGame()
   *    seeds cleanly afterwards.
   *
   *    Returns a lightweight, render-ready list (no live object references):
   *      [{ id, name, short, color1, color2, reputation, tier, leagueName }]
   *    sorted by tier asc then reputation desc (strongest top-flight first).
   * ========================================================================= */
  function getTeamsForNewGame() {
    var generatedTemp = false;

    // Need a populated world to read from.
    if (!hasPopulatedWorld()) {
      if (FM.data && typeof FM.data.newGame === 'function') {
        FM.data.newGame({ managerName: '__picker__' });
        generatedTemp = true;
      } else {
        return [];
      }
    }

    var rows = buildTeamRows();

    // If we fabricated a world purely to enumerate teams, wipe it back to blank
    // so the caller's eventual newGame() starts from a clean slate.
    if (generatedTemp) {
      applyState(FM.factory.makeState());
    }

    return rows;
  }

  function hasPopulatedWorld() {
    var s = FM.state;
    if (!s || !s.teams) return false;
    return countKeys(s.teams) > 0 && Array.isArray(s.leagues) && s.leagues.length > 0;
  }

  function buildTeamRows() {
    var s = FM.state;
    var leagueName = {};
    var leagueTier = {};
    if (Array.isArray(s.leagues)) {
      s.leagues.forEach(function (lg) {
        if (!lg) return;
        (lg.teamIds || []).forEach(function (tid) {
          leagueName[tid] = lg.name;
          leagueTier[tid] = lg.tier;
        });
      });
    }

    var rows = [];
    for (var tid in s.teams) {
      if (!Object.prototype.hasOwnProperty.call(s.teams, tid)) continue;
      var t = s.teams[tid];
      if (!t) continue;
      rows.push({
        id: t.id,
        name: t.name,
        short: t.short,
        color1: t.color1,
        color2: t.color2,
        reputation: t.reputation,
        tier: leagueTier[tid] != null ? leagueTier[tid] : (t.leagueId ? tierOfLeague(t.leagueId) : 99),
        leagueName: leagueName[tid] || ''
      });
    }

    rows.sort(function (a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;       // top flight first
      if (b.reputation !== a.reputation) return b.reputation - a.reputation; // strongest first
      return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
    });
    return rows;
  }

  function tierOfLeague(leagueId) {
    var lgs = FM.state.leagues || [];
    for (var i = 0; i < lgs.length; i++) {
      if (lgs[i] && lgs[i].id === leagueId) return lgs[i].tier;
    }
    return 99;
  }

  /* =========================================================================
   * 9. MULTI-SLOT  (brief surface): saveGame / loadGame / listSaves /
   *    deleteSave / autosave. Keyed by SLOT_PREFIX, fully independent of the
   *    canonical FM.SAVE_KEY slot. An index of known slot names is kept in
   *    SLOT_INDEX_KEY so listSaves() works even where Object.keys(localStorage)
   *    enumeration is awkward; we also fall back to scanning localStorage.
   * ========================================================================= */
  function slotKey(slot) {
    return SLOT_PREFIX + sanitizeSlot(slot);
  }

  function sanitizeSlot(slot) {
    var s = (slot == null || slot === '') ? '1' : String(slot);
    // keep it filesystem/key friendly
    return s.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 32) || '1';
  }

  function saveGame(slot) {
    if (!storageAvailable()) return false;
    var key = slotKey(slot);
    var ok = rawSet(key, serialize());
    if (ok) {
      indexAdd(sanitizeSlot(slot));
      emit(FM.EVENTS && FM.EVENTS.STATE_CHANGED, FM.state);
    }
    return ok;
  }

  function loadGame(slot) {
    if (!storageAvailable()) return false;
    var blob = rawGet(slotKey(slot));
    if (blob == null || blob === '') return false;
    var state;
    try {
      state = deserialize(blob);
    } catch (e) {
      try { if (typeof console !== 'undefined') console.warn('[FM.save] loadGame failed: ' + (e && e.message)); } catch (e2) {}
      return false;
    }
    applyState(state);
    return true;
  }

  function deleteSave(slot) {
    var name = sanitizeSlot(slot);
    rawDel(SLOT_PREFIX + name);
    indexRemove(name);
  }

  /* Autosave to the reserved 'auto' slot AND refresh the canonical slot so the
   * "Continue" entry on the title screen always points at the latest play. */
  function autosave() {
    if (!storageAvailable()) return false;
    var blob = serialize();
    var ok1 = rawSet(slotKey(AUTOSAVE_SLOT), blob);
    if (ok1) indexAdd(AUTOSAVE_SLOT);
    var ok2 = rawSet(canonicalKey(), blob);
    return ok1 || ok2;
  }

  /* listSaves() -> [{ slot, key, savedAt, version, meta:{...} }] sorted newest
   * first. Reads each blob's envelope header only (cheap metadata). */
  function listSaves() {
    if (!storageAvailable()) return [];

    var names = collectSlotNames();
    var out = [];
    names.forEach(function (name) {
      var key = SLOT_PREFIX + name;
      var blob = rawGet(key);
      if (blob == null || blob === '') return;
      var header = readEnvelopeHeader(blob);
      out.push({
        slot: name,
        key: key,
        savedAt: header ? header.savedAt : 0,
        version: header ? header.version : '?',
        meta: header ? header.meta : null
      });
    });

    out.sort(function (a, b) { return (b.savedAt || 0) - (a.savedAt || 0); });
    return out;
  }

  /* Header-only parse: validates structure without rebuilding the world. */
  function readEnvelopeHeader(blob) {
    var parsed;
    try { parsed = JSON.parse(blob); } catch (e) { return null; }
    if (parsed && parsed._fm === true) {
      return { savedAt: parsed.savedAt || 0, version: parsed.version || '?', meta: parsed.meta || null };
    }
    // Bare-state legacy blob: synthesise a minimal header.
    if (parsed && (parsed.players || parsed.teams || parsed.leagues)) {
      return {
        savedAt: 0,
        version: '?',
        meta: {
          managerName: parsed.managerName || 'Gaffer',
          season: parsed.season != null ? parsed.season : 1,
          round: parsed.round != null ? parsed.round : 0,
          myTeamId: parsed.myTeamId || null
        }
      };
    }
    return null;
  }

  /* ---- slot index bookkeeping ------------------------------------------- */
  function readIndex() {
    var raw = rawGet(SLOT_INDEX_KEY);
    if (!raw) return [];
    try {
      var arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function writeIndex(arr) {
    rawSet(SLOT_INDEX_KEY, JSON.stringify(arr));
  }

  function indexAdd(name) {
    var arr = readIndex();
    if (arr.indexOf(name) === -1) { arr.push(name); writeIndex(arr); }
  }

  function indexRemove(name) {
    var arr = readIndex().filter(function (n) { return n !== name; });
    writeIndex(arr);
  }

  /* Union of the maintained index and a live scan of localStorage keys, so a
   * save written by an older build (no index) still shows up. */
  function collectSlotNames() {
    var set = {};
    readIndex().forEach(function (n) { set[n] = true; });
    try {
      if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.length === 'number') {
        for (var i = 0; i < localStorage.length; i++) {
          var key = localStorage.key(i);
          if (key && key.indexOf(SLOT_PREFIX) === 0 && key !== SLOT_INDEX_KEY) {
            set[key.slice(SLOT_PREFIX.length)] = true;
          }
        }
      }
    } catch (e) {}
    var names = [];
    for (var k in set) if (Object.prototype.hasOwnProperty.call(set, k)) names.push(k);
    return names;
  }

  /* =========================================================================
   * 9.5 WORLD DB IMPORT / EXPORT  (v2 — world catalogue, NOT a save game)
   *
   *    exportWorld() -> string : the user's world DEFINITION as JSON. Prefers the
   *      registered FM.DB catalogue (FM.DB.exportJSON — leagues + nations) so a
   *      hand-edited / imported world round-trips. Falls back to a snapshot of the
   *      currently-built world (leagues + teams + players from FM.state) when the
   *      DB is empty or unavailable (e.g. db-*.js stripped from the build), so the
   *      caller always gets a non-empty, re-importable blob describing the world.
   *
   *    importWorld(jsonStr) -> boolean : parse a blob produced by exportWorld (or
   *      a hand-authored FM.DB catalogue) and OVERWRITE the FM.DB registry so the
   *      NEXT newGame builds from it. Returns false (never throws) on any parse /
   *      shape / unavailability failure. Does NOT mutate the live FM.state save —
   *      a world swap only takes effect on the next newGame (per contract §6.3:
   *      "Saves themselves do NOT embed the catalogue").
   *
   *    These wrap FM.DB.exportJSON / FM.DB.importJSON at RUNTIME (legal: not a
   *    load-time cross-module call). The marker fields let importWorld accept BOTH
   *    a DB catalogue ({_fmdb,leagues,nations}) and a state-snapshot fallback
   *    ({_fmworld,leagues,teams,players}).
   * ========================================================================= */
  var WORLD_MARKER = '_fmworld'; // marks the state-snapshot fallback shape

  function exportWorld() {
    // Preferred: the registered DB catalogue (survives hand-edits / prior import).
    if (FM.DB && typeof FM.DB.exportJSON === 'function') {
      var hasLeagues = false;
      try {
        var lgs = (typeof FM.DB.leagues === 'function') ? FM.DB.leagues() : null;
        hasLeagues = Array.isArray(lgs) && lgs.length > 0;
      } catch (e) { hasLeagues = false; }
      if (hasLeagues) {
        try { return FM.DB.exportJSON(); } catch (e2) { /* fall through to snapshot */ }
      }
    }
    // Fallback: snapshot the currently-built world from the live FM.state so the
    // export is never empty even without a registered DB.
    return JSON.stringify(snapshotWorld(FM.state));
  }

  /* Build a re-importable snapshot of the live world (the leagues + the teams &
   * players they reference). This is the world DEFINITION, not a save — match
   * results / form / fitness are intentionally NOT included. */
  function snapshotWorld(state) {
    var s = state || {};
    var leagues = Array.isArray(s.leagues) ? s.leagues : [];
    var teamIds = {};
    leagues.forEach(function (lg) {
      if (lg && Array.isArray(lg.teamIds)) lg.teamIds.forEach(function (id) { teamIds[id] = true; });
    });
    var teams = {};
    var playerIds = {};
    for (var tid in teamIds) {
      if (!Object.prototype.hasOwnProperty.call(teamIds, tid)) continue;
      var t = s.teams && s.teams[tid];
      if (!t) continue;
      teams[tid] = t;
      (t.playerIds || []).forEach(function (pid) { playerIds[pid] = true; });
    }
    var players = {};
    for (var pid in playerIds) {
      if (!Object.prototype.hasOwnProperty.call(playerIds, pid)) continue;
      if (s.players && s.players[pid]) players[pid] = s.players[pid];
    }
    var out = {};
    out[WORLD_MARKER] = true;
    out.dbVersion = (typeof FM.DB_VERSION === 'number') ? FM.DB_VERSION : 1;
    out.exportedAt = Date.now();
    // include the structural leagues + the teams/players they reference
    out.leagues = leagues;
    out.teams = teams;
    out.players = players;
    return out;
  }

  function importWorld(jsonStr) {
    if (jsonStr == null) return false;
    var parsed;
    try {
      parsed = (typeof jsonStr === 'string') ? JSON.parse(jsonStr) : jsonStr;
    } catch (e) {
      try { if (typeof console !== 'undefined') console.warn('[FM.save] importWorld: malformed JSON — ' + (e && e.message)); } catch (e2) {}
      return false;
    }
    if (!parsed || typeof parsed !== 'object') return false;

    // DB catalogue shape ({_fmdb,leagues:[DBLeaguePayload],nations:[...]}) OR a
    // bare {leagues,nations} blob → hand to FM.DB.importJSON with replace so a
    // user-edited world OVERWRITES the inlined defaults for the next newGame.
    var looksLikeCatalogue =
      parsed._fmdb === true ||
      (Array.isArray(parsed.leagues) && parsed.leagues.length > 0 &&
       parsed.leagues[0] && Array.isArray(parsed.leagues[0].clubs));
    if (looksLikeCatalogue) {
      if (!FM.DB || typeof FM.DB.importJSON !== 'function') return false;
      var res;
      try {
        res = FM.DB.importJSON(parsed, { replace: true });
      } catch (e3) {
        try { if (typeof console !== 'undefined') console.warn('[FM.save] importWorld: FM.DB.importJSON threw — ' + (e3 && e3.message)); } catch (e4) {}
        return false;
      }
      return !!(res && res.ok);
    }

    // State-snapshot fallback shape ({_fmworld,leagues,teams,players}) produced by
    // snapshotWorld when no DB was registered. We can't feed this to FM.DB (it has
    // no DBClub/DBPlayer schema), but we CAN apply it as a fresh world definition
    // by normalising it onto the live state so the next save captures it. Only
    // accept it when it actually carries a populated world.
    if (parsed[WORLD_MARKER] === true && parsed.teams && parsed.players) {
      var hasTeams = countKeys(parsed.teams) > 0;
      var hasPlayers = countKeys(parsed.players) > 0;
      if (!hasTeams || !hasPlayers) return false;
      var state;
      try {
        state = normaliseState(parsed); // reuses the save normaliser (lossless shape)
      } catch (e5) {
        try { if (typeof console !== 'undefined') console.warn('[FM.save] importWorld: normalise failed — ' + (e5 && e5.message)); } catch (e6) {}
        return false;
      }
      applyState(state);
      return true;
    }

    return false;
  }

  /* =========================================================================
   * 10. PUBLIC SURFACE
   *    First 8 keys = EXACT contract.js FM.save stub (load-bearing for ui.js).
   *    Remaining keys = additive helpers required by the build brief + v2 world.
   * ========================================================================= */
  return {
    // --- contract.js canonical surface (byte-for-byte) ---
    serialize: serialize,
    deserialize: deserialize,
    save: save,
    load: load,
    hasSave: hasSave,
    clear: clear,
    exportData: exportData,
    importData: importData,
    // --- build-brief additive surface ---
    newGame: newGame,
    saveGame: saveGame,
    loadGame: loadGame,
    listSaves: listSaves,
    deleteSave: deleteSave,
    autosave: autosave,
    getTeamsForNewGame: getTeamsForNewGame,
    // --- v2 world DB import/export (catalogue, not a save game) ---
    exportWorld: exportWorld,
    importWorld: importWorld
  };
})();
