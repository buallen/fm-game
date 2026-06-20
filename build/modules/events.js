/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * events.js  (load #10)  —  News & Event engine. Mounts at FM.events.
 *
 * Responsibilities (per architecture contract §5 events.js + module brief):
 *   - News feed maintenance: pushNews(over) appends to FM.state.news and emits
 *     FM.EVENTS.NEWS_ADDED; markRead(id?) marks one or all read.
 *   - Match / season news generation: match reports (resultNews), transfers,
 *     injuries, milestones, board expectations & verdicts, media talking points,
 *     awards, season start/end bulletins.
 *   - Random story events (weeklyRoll / generateWeeklyEvents) — some carrying a
 *     player two-way CHOICE whose outcomes mutate morale / finances / players.
 *   - Squad & player morale evolution from results and events (applyResultMorale,
 *     decayMorale).
 *   - generateWeeklyEvents(state) for the main loop.
 *
 * IRON RULE obeyed: the IIFE body (runs at load) calls NO other FM.* module
 * function. It only *references* FM constants/factories. Every cross-module
 * touch happens inside functions invoked later, at runtime. Determinism uses
 * FM.makeRng seeded from state — never Math.random for anything that is saved.
 * =========================================================================== */
FM.events = (function () {
  'use strict';

  /* =======================================================================
   * 0. Small internal helpers (pure; safe at load time — no FM.* calls).
   * ======================================================================= */

  /** Safe live-state accessor (read at runtime, never cached at load). */
  function S() { return FM.state; }

  /** Pick a deterministic element from arr using rng in [0,1). */
  function pick(rng, arr) {
    if (!arr || !arr.length) return undefined;
    return arr[Math.floor(rng() * arr.length) % arr.length];
  }

  /** Integer in [lo, hi] inclusive using rng. */
  function randInt(rng, lo, hi) {
    if (hi < lo) { var t = lo; lo = hi; hi = t; }
    return lo + Math.floor(rng() * (hi - lo + 1));
  }

  /** rng() < p chance gate. */
  function chance(rng, p) { return rng() < p; }

  /** Shallow array copy with up to n random distinct elements. */
  function sample(rng, arr, n) {
    var src = arr.slice(), out = [];
    while (src.length && out.length < n) {
      out.push(src.splice(Math.floor(rng() * src.length), 1)[0]);
    }
    return out;
  }

  /**
   * Build a reproducible RNG keyed to the current game moment + a salt string.
   * Uses FM.makeRng + FM.hashStr (both defined in contract.js — pure utils,
   * NOT module functions, so referencing them is allowed; we still only CALL
   * them inside runtime functions).
   */
  function rngFor(salt) {
    var st = S();
    var seedBase = (st.settings && st.settings.seed) || 12345;
    var key = seedBase + '|' + (st.season || 1) + '|' + (st.round || 0) +
              '|' + (st._seq || 0) + '|' + String(salt || '');
    return FM.makeRng(FM.hashStr(key));
  }

  /** Format a credits integer for news bodies (no decimals, thousands sep). */
  function money(v) {
    v = Math.round(v || 0);
    var neg = v < 0; v = Math.abs(v);
    var s = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-' : '') + s + ' cr';
  }

  /** Look up a player object safely. */
  function getPlayer(id) {
    var p = S().players;
    return (p && p[id]) || null;
  }

  /** Look up a team object safely. */
  function getTeam(id) {
    var t = S().teams;
    return (t && t[id]) || null;
  }

  /** Display name for a player id (fallback to a placeholder). */
  function playerName(id) {
    var p = getPlayer(id);
    return p ? p.name : 'A player';
  }

  /** Display name for a team id. */
  function teamName(id) {
    var t = getTeam(id);
    return t ? t.name : 'A club';
  }

  /** Short 3-letter tag for a team id. */
  function teamShort(id) {
    var t = getTeam(id);
    return t ? t.short : '???';
  }

  /** Is this the human-managed team? */
  function isMyTeam(teamId) {
    return !!teamId && teamId === S().myTeamId;
  }

  /** Clamp a morale/fitness style 0..100 value. */
  function clamp100(v) { return FM.clamp(v, 0, 100); }

  /**
   * Get all player objects belonging to the human-managed team.
   * @param {GameState} st
   * @returns {Array}
   */
  function getMyPlayers(st) {
    var team = st.teams[st.myTeamId];
    if (!team) return [];
    return (team.playerIds || []).map(function (id) { return st.players[id]; }).filter(Boolean);
  }

  /* =======================================================================
   * 1. NEWS FEED CORE
   * ======================================================================= */

  /**
   * Push a news item onto FM.state.news and emit FM.EVENTS.NEWS_ADDED.
   * Accepts an `over` partial shaped per FM.factory.makeNews / NewsItem.
   * The `type` is validated against FM.NEWS_TYPES; unknown types fall back to
   * 'random' so we never poison the feed with an illegal enum.
   * @param {Object} over
   * @returns {NewsItem}
   */
  function pushNews(over) {
    over = over || {};
    if (over.type && FM.NEWS_TYPES.indexOf(over.type) === -1) {
      // Keep the enum clean — coerce unknown types.
      over = shallowAssign({}, over);
      over.type = 'random';
    }
    var item = FM.factory.makeNews(over);
    var st = S();
    if (!Array.isArray(st.news)) st.news = [];
    st.news.push(item); // newest last (per GameState contract)
    // Keep the feed from growing without bound across many seasons.
    if (st.news.length > NEWS_FEED_CAP) {
      st.news.splice(0, st.news.length - NEWS_FEED_CAP);
    }
    FM.bus.emit(FM.EVENTS.NEWS_ADDED, item);
    return item;
  }

  /** Hard cap on the persisted news feed length (oldest trimmed first). */
  var NEWS_FEED_CAP = 240;

  /** Minimal Object.assign shim (no external deps, ES5-safe). */
  function shallowAssign(target) {
    for (var i = 1; i < arguments.length; i++) {
      var src = arguments[i];
      if (!src) continue;
      for (var k in src) if (Object.prototype.hasOwnProperty.call(src, k)) target[k] = src[k];
    }
    return target;
  }

  /**
   * Mark news read. With no id, mark ALL items read; with an id, just that one.
   * @param {?string} id
   * @returns {void}
   */
  function markRead(id) {
    var news = S().news;
    if (!Array.isArray(news)) return;
    if (id == null) {
      for (var i = 0; i < news.length; i++) news[i].read = true;
      return;
    }
    for (var j = 0; j < news.length; j++) {
      if (news[j].id === id) { news[j].read = true; return; }
    }
  }

  /** Count of unread items (handy for UI badges). */
  function unreadCount() {
    var news = S().news, c = 0;
    if (!Array.isArray(news)) return 0;
    for (var i = 0; i < news.length; i++) if (!news[i].read) c++;
    return c;
  }

  /** Return the latest N news items (newest first), optionally filtered by type. */
  function recentNews(n, type) {
    var news = S().news;
    if (!Array.isArray(news)) return [];
    var out = [];
    for (var i = news.length - 1; i >= 0 && out.length < (n || 20); i--) {
      if (!type || news[i].type === type) out.push(news[i]);
    }
    return out;
  }

  /* =======================================================================
   * 2. MATCH-REPORT NEWS  (resultNews)
   * ======================================================================= */

  /** Decide whether the human team won / drew / lost a given result. */
  function myOutcome(r) {
    var my = S().myTeamId;
    if (!my || (r.homeId !== my && r.awayId !== my)) return null;
    var isHome = r.homeId === my;
    var mine = isHome ? r.homeGoals : r.awayGoals;
    var theirs = isHome ? r.awayGoals : r.homeGoals;
    if (mine > theirs) return 'win';
    if (mine < theirs) return 'loss';
    return 'draw';
  }

  /** Build a compact scorer line "Smith 23', Jones 67'" for one side. */
  function scorerLine(r, side) {
    if (!r.scorers || !r.scorers.length) return '';
    var parts = [];
    for (var i = 0; i < r.scorers.length; i++) {
      var sc = r.scorers[i];
      if (sc.team !== side) continue;
      parts.push(playerName(sc.playerId) + ' ' + (sc.minute || 0) + "'");
    }
    return parts.join(', ');
  }

  var REPORT_VERBS = {
    bigWin:  ['demolish', 'thrash', 'crush', 'overrun', 'dismantle'],
    win:     ['edge', 'see off', 'overcome', 'beat', 'get past'],
    draw:    ['share the spoils with', 'are held by', 'play out a draw with', 'cancel out'],
    loss:    ['fall to', 'slip up against', 'are beaten by', 'lose out to'],
    bigLoss: ['are hammered by', 'collapse against', 'are humbled by', 'are crushed by']
  };

  /** Choose a flavour bucket key from a goal margin (positive = home better). */
  function marginBucket(margin) {
    if (margin >= 3) return 'bigWin';
    if (margin >= 1) return 'win';
    if (margin === 0) return 'draw';
    if (margin <= -3) return 'bigLoss';
    return 'loss';
  }

  /**
   * Build a 'result' NewsItem from a MatchResult. Phrased from the human team's
   * perspective when they featured; otherwise a neutral league bulletin.
   * Reproducible: flavour text is chosen via a per-match seeded rng.
   * @param {MatchResult} r
   * @returns {NewsItem}
   */
  function resultNews(r) {
    if (!r) return pushNews({ type: 'result', title: 'Match abandoned', body: 'No result was recorded.' });

    var rng = rngFor('result|' + r.homeId + '|' + r.awayId + '|' + (r.homeGoals) + '-' + (r.awayGoals));
    var hN = teamName(r.homeId), aN = teamName(r.awayId);
    var hS = teamShort(r.homeId), aS = teamShort(r.awayId);
    var scoreStr = hS + ' ' + r.homeGoals + ' - ' + r.awayGoals + ' ' + aS;

    var my = S().myTeamId;
    var involvesMe = my && (r.homeId === my || r.awayId === my);
    var title, body, verbBucket;

    if (involvesMe) {
      var isHome = r.homeId === my;
      var margin = isHome ? (r.homeGoals - r.awayGoals) : (r.awayGoals - r.homeGoals);
      verbBucket = marginBucket(margin);
      var meN = isHome ? hN : aN;
      var oppN = isHome ? aN : hN;
      var verb = pick(rng, REPORT_VERBS[verbBucket]) || 'play';
      if (verbBucket === 'draw') {
        title = meN + ' ' + verb + ' ' + oppN;
      } else {
        title = meN + ' ' + verb + ' ' + oppN;
      }
    } else {
      verbBucket = marginBucket(r.homeGoals - r.awayGoals);
      var nv = pick(rng, REPORT_VERBS[verbBucket]) || 'play';
      title = (verbBucket === 'draw')
        ? hN + ' ' + nv + ' ' + aN
        : hN + ' ' + nv + ' ' + aN;
    }

    // Body: scoreline, scorers, headline stats.
    var lines = [];
    lines.push(scoreStr + '.');
    var hsc = scorerLine(r, 'home');
    var asc = scorerLine(r, 'away');
    if (hsc) lines.push(hS + ': ' + hsc + '.');
    if (asc) lines.push(aS + ': ' + asc + '.');
    if (r.stats && r.stats.home) {
      lines.push('Possession ' + Math.round(r.stats.home.possession) + '% - ' +
                 Math.round(r.stats.away.possession) + '%, shots ' +
                 r.stats.home.shots + '-' + r.stats.away.shots +
                 ' (on target ' + r.stats.home.onTarget + '-' + r.stats.away.onTarget + ').');
    }
    if (r.mom) lines.push('Man of the match: ' + playerName(r.mom) + '.');

    body = lines.join(' ');

    return pushNews({
      type: 'result',
      title: title,
      body: body,
      meta: {
        homeId: r.homeId, awayId: r.awayId,
        homeGoals: r.homeGoals, awayGoals: r.awayGoals,
        mom: r.mom || null, outcome: involvesMe ? myOutcome(r) : null
      }
    });
  }

  /* =======================================================================
   * 3. MORALE EVOLUTION
   * ======================================================================= */

  /**
   * Apply morale deltas to every player of both teams after a result, using the
   * MORALE_WIN/DRAW/LOSS tuning knobs. Players who actually appeared get the
   * full swing; bench/unused players get a damped share. Scorers & MoM get a
   * small extra lift. Reproducible per match.
   * @param {MatchResult} r
   * @returns {void}
   */
  function applyResultMorale(r) {
    if (!r) return;
    var T = FM.TUNING;
    var deltaFor = { win: T.MORALE_WIN, draw: T.MORALE_DRAW, loss: T.MORALE_LOSS };

    function sideOutcome(goalsFor, goalsAgainst) {
      if (goalsFor > goalsAgainst) return 'win';
      if (goalsFor < goalsAgainst) return 'loss';
      return 'draw';
    }

    var homeOutcome = sideOutcome(r.homeGoals, r.awayGoals);
    var awayOutcome = sideOutcome(r.awayGoals, r.homeGoals);

    // Set of ids who played (have a rating) gets full delta; others damped.
    var played = r.playerRatings || {};
    var scorerSet = {};
    if (r.scorers) for (var s = 0; s < r.scorers.length; s++) {
      scorerSet[r.scorers[s].playerId] = true;
      if (r.scorers[s].assistId) scorerSet[r.scorers[s].assistId] = true;
    }

    function applyTeam(teamId, outcome) {
      var team = getTeam(teamId);
      if (!team || !team.playerIds) return;
      var base = deltaFor[outcome] || 0;
      for (var i = 0; i < team.playerIds.length; i++) {
        var pid = team.playerIds[i];
        var p = getPlayer(pid);
        if (!p) continue;
        var d = base;
        var didPlay = Object.prototype.hasOwnProperty.call(played, pid);
        if (!didPlay) d = Math.round(d * 0.4);          // unused squad: damped swing
        if (scorerSet[pid]) d += 3;                     // scorers/assisters lift
        if (r.mom && r.mom === pid) d += 2;             // MoM extra lift
        p.morale = clamp100((p.morale || 50) + d);
      }
    }

    applyTeam(r.homeId, homeOutcome);
    applyTeam(r.awayId, awayOutcome);
  }

  /**
   * Weekly morale decay toward the neutral 50 anchor by MORALE_DECAY fraction.
   * Mirrors the season.advanceWeek "decay morale" responsibility but is exposed
   * here so the events engine owns morale evolution end-to-end. Idempotent per
   * week (callers should invoke once per advanced week).
   * @param {Array<string>=} teamIds  restrict to these teams; default all teams
   * @returns {void}
   */
  function decayMorale(teamIds) {
    var T = FM.TUNING;
    var frac = (T.MORALE_DECAY != null) ? T.MORALE_DECAY : 0.5;
    var teams = S().teams || {};
    var ids = teamIds || Object.keys(teams);
    for (var t = 0; t < ids.length; t++) {
      var team = teams[ids[t]];
      if (!team || !team.playerIds) continue;
      for (var i = 0; i < team.playerIds.length; i++) {
        var p = getPlayer(team.playerIds[i]);
        if (!p) continue;
        var cur = (p.morale != null) ? p.morale : 50;
        var next = cur + (50 - cur) * frac;
        p.morale = clamp100(Math.round(next));
      }
    }
  }

  /** Average squad morale 0..100 for a team (used by board mood + UI). */
  function squadMorale(teamId) {
    var team = getTeam(teamId);
    if (!team || !team.playerIds || !team.playerIds.length) return 50;
    var sum = 0, n = 0;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = getPlayer(team.playerIds[i]);
      if (!p) continue;
      sum += (p.morale != null ? p.morale : 50); n++;
    }
    return n ? Math.round(sum / n) : 50;
  }

  /* =======================================================================
   * 4. MILESTONE & AWARD NEWS  (driven off season stats)
   * ======================================================================= */

  /** Goal milestones we celebrate when a player's season tally crosses them. */
  var GOAL_MILESTONES = [5, 10, 15, 20, 25, 30];

  /**
   * Inspect the human squad's season stats and fire 'milestone' news the first
   * time a player crosses a goal milestone this season. We stamp meta so we
   * don't double-fire: meta.lastGoalMilestone is tracked on the player history
   * marker object we keep in player.seasonStats via a private field.
   * @returns {Array<NewsItem>}
   */
  function checkMilestones() {
    var out = [];
    var team = getTeam(S().myTeamId);
    if (!team || !team.playerIds) return out;
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = getPlayer(team.playerIds[i]);
      if (!p || !p.seasonStats) continue;
      var goals = p.seasonStats.goals || 0;
      var already = p._milestoneGoals || 0;     // private marker (saved harmlessly)
      var hit = 0;
      for (var m = 0; m < GOAL_MILESTONES.length; m++) {
        if (goals >= GOAL_MILESTONES[m] && already < GOAL_MILESTONES[m]) hit = GOAL_MILESTONES[m];
      }
      if (hit) {
        p._milestoneGoals = hit;
        out.push(pushNews({
          type: 'milestone',
          title: p.name + ' reaches ' + hit + ' goals',
          body: p.name + ' has now scored ' + goals + ' goals this season for ' +
                team.name + '. The fans are loving it.',
          meta: { playerId: p.id, goals: goals, milestone: hit }
        }));
      }
      // Appearance milestone at 25/50 apps.
      var apps = p.seasonStats.apps || 0;
      var appAlready = p._milestoneApps || 0;
      if (apps >= 25 && appAlready < 25) {
        p._milestoneApps = 25;
        out.push(pushNews({
          type: 'milestone',
          title: p.name + ' clocks up appearances',
          body: p.name + ' has made ' + apps + ' appearances this season — a model of consistency.',
          meta: { playerId: p.id, apps: apps }
        }));
      }
    }
    return out;
  }

  /* =======================================================================
   * 5. BOARD EXPECTATIONS, MOOD & VERDICT
   * ======================================================================= */

  /**
   * Derive the board's league-finish expectation for the human team from its
   * reputation relative to the league field. Returns {targetPos, label}.
   */
  function boardExpectation() {
    var st = S();
    var team = getTeam(st.myTeamId);
    var lg = currentLeague();
    if (!team || !lg || !lg.teamIds || !lg.teamIds.length) {
      return { targetPos: 1, label: 'compete', size: FM.LEAGUE_SIZE };
    }
    // Rank teams by reputation; our rank → expected finishing position.
    var reps = lg.teamIds.map(function (id) {
      var t = getTeam(id);
      return { id: id, rep: t ? t.reputation : 50 };
    }).sort(function (a, b) { return b.rep - a.rep; });

    var rank = 1;
    for (var i = 0; i < reps.length; i++) {
      if (reps[i].id === team.id) { rank = i + 1; break; }
    }
    var size = reps.length;
    var label;
    if (rank <= FM.PROMOTION_SLOTS) label = 'win promotion / title';
    else if (rank <= Math.ceil(size / 3)) label = 'challenge near the top';
    else if (rank <= Math.ceil((size * 2) / 3)) label = 'finish mid-table';
    else label = 'avoid relegation';
    // Allow a little ambition: board target is rep-rank minus a small buffer.
    var targetPos = FM.clamp(rank - 1, 1, size);
    return { targetPos: targetPos, label: label, rank: rank, size: size };
  }

  /** Current league of the human team (runtime lookup). */
  function currentLeague() {
    var st = S();
    var team = getTeam(st.myTeamId);
    if (!team) return st.leagues && st.leagues[0] || null;
    var leagues = st.leagues || [];
    for (var i = 0; i < leagues.length; i++) {
      if (leagues[i].id === team.leagueId) return leagues[i];
      if (leagues[i].teamIds && leagues[i].teamIds.indexOf(team.id) !== -1) return leagues[i];
    }
    return leagues[0] || null;
  }

  /** Find the human team's current position (1-based) in its league table. */
  function myLeaguePosition() {
    var lg = currentLeague();
    var my = S().myTeamId;
    if (!lg || !lg.table) return null;
    for (var i = 0; i < lg.table.length; i++) {
      if (lg.table[i].teamId === my) return i + 1;
    }
    return null;
  }

  /**
   * Season-start board bulletin announcing expectations. Fired by onSeasonStart.
   * @returns {NewsItem}
   */
  function boardSeasonExpectationNews() {
    var exp = boardExpectation();
    var team = getTeam(S().myTeamId);
    var who = team ? team.name : 'the club';
    var body = 'The board expects ' + who + ' to ' + exp.label +
               ' this campaign (target finish: position ' + exp.targetPos +
               ' of ' + exp.size + '). Keep the dressing room happy and the results coming.';
    return pushNews({
      type: 'board',
      title: 'Board sets the season target',
      body: body,
      titleZh: '董事会发布赛季目标',
      bodyZh: '董事会期望本赛季' + (exp.label || '') + '，目标排名第 ' + exp.targetPos + ' 位（共 ' + exp.size + ' 支队）。',
      meta: { kind: 'expectation', targetPos: exp.targetPos, label: exp.label }
    });
  }

  /**
   * Mid-season board mood check. Compares current league position to the target
   * and squad morale; fires a 'board' confidence note when things drift. Only
   * occasionally fires (caller gates frequency) — here we always produce the
   * note and let weeklyRoll decide whether to call us.
   * @returns {?NewsItem}
   */
  function boardMoodNews() {
    var pos = myLeaguePosition();
    var exp = boardExpectation();
    if (pos == null) return null;
    var mood, title, body;
    var morale = squadMorale(S().myTeamId);
    if (pos <= exp.targetPos) {
      mood = 'pleased';
      title = 'Board pleased with progress';
      body = 'Sitting ' + ordinal(pos) + ', you are at or above the board\'s target of ' +
             ordinal(exp.targetPos) + '. The directors are happy — keep it up.';
    } else if (pos <= exp.targetPos + 3) {
      mood = 'patient';
      title = 'Board urges improvement';
      body = 'Currently ' + ordinal(pos) + ', a touch below the target of ' +
             ordinal(exp.targetPos) + '. The board wants to see a response soon.';
    } else {
      mood = 'concerned';
      title = 'Board concerned by results';
      body = 'Languishing in ' + ordinal(pos) + ' against a target of ' +
             ordinal(exp.targetPos) + '. Patience is wearing thin in the boardroom.';
    }
    body += ' Squad morale is ' + moraleWord(morale) + '.';
    return pushNews({
      type: 'board', title: title, body: body,
      meta: { kind: 'mood', mood: mood, position: pos, target: exp.targetPos, morale: morale }
    });
  }

  /**
   * End-of-season board verdict comparing the final finishing position to the
   * target. Returns the news item (also useful to season.endSeason). Reads the
   * provided finalPosition if given, else derives from the table.
   * @param {?number} finalPosition
   * @returns {NewsItem}
   */
  function boardVerdictNews(finalPosition) {
    var pos = (finalPosition != null) ? finalPosition : myLeaguePosition();
    var exp = boardExpectation();
    var verdict, title, body;
    if (pos == null) {
      verdict = 'neutral';
      title = 'Board reviews the season';
      body = 'The board has concluded its end-of-season review.';
    } else if (pos < exp.targetPos) {
      verdict = 'delighted';
      title = 'Board delighted — target smashed';
      body = 'Finishing ' + ordinal(pos) + ' against a target of ' + ordinal(exp.targetPos) +
             ' — the board is delighted and your standing has never been higher.';
    } else if (pos === exp.targetPos) {
      verdict = 'satisfied';
      title = 'Board satisfied — target met';
      body = 'A ' + ordinal(pos) + '-place finish meets the board\'s expectations. A solid campaign.';
    } else if (pos <= exp.targetPos + 3) {
      verdict = 'disappointed';
      title = 'Board disappointed — target missed';
      body = 'A ' + ordinal(pos) + '-place finish falls short of the ' + ordinal(exp.targetPos) +
             '-place target. The board expects better next year.';
    } else {
      verdict = 'angry';
      title = 'Board furious with the campaign';
      body = 'A dismal ' + ordinal(pos) + '-place finish, well below the ' + ordinal(exp.targetPos) +
             '-place target. Your position is under serious scrutiny.';
    }
    return pushNews({
      type: 'board', title: title, body: body,
      meta: { kind: 'verdict', verdict: verdict, position: pos, target: exp.targetPos }
    });
  }

  /* =======================================================================
   * 5b. BOARD CONFIDENCE SYSTEM
   * ======================================================================= */

  /**
   * Initialise the board objective and confidence for the human team.
   * Called by onSeasonStart. Sets boardConfidence = 50 and derives
   * boardObjective from the team's reputation (rep field).
   * @returns {void}
   */
  function initBoard() {
    var st = S();
    st.boardConfidence = 50;
    var myTeam = st.teams[st.myTeamId];
    var rep = myTeam ? (myTeam.rep || 60) : 60;
    if (rep < 50) {
      st.boardObjective = { type: 'avoid_relegation', targetPos: 17, label: 'Avoid Relegation' };
    } else if (rep < 65) {
      st.boardObjective = { type: 'finish_top_half', targetPos: 10, label: 'Top Half Finish' };
    } else if (rep < 80) {
      st.boardObjective = { type: 'finish_top_4', targetPos: 4, label: 'Top 4 Finish' };
    } else {
      st.boardObjective = { type: 'win_title', targetPos: 1, label: 'Win The Title' };
    }
  }

  /**
   * Adjust board confidence by delta, clamped to 0..100. If confidence drops
   * below 20 and the manager has not yet been sacked, fires the sack event.
   * @param {number} delta
   * @returns {void}
   */
  function updateBoardConfidence(delta) {
    var st = S();
    var prev = st.boardConfidence || 50;
    st.boardConfidence = Math.max(0, Math.min(100, prev + delta));
    if (st.boardConfidence < 20 && !st.sacked) {
      st.sacked = true;
      if (st.news) {
        st.news.push({
          title: 'You Have Been Sacked',
          body: 'The board has lost confidence in your management abilities. Your time at ' +
                ((st.teams[st.myTeamId] || {}).name || 'the club') + ' is over.',
          date: 'Season ' + st.season,
          type: 'board'
        });
      }
    }
  }

  /**
   * Check the board objective against the end-of-season standings and apply
   * confidence changes accordingly. Fires news items for met / missed targets.
   * @param {?Object} summary  season summary (may contain standings or table)
   * @returns {void}
   */
  function checkBoardObjective(summary) {
    var st = S();
    if (!st.boardObjective) return;
    var standings = summary ? (summary.standings || summary.table || []) : [];
    var myPos = -1;
    for (var i = 0; i < standings.length; i++) {
      if (standings[i].teamId === st.myTeamId || standings[i].id === st.myTeamId) {
        myPos = i + 1;
        break;
      }
    }
    if (myPos < 0) return;
    var obj = st.boardObjective;
    if (myPos <= obj.targetPos) {
      updateBoardConfidence(+20);
      if (st.news) {
        st.news.push({
          title: 'Board Objective Met',
          body: 'You have achieved the board\'s target: ' + obj.label + ' (finished ' + myPos + ').',
          date: 'Season ' + st.season,
          type: 'board'
        });
      }
    } else if (myPos > obj.targetPos + 5) {
      updateBoardConfidence(-15);
      if (st.news) {
        st.news.push({
          title: 'Board Disappointed',
          body: 'You fell short of the board\'s target: ' + obj.label + ' (finished ' + myPos + ').',
          date: 'Season ' + st.season,
          type: 'board'
        });
      }
    }
  }

  /**
   * Handle a press conference interaction. With no choiceIndex returns the
   * question and available choices. With choiceIndex provided, applies the
   * chosen answer's morale and board effects.
   * @param {string} type   one of: title_chances, player_form, rival_preview, transfer_rumor
   * @param {?number} choiceIndex  0, 1, or 2 — or undefined/null for query mode
   * @returns {Object}
   */
  function pressConference(type, choiceIndex) {
    var questions = {
      title_chances: {
        q: 'Are you genuine title contenders this season?',
        choices: [
          { text: 'Absolutely, we\'re going for it!', moraleEffect: +8, boardEffect: +5 },
          { text: 'We\'re taking it one game at a time.', moraleEffect: +3, boardEffect: +2 },
          { text: 'Too early to make predictions.', moraleEffect: 0, boardEffect: 0 }
        ]
      },
      player_form: {
        q: 'A key player has been below par recently — how do you explain it?',
        choices: [
          { text: 'He\'s been working hard — form will return.', moraleEffect: +5, boardEffect: +1 },
          { text: 'We\'re addressing it in training.', moraleEffect: +2, boardEffect: +2 },
          { text: 'Performances haven\'t been good enough.', moraleEffect: -5, boardEffect: +3 }
        ]
      },
      rival_preview: {
        q: 'It\'s a big derby this weekend — how are you approaching it?',
        choices: [
          { text: 'We\'re ready. This is the match we live for!', moraleEffect: +10, boardEffect: +3 },
          { text: 'Respect the opposition, but fancy our chances.', moraleEffect: +5, boardEffect: +2 },
          { text: 'Just another three points to play for.', moraleEffect: +2, boardEffect: 0 }
        ]
      },
      transfer_rumor: {
        q: 'Reports link one of your players to a rival club — any comment?',
        choices: [
          { text: 'He\'s not for sale, end of story.', moraleEffect: +5, boardEffect: +2 },
          { text: 'Every player has a price if the offer is right.', moraleEffect: -8, boardEffect: 0 },
          { text: 'We\'ll deal with that if it materialises.', moraleEffect: 0, boardEffect: +1 }
        ]
      }
    };

    var conf = questions[type] || questions.title_chances;

    if (choiceIndex === undefined || choiceIndex === null) {
      return {
        question: conf.q,
        choices: conf.choices.map(function (c) { return c.text; })
      };
    }

    var choice = conf.choices[Math.max(0, Math.min(2, choiceIndex))];

    if (choice.moraleEffect) {
      var st = S();
      var myPlayers = getMyPlayers(st);
      for (var i = 0; i < myPlayers.length; i++) {
        var p = myPlayers[i];
        if (p) p.morale = Math.max(0, Math.min(100, (p.morale || 50) + choice.moraleEffect));
      }
    }
    if (choice.boardEffect) {
      updateBoardConfidence(choice.boardEffect);
    }

    return { applied: true, effect: choice };
  }

  /**
   * Callback to fire when a match result involving the human team is recorded.
   * Adjusts board confidence based on the result.
   * @param {Object} result  match result object
   * @returns {void}
   */
  function onMatchResult(result) {
    if (!result) return;
    var st = S();
    var delta = 0;
    if (result.homeTeamId === st.myTeamId || result.myTeamId === st.myTeamId) {
      var isHome = result.homeTeamId === st.myTeamId;
      var myG = isHome ? result.homeGoals : result.awayGoals;
      var oppG = isHome ? result.awayGoals : result.homeGoals;
      if (myG > oppG) delta = +3;
      else if (myG === oppG) delta = +1;
      else delta = -2;
    }
    if (delta) updateBoardConfidence(delta);
  }

  /* =======================================================================
   * 6. MEDIA TALKING POINTS  (rumour / media bulletins)
   * ======================================================================= */

  var MEDIA_ANGLES = [
    'questions over the gaffer\'s tactics dominate the back pages',
    'pundits debate whether the squad has the depth to last the season',
    'a former player has criticised the team\'s recent form on TV',
    'the press are talking up a possible bid for one of your star men',
    'local radio phone-ins are split on the manager\'s selections',
    'a tabloid claims dressing-room unrest, which the club firmly denies',
    'analysts praise the side\'s pressing and high tempo',
    'columnists tip the team as dark horses for a strong finish'
  ];

  /**
   * Generate a media talking-point 'rumour' item. Reproducible via weekly rng.
   * @param {function():number} rng
   * @returns {NewsItem}
   */
  function mediaTalkingPointNews(rng) {
    var team = getTeam(S().myTeamId);
    var who = team ? team.name : 'the club';
    var angle = pick(rng, MEDIA_ANGLES) || MEDIA_ANGLES[0];
    return pushNews({
      type: 'rumour',
      title: 'Media talking point',
      body: 'In the press this week: ' + angle + ' at ' + who + '.',
      meta: { kind: 'media' }
    });
  }

  /* =======================================================================
   * 7. RANDOM STORY EVENTS (some with a player CHOICE)
   *
   * A choice event lives on FM.state via a pending field so the UI can present
   * the two options and call resolveChoice(id, optionIndex) later. Each option
   * declares deterministic effects on morale (team-wide), finances (team
   * balance/budget), or a specific player.
   * ======================================================================= */

  /** Where pending choices are parked on the live state (created lazily). */
  function pendingChoices() {
    var st = S();
    if (!Array.isArray(st._pendingChoices)) st._pendingChoices = [];
    return st._pendingChoices;
  }

  /**
   * The catalogue of random story events. Each entry is a builder that, given a
   * seeded rng + context, returns either:
   *   { news }                          — a flavour-only event, OR
   *   { news, choice }                  — an event whose news carries a 2-way
   *                                       choice (meta.choiceId set); choice
   *                                       holds {id, prompt, options:[{label,
   *                                       desc, effects}, {…}]}.
   * Effects schema (all optional):
   *   teamMorale: number   (delta to every squad player's morale)
   *   balance:    number   (delta to team.finances.balance)
   *   transferBudget: number
   *   wageBudget: number
   *   player: { pick:'random'|'star'|'youngster', morale?, fitness?, injuryDays?,
   *             form? }   (mutate one chosen player)
   *   newsType: one of FM.NEWS_TYPES for the resolution note
   */
  var STORY_EVENTS = [
    // --- Pure flavour (no choice) --------------------------------------
    function evtFanArt(rng) {
      return { news: {
        type: 'random',
        title: 'Supporters unveil a new banner',
        body: 'A huge hand-painted banner appeared on the terraces this week. The players say it gave them a lift.',
        meta: { kind: 'flavour' }
      }, moraleNudge: 2 };
    },
    function evtWeather(rng) {
      var bad = chance(rng, 0.5);
      return { news: {
        type: 'random',
        title: bad ? 'Storms batter the training ground' : 'Glorious weather for training',
        body: bad
          ? 'Heavy rain washed out two sessions; the staff improvised indoors.'
          : 'Clear skies meant a full week of sharp, high-quality sessions.',
        meta: { kind: 'weather' }
      }, moraleNudge: bad ? -1 : 1 };
    },
    function evtSponsor(rng) {
      var amount = randInt(rng, 40000, 220000);
      return { news: {
        type: 'random',
        title: 'Surprise sponsorship bonus',
        body: 'A local sponsor topped up the coffers with ' + money(amount) + ' for recent commercial exposure.',
        meta: { kind: 'windfall', amount: amount }
      }, balanceNudge: amount };
    },

    // --- Choice events --------------------------------------------------
    function evtFriendly(rng) {
      var fee = randInt(rng, 60000, 180000);
      return {
        news: {
          type: 'random',
          title: 'Lucrative friendly on offer',
          body: 'An overseas club offers ' + money(fee) + ' to play a mid-week friendly. It means money in the bank but tired legs.',
          meta: { kind: 'choice' }
        },
        choice: {
          prompt: 'A glamour friendly is on the table for ' + money(fee) + '. Do you accept?',
          options: [
            { label: 'Accept the friendly',
              desc: 'Bank ' + money(fee) + ', but the squad tires (-fitness, small morale dip).',
              effects: { balance: fee, teamMorale: -2, squadFitness: -8, newsType: 'random' } },
            { label: 'Decline and rest',
              desc: 'No money, but the players stay fresh and appreciate the breather.',
              effects: { teamMorale: 3, squadFitness: 4, newsType: 'random' } }
          ]
        }
      };
    },
    function evtUnsettled(rng) {
      return {
        news: {
          type: 'random',
          title: 'A player wants assurances',
          body: 'One of the squad has gone to the press hinting he may want away unless he gets more game time.',
          meta: { kind: 'choice' }
        },
        choice: {
          prompt: 'A squad member is unsettled. How do you handle it?',
          options: [
            { label: 'Promise more minutes',
              desc: 'He is delighted (+morale for him), but rivals grumble (small squad dip).',
              effects: { player: { pick: 'random', morale: 12, form: 1 }, teamMorale: -1, newsType: 'random' } },
            { label: 'Tell him to fight for his place',
              desc: 'You stand firm. He sulks (-morale for him) but the squad respects the message.',
              effects: { player: { pick: 'random', morale: -10, form: -1 }, teamMorale: 2, newsType: 'random' } }
          ]
        }
      };
    },
    function evtAcademy(rng) {
      var cost = randInt(rng, 50000, 150000);
      return {
        news: {
          type: 'random',
          title: 'Invest in the academy?',
          body: 'The youth coaches request ' + money(cost) + ' for new facilities to bring through the next generation.',
          meta: { kind: 'choice' }
        },
        choice: {
          prompt: 'The academy wants ' + money(cost) + ' for upgrades.',
          options: [
            { label: 'Fund the upgrade',
              desc: 'Spend ' + money(cost) + '. A promising youngster gets a confidence boost.',
              effects: { balance: -cost, player: { pick: 'youngster', morale: 8, form: 1 }, newsType: 'random' } },
            { label: 'Hold the budget',
              desc: 'Keep the cash. The youth staff are disappointed (tiny squad morale dip).',
              effects: { teamMorale: -1, newsType: 'random' } }
          ]
        }
      };
    },
    function evtCharity(rng) {
      var donation = randInt(rng, 30000, 90000);
      return {
        news: {
          type: 'random',
          title: 'Community appeal',
          body: 'The local community asks the club to back a charity drive with a ' + money(donation) + ' donation.',
          meta: { kind: 'choice' }
        },
        choice: {
          prompt: 'Back the community appeal with ' + money(donation) + '?',
          options: [
            { label: 'Donate generously',
              desc: 'Spend ' + money(donation) + '. Goodwill lifts the whole squad.',
              effects: { balance: -donation, teamMorale: 4, newsType: 'random' } },
            { label: 'Politely decline',
              desc: 'Save the cash; no morale change but a few raised eyebrows in the press.',
              effects: { newsType: 'rumour' } }
          ]
        }
      };
    },
    function evtBust(rng) {
      return {
        news: {
          type: 'random',
          title: 'Training-ground bust-up',
          body: 'Two players squared up in training. The staff want to know how you will handle the discipline.',
          meta: { kind: 'choice' }
        },
        choice: {
          prompt: 'Two players clashed in training. Your response?',
          options: [
            { label: 'Fine and bench them',
              desc: 'Strong discipline. The pair are unhappy (-morale each) but order is restored.',
              effects: { player: { pick: 'random', morale: -8 }, teamMorale: 1, newsType: 'random' } },
            { label: 'Let it blow over',
              desc: 'You keep it in-house. No fines, but the squad stays a touch tense.',
              effects: { teamMorale: -2, newsType: 'random' } }
          ]
        }
      };
    }
  ];

  /* =======================================================================
   * 7b. NEW EVENTS POOL (25 additional weighted events)
   * Each event has: type, weight, group, apply(S, rng) -> {title, body} | null
   * apply() directly mutates live state and returns a news descriptor.
   * ======================================================================= */

  var NEW_EVENTS = [
    { type: 'team_bonding', weight: 3, group: 'morale', apply: function (st, rng) {
      var players = getMyPlayers(st);
      for (var i = 0; i < players.length; i++) {
        var p = players[i];
        if (p) p.morale = Math.min(100, (p.morale || 50) + 5);
      }
      return { title: 'Team Bonding', body: 'A team bonding session lifts spirits across the squad.', titleZh: '团队建设', bodyZh: '球队团建活动提振了更衣室气氛，士气大涨。' };
    }},
    { type: 'dressing_room_unrest', weight: 2, group: 'morale', apply: function (st, rng) {
      var players = getMyPlayers(st);
      var n = Math.min(5, players.length);
      for (var i = 0; i < n; i++) {
        var idx = Math.floor(rng() * players.length) % players.length;
        var p = players[idx];
        if (p) p.morale = Math.max(0, (p.morale || 50) - 8);
      }
      return { title: 'Dressing Room Unrest', body: 'Tension in the dressing room is affecting some players\' morale.', titleZh: '更衣室不和', bodyZh: '更衣室内部矛盾影响了部分球员的士气。' };
    }},
    { type: 'captain_inspires', weight: 3, group: 'morale', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var cap = players[0];
      if (cap) cap.morale = Math.min(100, (cap.morale || 50) + 15);
      for (var i = 1; i < Math.min(5, players.length); i++) {
        if (players[i]) players[i].morale = Math.min(100, (players[i].morale || 50) + 5);
      }
      return { title: 'Captain Steps Up', body: (cap ? cap.name : 'The captain') + ' leads by example, lifting the whole squad.', titleZh: '队长挺身而出', bodyZh: (cap ? cap.name : '队长') + ' 以身作则，激励全队。' };
    }},
    { type: 'local_derby_buildup', weight: 2, group: 'morale', apply: function (st, rng) {
      var players = getMyPlayers(st);
      for (var i = 0; i < players.length; i++) {
        if (players[i]) players[i].morale = Math.min(100, (players[i].morale || 50) + 8);
      }
      return { title: 'Derby Week', body: 'The buzz of an upcoming derby match has the squad fired up.', titleZh: '德比周', bodyZh: '即将到来的德比赛让更衣室热血沸腾，士气高涨。' };
    }},
    { type: 'training_knock', weight: 4, group: 'injury', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var p = players[Math.floor(rng() * players.length) % players.length];
      if (!p) return null;
      p.fitness = Math.max(0, (p.fitness || 100) - 20);
      p.injuryWeeks = 1 + Math.floor(rng() * 2);
      return { title: 'Training Knock', body: p.name + ' picked up a knock in training and will miss 1-2 weeks.', titleZh: '训练受伤', bodyZh: p.name + ' 训练中受轻伤，预计缺阵 1-2 周。' };
    }},
    { type: 'niggling_problem', weight: 3, group: 'injury', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var p = players[Math.floor(rng() * players.length) % players.length];
      if (!p) return null;
      p.fitness = Math.max(40, (p.fitness || 100) - 15);
      return { title: 'Niggling Injury', body: p.name + ' is managing a niggling problem. Fitness reduced.', titleZh: '小伤困扰', bodyZh: p.name + ' 持续受小伤困扰，体能状态下降。' };
    }},
    { type: 'injury_scare', weight: 4, group: 'injury', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var p = players[Math.floor(rng() * players.length) % players.length];
      if (!p) return null;
      p.fitness = Math.max(50, (p.fitness || 100) - 10);
      return { title: 'Injury Scare', body: p.name + ' gave us a scare in training but should be fit for the weekend.', titleZh: '虚惊一场', bodyZh: p.name + ' 训练中疑似受伤，经检查无大碍，可以参加周末比赛。' };
    }},
    { type: 'hot_streak', weight: 3, group: 'form', apply: function (st, rng) {
      var players = getMyPlayers(st);
      var forwards = [];
      for (var i = 0; i < players.length; i++) {
        if (players[i] && (players[i].pos === 'ST' || players[i].pos === 'WG' || players[i].pos === 'AM')) {
          forwards.push(players[i]);
        }
      }
      if (!forwards.length) forwards = players;
      if (!forwards.length) return null;
      var p = forwards[Math.floor(rng() * forwards.length) % forwards.length];
      if (!p) return null;
      p.form = Math.min(10, (p.form || 5) + 2);
      p.morale = Math.min(100, (p.morale || 50) + 8);
      return { title: 'Hot Streak', body: p.name + ' is in blistering form and full of confidence.', titleZh: '状态火热', bodyZh: p.name + ' 近期状态绝佳，信心十足。' };
    }},
    { type: 'cold_spell', weight: 3, group: 'form', apply: function (st, rng) {
      var players = getMyPlayers(st);
      var strikers = [];
      for (var i = 0; i < players.length; i++) {
        if (players[i] && players[i].pos === 'ST') strikers.push(players[i]);
      }
      if (!strikers.length) strikers = players;
      if (!strikers.length) return null;
      var p = strikers[Math.floor(rng() * strikers.length) % strikers.length];
      if (!p) return null;
      p.form = Math.max(1, (p.form || 5) - 2);
      p.morale = Math.max(0, (p.morale || 50) - 10);
      return { title: 'Cold Spell', body: p.name + ' is going through a difficult patch and struggling for confidence.', titleZh: '状态低迷', bodyZh: p.name + ' 近期经历一段低潮，信心受到打击。' };
    }},
    { type: 'keeper_in_form', weight: 2, group: 'form', apply: function (st, rng) {
      var players = getMyPlayers(st);
      var keepers = [];
      for (var i = 0; i < players.length; i++) {
        if (players[i] && players[i].pos === 'GK') keepers.push(players[i]);
      }
      if (!keepers.length) return null;
      var p = keepers[0];
      p.form = Math.min(10, (p.form || 5) + 3);
      p.morale = Math.min(100, (p.morale || 50) + 10);
      return { title: 'Goalkeeper On Fire', body: p.name + ' has been outstanding in training and is commanding his area.', titleZh: '门将神勇', bodyZh: p.name + ' 训练表现出色，防线固若金汤。' };
    }},
    { type: 'rival_interest', weight: 2, group: 'transfer', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var p = players[Math.floor(rng() * players.length) % players.length];
      if (!p) return null;
      p.morale = Math.max(0, (p.morale || 50) - 5);
      return { title: 'Transfer Speculation', body: 'Reports link ' + p.name + ' with interest from rival clubs. Unsettling for the squad.', titleZh: '转会传闻', bodyZh: '据报道多支俱乐部对 ' + p.name + ' 感兴趣，令更衣室有些不安。' };
    }},
    { type: 'player_wants_move', weight: 2, group: 'transfer', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var p = players[Math.floor(rng() * players.length) % players.length];
      if (!p) return null;
      p.morale = Math.max(0, (p.morale || 50) - 10);
      return { title: 'Transfer Request', body: p.name + ' has expressed a desire to explore his options in the next transfer window.', titleZh: '球员申请转会', bodyZh: p.name + ' 表示希望在下个转会窗期间寻求新机会。' };
    }},
    { type: 'shirt_sponsorship', weight: 1, group: 'finance', apply: function (st, rng) {
      var team = st.teams[st.myTeamId];
      if (team && team.finances) team.finances.balance = (team.finances.balance || 0) + 200000;
      return { title: 'Sponsorship Bonus', body: 'The club has received a £200k shirt sponsorship performance bonus.', titleZh: '赞助奖金', bodyZh: '俱乐部获得20万英镑球衣赞助绩效奖金入账。' };
    }},
    { type: 'matchday_revenue', weight: 2, group: 'finance', apply: function (st, rng) {
      var team = st.teams[st.myTeamId];
      if (team && team.finances) team.finances.balance = (team.finances.balance || 0) + 100000;
      return { title: 'Strong Matchday Revenue', body: 'Excellent attendance figures boost club coffers by £100k.', titleZh: '主场票房丰收', bodyZh: '本轮主场上座率佳，俱乐部额外进账10万英镑。' };
    }},
    { type: 'fa_fine', weight: 1, group: 'finance', apply: function (st, rng) {
      var team = st.teams[st.myTeamId];
      if (team && team.finances) team.finances.balance = (team.finances.balance || 0) - 50000;
      return { title: 'FA Fine', body: 'The club has been fined £50k by the FA for a historic breach of regulations.', titleZh: '足协罚款', bodyZh: '俱乐部因历史违规行为被足协罚款5万英镑。' };
    }},
    { type: 'youth_breakthrough', weight: 3, group: 'youth', apply: function (st, rng) {
      var team = st.teams[st.myTeamId];
      var yp = (team && team._youthPlayers && team._youthPlayers.length) ? team._youthPlayers : [];
      if (!yp.length) return null;
      var pid = yp[Math.floor(rng() * yp.length) % yp.length];
      var p = st.players[pid];
      if (!p) return null;
      p.ca = Math.min(p.pa || 70, (p.ca || 40) + 3);
      return { title: 'Youth Breakthrough', body: p.name + ' (' + p.age + ') is showing exceptional progress in the youth academy.', titleZh: '青训新星', bodyZh: p.name + '（' + p.age + '岁）在青训营表现出色，成长迅速。' };
    }},
    { type: 'local_talent_spotted', weight: 2, group: 'youth', apply: function (st, rng) {
      return { title: 'Local Talent Spotted', body: 'Our youth network has identified a promising local talent. Check the academy next season.', titleZh: '本地新星发掘', bodyZh: '球队青训网络发现一名有潜力的本地球员，下赛季可期。' };
    }},
    { type: 'chairman_backing', weight: 2, group: 'board', apply: function (st, rng) {
      updateBoardConfidence(+10);
      return { title: 'Chairman Backs Manager', body: 'The chairman reaffirms his full support for your management.', titleZh: '主席力挺主帅', bodyZh: '俱乐部主席再次公开表态，全力支持现任主帅的工作。' };
    }},
    { type: 'boardroom_tension', weight: 2, group: 'board', apply: function (st, rng) {
      updateBoardConfidence(-8);
      return { title: 'Boardroom Pressure', body: 'Reports of boardroom dissatisfaction with recent results.', titleZh: '高层施压', bodyZh: '据悉董事会对近期成绩感到不满，主帅承受压力。' };
    }},
    { type: 'transfer_budget_boost', weight: 1, group: 'board', apply: function (st, rng) {
      var team = st.teams[st.myTeamId];
      if (team && team.finances) team.finances.transferBudget = (team.finances.transferBudget || 0) + 500000;
      return { title: 'Transfer Budget Boost', body: 'The board has released an additional £500k for transfers.', titleZh: '转会预算追加', bodyZh: '董事会追加50万英镑转会预算，可操作空间扩大。' };
    }},
    { type: 'positive_press', weight: 3, group: 'media', apply: function (st, rng) {
      var players = getMyPlayers(st);
      for (var i = 0; i < Math.min(5, players.length); i++) {
        if (players[i]) players[i].morale = Math.min(100, (players[i].morale || 50) + 5);
      }
      updateBoardConfidence(+5);
      return { title: 'Positive Media Coverage', body: 'Glowing press coverage of recent performances boosts morale at the club.', titleZh: '媒体正面报道', bodyZh: '近期表现获得媒体好评，全队士气得到提振。' };
    }},
    { type: 'tabloid_story', weight: 2, group: 'media', apply: function (st, rng) {
      var players = getMyPlayers(st);
      if (!players.length) return null;
      var p = players[Math.floor(rng() * players.length) % players.length];
      if (!p) return null;
      p.morale = Math.max(0, (p.morale || 50) - 8);
      return { title: 'Tabloid Story', body: 'An unflattering story about ' + p.name + ' in the press has knocked his confidence.', titleZh: '小报风波', bodyZh: '小报刊出有关 ' + p.name + ' 的负面报道，打击了其自信心。' };
    }},
    { type: 'manager_of_month', weight: 1, group: 'media', apply: function (st, rng) {
      updateBoardConfidence(+10);
      var players = getMyPlayers(st);
      for (var i = 0; i < Math.min(3, players.length); i++) {
        if (players[i]) players[i].morale = Math.min(100, (players[i].morale || 50) + 5);
      }
      return { title: 'Manager of the Month Nomination', body: 'You have been nominated for Manager of the Month! A real confidence boost.', titleZh: '月最佳教练提名', bodyZh: '你荣获月最佳教练提名！极大提振了全队的士气和信心。' };
    }},
    { type: 'wage_bill_concern', weight: 2, group: 'board', apply: function (st, rng) {
      var team = st.teams[st.myTeamId];
      if (!team || !team.finances) return null;
      var wages = team.finances.weeklyWages || 0;
      var rev = team.finances.balance || 1;
      if (wages * 52 > rev * 0.6) {
        updateBoardConfidence(-5);
        return { title: 'Wage Bill Concern', body: 'The board is concerned about the club\'s high wage bill relative to income.', titleZh: '薪资支出告警', bodyZh: '董事会对俱乐部薪资总额过高表示担忧，财务需注意。' };
      }
      return null;
    }},
    { type: 'contract_expiry_warning', weight: 3, group: 'contract', apply: function (st, rng) {
      var players = getMyPlayers(st);
      var expiring = [];
      for (var i = 0; i < players.length; i++) {
        if (players[i] && players[i].contract && players[i].contract.yearsLeft < 0.5) {
          expiring.push(players[i]);
        }
      }
      if (!expiring.length) return null;
      var p = expiring[Math.floor(rng() * expiring.length) % expiring.length];
      return { title: 'Contract Warning', body: p.name + '\'s contract expires soon. Renew or risk losing him on a free transfer.', titleZh: '合同到期预警', bodyZh: p.name + ' 合同即将到期，请尽快续签，否则将免费离开。' };
    }}
  ];

  /**
   * Roll a single event from NEW_EVENTS using weight-based selection.
   * Returns the winning entry or null if nothing selected.
   * @param {function():number} rng
   * @returns {Object|null}
   */
  function rollNewEvent(rng) {
    var totalWeight = 0;
    for (var i = 0; i < NEW_EVENTS.length; i++) totalWeight += (NEW_EVENTS[i].weight || 1);
    var roll = rng() * totalWeight;
    var cursor = 0;
    for (var j = 0; j < NEW_EVENTS.length; j++) {
      cursor += (NEW_EVENTS[j].weight || 1);
      if (roll < cursor) return NEW_EVENTS[j];
    }
    return NEW_EVENTS[NEW_EVENTS.length - 1] || null;
  }

  /**
   * Pick a player from a team for a choice effect, per the `pick` strategy.
   * 'star' = highest CA, 'youngster' = lowest age, 'random' = seeded random.
   */
  function pickEffectPlayer(rng, teamId, strategy) {
    var team = getTeam(teamId);
    if (!team || !team.playerIds || !team.playerIds.length) return null;
    var players = [];
    for (var i = 0; i < team.playerIds.length; i++) {
      var p = getPlayer(team.playerIds[i]);
      if (p) players.push(p);
    }
    if (!players.length) return null;
    if (strategy === 'star') {
      players.sort(function (a, b) { return (b.ca || 0) - (a.ca || 0); });
      return players[0];
    }
    if (strategy === 'youngster') {
      players.sort(function (a, b) { return (a.age || 99) - (b.age || 99); });
      return players[0];
    }
    return players[Math.floor(rng() * players.length) % players.length];
  }

  /**
   * Apply a choice option's `effects` to the live state for a team. Returns a
   * short list of human-readable consequence strings for the resolution news.
   * @param {string} teamId
   * @param {Object} effects
   * @param {function():number} rng
   * @returns {Array<string>}
   */
  function applyEffects(teamId, effects, rng) {
    var notes = [];
    var team = getTeam(teamId);
    effects = effects || {};

    if (team && effects.balance != null) {
      team.finances = team.finances || { balance: 0, wageBudget: 0, transferBudget: 0 };
      team.finances.balance = Math.round((team.finances.balance || 0) + effects.balance);
      notes.push((effects.balance >= 0 ? 'Balance +' : 'Balance ') + money(effects.balance));
    }
    if (team && effects.transferBudget != null) {
      team.finances = team.finances || { balance: 0, wageBudget: 0, transferBudget: 0 };
      team.finances.transferBudget = Math.round((team.finances.transferBudget || 0) + effects.transferBudget);
      notes.push('Transfer budget ' + (effects.transferBudget >= 0 ? '+' : '') + money(effects.transferBudget));
    }
    if (team && effects.wageBudget != null) {
      team.finances = team.finances || { balance: 0, wageBudget: 0, transferBudget: 0 };
      team.finances.wageBudget = Math.round((team.finances.wageBudget || 0) + effects.wageBudget);
      notes.push('Wage budget ' + (effects.wageBudget >= 0 ? '+' : '') + money(effects.wageBudget));
    }
    if (team && effects.teamMorale != null && team.playerIds) {
      for (var i = 0; i < team.playerIds.length; i++) {
        var sp = getPlayer(team.playerIds[i]);
        if (sp) sp.morale = clamp100((sp.morale || 50) + effects.teamMorale);
      }
      notes.push('Squad morale ' + (effects.teamMorale >= 0 ? '+' : '') + effects.teamMorale);
    }
    if (team && effects.squadFitness != null && team.playerIds) {
      for (var f = 0; f < team.playerIds.length; f++) {
        var fp = getPlayer(team.playerIds[f]);
        if (fp) fp.fitness = clamp100((fp.fitness || 100) + effects.squadFitness);
      }
      notes.push('Squad fitness ' + (effects.squadFitness >= 0 ? '+' : '') + effects.squadFitness);
    }
    if (effects.player) {
      var pe = effects.player;
      var target = pickEffectPlayer(rng, teamId, pe.pick || 'random');
      if (target) {
        if (pe.morale != null) target.morale = clamp100((target.morale || 50) + pe.morale);
        if (pe.fitness != null) target.fitness = clamp100((target.fitness || 100) + pe.fitness);
        if (pe.form != null) target.form = FM.clamp((target.form || 0) + pe.form, -3, 3);
        if (pe.injuryDays != null) target.injuryDays = Math.max(0, (target.injuryDays || 0) + pe.injuryDays);
        var bits = [];
        if (pe.morale != null) bits.push((pe.morale >= 0 ? '+' : '') + pe.morale + ' morale');
        if (pe.form != null) bits.push((pe.form >= 0 ? '+' : '') + pe.form + ' form');
        if (pe.fitness != null) bits.push((pe.fitness >= 0 ? '+' : '') + pe.fitness + ' fitness');
        if (pe.injuryDays != null && pe.injuryDays > 0) bits.push(pe.injuryDays + 'd out');
        notes.push(target.name + ': ' + bits.join(', '));
      }
    }
    return notes;
  }

  /**
   * Resolve a pending choice the player made in the UI. Applies the chosen
   * option's effects, removes the pending entry, and pushes a resolution news.
   * @param {string} choiceId
   * @param {number} optionIndex  0 or 1
   * @returns {{ok:boolean, reason?:string, news?:NewsItem}}
   */
  function resolveChoice(choiceId, optionIndex) {
    var list = pendingChoices();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].id === choiceId) { idx = i; break; }
    if (idx === -1) return { ok: false, reason: 'choice not found or already resolved' };
    var ch = list[idx];
    var opt = ch.options[optionIndex];
    if (!opt) return { ok: false, reason: 'invalid option index' };

    var rng = rngFor('resolve|' + choiceId + '|' + optionIndex);
    var notes = applyEffects(ch.teamId, opt.effects, rng);
    list.splice(idx, 1); // consume the pending choice

    var body = 'You chose: ' + opt.label + '. ' +
               (notes.length ? '(' + notes.join('; ') + ')' : 'No notable consequences.');
    var news = pushNews({
      type: (opt.effects && opt.effects.newsType) || 'random',
      title: 'Decision made: ' + ch.title,
      body: body,
      meta: { kind: 'choice-resolved', choiceId: choiceId, option: optionIndex }
    });
    return { ok: true, news: news };
  }

  /** Return the currently pending (unresolved) choices for the UI to render. */
  function getPendingChoices() {
    return pendingChoices().slice();
  }

  /**
   * Fire ONE random story event for the human team this week (if the dice say
   * so). Returns the NewsItem(s) produced. Choice events also register a pending
   * choice the UI can resolve later.
   * @param {function():number} rng
   * @returns {Array<NewsItem>}
   */
  function fireRandomStory(rng) {
    var out = [];
    var myId = S().myTeamId;
    if (!myId) return out;

    var builder = pick(rng, STORY_EVENTS);
    if (!builder) return out;
    var spec = builder(rng);
    if (!spec || !spec.news) return out;

    var newsOver = shallowAssign({}, spec.news);

    if (spec.choice) {
      // Register a pending two-way choice.
      var choiceId = FM.nextId('choice');
      newsOver.meta = shallowAssign({}, newsOver.meta || {});
      newsOver.meta.choiceId = choiceId;
      newsOver.meta.prompt = spec.choice.prompt;
      newsOver.meta.options = spec.choice.options.map(function (o) {
        return { label: o.label, desc: o.desc };
      });
      var item = pushNews(newsOver);
      pendingChoices().push({
        id: choiceId,
        teamId: myId,
        title: spec.news.title,
        prompt: spec.choice.prompt,
        options: spec.choice.options,
        newsId: item.id,
        season: S().season,
        round: S().round
      });
      out.push(item);
    } else {
      // Flavour event: apply any immediate nudges, then push the news.
      if (spec.balanceNudge != null) {
        applyEffects(myId, { balance: spec.balanceNudge }, rng);
      }
      if (spec.moraleNudge != null) {
        applyEffects(myId, { teamMorale: spec.moraleNudge }, rng);
      }
      out.push(pushNews(newsOver));
    }
    return out;
  }

  /* =======================================================================
   * 8. INJURY & TRANSFER NEWS HELPERS  (callable by other modules at runtime)
   * ======================================================================= */

  /**
   * Build an 'injury' news item for a player who just picked up a knock.
   * @param {string} playerId
   * @param {number} days  expected days out
   * @returns {NewsItem}
   */
  function injuryNews(playerId, days) {
    var p = getPlayer(playerId);
    var name = p ? p.name : 'A player';
    var teamId = p ? p.teamId : null;
    var weeks = Math.max(1, Math.round((days || 7) / 7));
    var body = name + ' has been ruled out for around ' + weeks +
               ' week' + (weeks === 1 ? '' : 's') +
               (teamId ? ' (' + teamName(teamId) + ')' : '') + '.';
    return pushNews({
      type: 'injury',
      title: name + ' picks up an injury',
      body: body,
      meta: { playerId: playerId, days: days || 7, teamId: teamId }
    });
  }

  /**
   * Build a transfer news item (direction from the human team's perspective).
   * @param {Object} info {playerId, fromTeamId, toTeamId, fee}
   * @returns {NewsItem}
   */
  function transferNews(info) {
    info = info || {};
    var my = S().myTeamId;
    var incoming = info.toTeamId && info.toTeamId === my;
    var outgoing = info.fromTeamId && info.fromTeamId === my;
    var name = playerName(info.playerId);
    var type, title, body;
    if (incoming) {
      type = 'transfer_in';
      title = name + ' joins the club';
      body = name + ' has signed' +
             (info.fromTeamId ? ' from ' + teamName(info.fromTeamId) : ' as a free agent') +
             (info.fee ? ' for ' + money(info.fee) : '') + '.';
    } else if (outgoing) {
      type = 'transfer_out';
      title = name + ' leaves the club';
      body = name + ' has departed' +
             (info.toTeamId ? ' for ' + teamName(info.toTeamId) : '') +
             (info.fee ? ', bringing in ' + money(info.fee) : '') + '.';
    } else {
      type = 'transfer_in';
      title = name + ' on the move';
      body = name + ' has switched from ' +
             (info.fromTeamId ? teamName(info.fromTeamId) : 'a free transfer') +
             ' to ' + (info.toTeamId ? teamName(info.toTeamId) : 'a new club') +
             (info.fee ? ' for ' + money(info.fee) : '') + '.';
    }
    return pushNews({
      type: type, title: title, body: body,
      meta: {
        playerId: info.playerId, fromTeamId: info.fromTeamId || null,
        toTeamId: info.toTeamId || null, fee: info.fee || 0
      }
    });
  }

  /**
   * Build an 'award' news item (e.g. player/manager of the month).
   * @param {Object} info {playerId?, title, body, meta?}
   * @returns {NewsItem}
   */
  function awardNews(info) {
    info = info || {};
    return pushNews({
      type: 'award',
      title: info.title || 'Award announced',
      body: info.body || '',
      meta: shallowAssign({ playerId: info.playerId || null }, info.meta || {})
    });
  }

  /* =======================================================================
   * 9. SEASON LIFECYCLE NEWS  (start / end bulletins)
   * ======================================================================= */

  /**
   * Fire the season-start bulletin set: a 'season_start' headline + the board's
   * expectation note. Reset per-season private milestone markers on players.
   * Intended to be called by season.js when a new season opens.
   * @returns {Array<NewsItem>}
   */
  function onSeasonStart() {
    var out = [];
    var st = S();
    // Reset per-season milestone markers across all players.
    var players = st.players || {};
    for (var id in players) if (Object.prototype.hasOwnProperty.call(players, id)) {
      players[id]._milestoneGoals = 0;
      players[id]._milestoneApps = 0;
    }
    out.push(pushNews({
      type: 'season_start',
      title: 'Season ' + (st.season || 1) + ' kicks off',
      body: 'A new campaign begins. ' + (st.transferWindowOpen ? 'The transfer window is open. ' : '') +
            'Time to set your tactics and chase glory.',
      titleZh: '第 ' + (st.season || 1) + ' 赛季开幕！',
      bodyZh: '新赛季正式开始。' + (st.transferWindowOpen ? '转会窗口现已开放。' : '') + '调整战术，全力冲击荣耀！',
      meta: { season: st.season || 1 }
    }));
    out.push(boardSeasonExpectationNews());
    // Initialise board confidence and objective for the new season.
    initBoard();
    return out;
  }

  /**
   * Fire the season-end bulletin set: champions headline + board verdict.
   * Accepts an optional summary object from season.endSeason
   * (e.g. {championTeamId, myPosition, promoted, relegated}). Anything missing
   * is derived from the live league table. Emits FM.EVENTS.SEASON_ENDED.
   * @param {?Object} summary
   * @returns {Array<NewsItem>}
   */
  function onSeasonEnd(summary) {
    summary = summary || {};
    var out = [];
    var lg = currentLeague();

    var championId = summary.championId || summary.championTeamId;
    if (!championId && lg && lg.table && lg.table.length) championId = lg.table[0].teamId;

    if (championId) {
      var champName = teamName(championId);
      out.push(pushNews({
        type: 'season_end',
        title: champName + ' are champions',
        body: champName + ' have won the title' +
              (lg ? ' in ' + lg.name : '') + '. Congratulations to the winners.',
        titleZh: champName + ' 夺得冠军！',
        bodyZh: champName + ' 赢得本赛季联赛冠军，恭喜！',
        meta: { championTeamId: championId, season: S().season }
      }));
    } else {
      out.push(pushNews({
        type: 'season_end',
        title: 'Season concludes',
        body: 'The curtain comes down on another campaign.',
        titleZh: '赛季落幕',
        bodyZh: '又一个赛季画上句号。',
        meta: { season: S().season }
      }));
    }

    var myPos = (summary.myPosition != null) ? summary.myPosition : myLeaguePosition();
    out.push(boardVerdictNews(myPos));

    // End-of-season award: top scorer in the human league (deterministic).
    var topScorer = leagueTopScorer(lg);
    if (topScorer) {
      out.push(awardNews({
        playerId: topScorer.id,
        title: topScorer.name + ' wins the Golden Boot',
        body: topScorer.name + ' finished as the division\'s top scorer with ' +
              (topScorer.seasonStats ? topScorer.seasonStats.goals : 0) + ' goals.',
        meta: { goals: topScorer.seasonStats ? topScorer.seasonStats.goals : 0 }
      }));
    }

    // Check board objective against the final standings.
    checkBoardObjective(summary);

    FM.bus.emit(FM.EVENTS.SEASON_ENDED, { championTeamId: championId, summary: summary });
    return out;
  }

  /** Find the top scorer across the teams of a league (for Golden Boot). */
  function leagueTopScorer(lg) {
    if (!lg || !lg.teamIds) return null;
    var best = null;
    for (var t = 0; t < lg.teamIds.length; t++) {
      var team = getTeam(lg.teamIds[t]);
      if (!team || !team.playerIds) continue;
      for (var i = 0; i < team.playerIds.length; i++) {
        var p = getPlayer(team.playerIds[i]);
        if (!p || !p.seasonStats) continue;
        if (!best || (p.seasonStats.goals || 0) > (best.seasonStats.goals || 0)) {
          if ((p.seasonStats.goals || 0) > 0) best = p;
        }
      }
    }
    return best;
  }

  /* =======================================================================
   * 10. WEEKLY ROLL  (the main per-week event tick)
   * ======================================================================= */

  /**
   * Maybe fire random events for the current week and return any NewsItems
   * produced. This is the contract's headline events.js entry point. It:
   *   - rolls a random story event (~40% of weeks), possibly a choice event,
   *   - fires milestone checks (free; only fires when a real milestone crossed),
   *   - occasionally drops a media talking point or a board mood note,
   *   - rolls the NEW_EVENTS pool (weight-based, ~35% chance one fires per week).
   * All randomness is seeded from the game state so a given week is reproducible
   * within a single save. Cosmetic-only; never required to be deterministic
   * across saves but is anyway.
   * @returns {Array<NewsItem>}
   */
  function weeklyRoll() {
    var out = [];
    var st = S();
    if (!st.myTeamId) return out;

    var rng = rngFor('weeklyRoll');

    // 1. Milestones — always checked (only fire on a genuine crossing).
    out = out.concat(checkMilestones());

    // 2. Random story event (~40% of weeks).
    if (chance(rng, 0.40)) {
      out = out.concat(fireRandomStory(rng));
    }

    // 3. Media talking point (~25% of weeks).
    if (chance(rng, 0.25)) {
      out.push(mediaTalkingPointNews(rng));
    }

    // 4. Board mood note (~15% of weeks, and only mid-season).
    if ((st.round || 0) > 2 && (st.round || 0) < FM.ROUNDS_PER_SEASON && chance(rng, 0.15)) {
      var mood = boardMoodNews();
      if (mood) out.push(mood);
    }

    // 5. NEW_EVENTS pool roll — weight-based, ~35% chance one fires per week.
    if (chance(rng, 0.35)) {
      var rngNew = rngFor('newEvent');
      var evt = rollNewEvent(rngNew);
      if (evt && typeof evt.apply === 'function') {
        var result = evt.apply(st, rngNew);
        if (result && result.title) {
          out.push(pushNews({
            type: 'random',
            title: result.title,
            body: result.body || '',
            titleZh: result.titleZh || '',
            bodyZh: result.bodyZh || '',
            meta: { kind: evt.group || 'event', eventType: evt.type }
          }));
        }
      }
    }

    // 6. Weekly morale decay toward neutral. weeklyRoll now OWNS the once/week
    //    decay: season.advanceWeek no longer decays it, and the UI's advanceRound
    //    calls weeklyRoll (NOT generateWeeklyEvents). Without this call morale
    //    would never regress to neutral after a win/loss streak.
    decayMorale();

    return out;
  }

  /**
   * Main-loop entry point requested by the module brief. Drives the full weekly
   * event pulse for the supplied state (defaults to the live FM.state):
   *   - rolls weekly random/board/media events (weeklyRoll),
   *   - applies the weekly morale decay toward neutral.
   * Returns the NewsItems produced so the caller / UI can surface them.
   *
   * NOTE: result-driven morale (applyResultMorale) and resultNews are fired by
   * the match/season flow per-result, NOT here, to avoid double-counting.
   * @param {GameState=} state  optional; if provided and not the live state, we
   *                            do NOT reassign FM.state (contract rule) — we only
   *                            read myTeamId/round from it for gating but still
   *                            mutate the live singleton the rest of the engine
   *                            shares. In practice callers pass FM.state.
   * @returns {Array<NewsItem>}
   */
  function generateWeeklyEvents(state) {
    // We never reassign FM.state; if a caller hands us the live state (the
    // normal case) we operate directly. If they hand us a *different* object we
    // still drive the live singleton, because every helper reads FM.state — this
    // keeps a single source of truth and honors the "never reassign" rule.
    // weeklyRoll already owns the once/week morale decay, so we must NOT call
    // decayMorale again here or morale would decay twice in a single week.
    var produced = weeklyRoll();
    return produced;
  }

  /* =======================================================================
   * 11. SMALL TEXT UTILITIES
   * ======================================================================= */

  /** 1 -> "1st", 2 -> "2nd", etc. */
  function ordinal(n) {
    n = Math.round(n || 0);
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  /** Map a 0..100 morale value to a word for board notes. */
  function moraleWord(m) {
    if (m >= 80) return 'excellent';
    if (m >= 65) return 'good';
    if (m >= 45) return 'steady';
    if (m >= 30) return 'low';
    return 'rock bottom';
  }

  /* =======================================================================
   * 12. PUBLIC API
   * Contract-mandated surface (events.js §5): weeklyRoll, pushNews, resultNews,
   * markRead. Plus the module brief's generateWeeklyEvents(state) and the
   * runtime hooks the season/match/transfer modules call into.
   * ======================================================================= */
  return {
    // --- contract-mandated (exact names/arity) ---
    weeklyRoll: weeklyRoll,
    pushNews: pushNews,
    resultNews: resultNews,
    markRead: markRead,

    // --- module-brief entry point ---
    generateWeeklyEvents: generateWeeklyEvents,

    // --- morale engine ---
    applyResultMorale: applyResultMorale,
    decayMorale: decayMorale,
    squadMorale: squadMorale,

    // --- season lifecycle bulletins ---
    onSeasonStart: onSeasonStart,
    onSeasonEnd: onSeasonEnd,

    // --- board / media ---
    boardExpectation: boardExpectation,
    boardSeasonExpectationNews: boardSeasonExpectationNews,
    boardMoodNews: boardMoodNews,
    boardVerdictNews: boardVerdictNews,
    mediaTalkingPointNews: mediaTalkingPointNews,

    // --- board confidence system ---
    initBoard: initBoard,
    updateBoardConfidence: updateBoardConfidence,
    checkBoardObjective: checkBoardObjective,
    pressConference: pressConference,
    onMatchResult: onMatchResult,

    // --- milestone / award / injury / transfer news builders ---
    checkMilestones: checkMilestones,
    injuryNews: injuryNews,
    transferNews: transferNews,
    awardNews: awardNews,

    // --- random story / choice events ---
    fireRandomStory: fireRandomStory,
    getPendingChoices: getPendingChoices,
    resolveChoice: resolveChoice,

    // --- feed helpers ---
    unreadCount: unreadCount,
    recentNews: recentNews
  };
})();
