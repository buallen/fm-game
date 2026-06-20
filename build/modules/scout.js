FM.scout = (function(){
'use strict';

var SCOUT_NAMES = ['Graham Walsh','Barry Noakes','Peter Finn','Declan Shore','Mick Foley',
  'Jim Carver','Alan Briggs','Tony Hart','Steve Oakes','Noel Chan',
  'Dave Moulton','Les Sharp','Phil Greer','Craig Bond','Andy Vance',
  'Ray Holt','Ted Bloom','Sam Kirby','Owen Pike','Frank Ince'];

function getScouts() {
  if (!FM.state.scouts) FM.state.scouts = [];
  return FM.state.scouts;
}

function initScouts(myTeamId) {
  if (!FM.state.scouts) FM.state.scouts = [];
  if (FM.state.scouts.length === 0) {
    FM.state.scouts.push({
      id: FM.nextId(), name: SCOUT_NAMES[0], region: 'any',
      skill: 2, status: 'idle', weeksLeft: 0, targetLeagueId: null,
      weeklyWage: 2000, reports: []
    });
  }
}

function initScoutsIfNeeded(myTeamId) {
  if (!FM.state.scouts || FM.state.scouts.length === 0) initScouts(myTeamId);
}

function getScout(id) {
  return getScouts().filter(function(s){ return s.id === id; })[0] || null;
}

function sendScout(scoutId, leagueId, weeks) {
  var s = getScout(scoutId);
  if (!s) return {ok:false, reason:'Scout not found'};
  if (s.status === 'scouting') return {ok:false, reason:'Already scouting'};
  weeks = Math.max(3, Math.min(8, weeks || 4));
  s.status = 'scouting'; s.targetLeagueId = leagueId; s.weeksLeft = weeks;
  s.reports = [];
  return {ok:true};
}

function recallScout(scoutId) {
  var s = getScout(scoutId);
  if (!s) return {ok:false};
  s.status = 'idle'; s.weeksLeft = 0; s.targetLeagueId = null;
  return {ok:true};
}

function rngInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
function rngPick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

function generateReport(scout, rng) {
  var leagueId = scout.targetLeagueId;
  var myTid = FM.state.myTeamId;
  var teamIds = [];
  if (leagueId && leagueId !== 'any') {
    (FM.state.leagues || []).forEach(function(lg) {
      if (lg.id === leagueId) teamIds = (lg.teamIds || []).slice();
    });
  } else {
    Object.keys(FM.state.teams || {}).forEach(function(tid) { teamIds.push(tid); });
  }
  teamIds = teamIds.filter(function(tid){ return tid !== myTid; });
  if (!teamIds.length) return [];
  var candidates = [];
  teamIds.forEach(function(tid) {
    var team = FM.state.teams[tid];
    if (!team) return;
    (team.playerIds || []).forEach(function(pid) {
      var p = FM.state.players[pid];
      if (p) candidates.push({p:p, teamName:team.name});
    });
  });
  if (!candidates.length) return [];
  var reports = [];
  var count = Math.min(3, candidates.length);
  for (var i = 0; i < count; i++) {
    var c = rngPick(rng, candidates);
    var p = c.p;
    var errorMargin = [20, 14, 8, 4, 1][Math.min(4, Math.max(0, scout.skill - 1))];
    var caEst = FM.clamp ? FM.clamp(p.ca + rngInt(rng, -errorMargin, errorMargin), 20, 99)
                         : Math.min(99, Math.max(20, p.ca + rngInt(rng, -errorMargin, errorMargin)));
    var paEst = FM.clamp ? FM.clamp(p.pa + rngInt(rng, -errorMargin*2, errorMargin*2), 20, 99)
                         : Math.min(99, Math.max(20, p.pa + rngInt(rng, -errorMargin*2, errorMargin*2)));
    reports.push({
      playerId: p.id, name: p.name, pos: p.pos, age: p.age, nat: p.nat || '???',
      caEstimate: caEst, paEstimate: paEst, teamName: c.teamName,
      summary: p.age < 22 ? 'Exciting prospect with upside.' : p.ca >= 75 ? 'Quality proven performer.' : 'Solid depth option.'
    });
  }
  return reports;
}

function weeklyScoutTick(rng) {
  if (!rng) rng = FM.makeRng ? FM.makeRng(FM.state.round * 999 + 7) : function(){ return 0.5; };
  getScouts().forEach(function(s) {
    if (s.status !== 'scouting') return;
    s.weeksLeft--;
    if (s.weeksLeft <= 0) {
      s.status = 'idle';
      var reports = generateReport(s, rng);
      s.reports = (s.reports || []).concat(reports);
      if (FM.state.news) {
        FM.state.news.push({
          title: 'Scout Report',
          body: s.name + ' returned from ' + (s.targetLeagueId || 'tour') + ' with assessments on ' + reports.length + ' player(s).',
          date: 'Season ' + FM.state.season + ' R' + FM.state.round,
          type: 'scout'
        });
      }
    }
  });
}

function getReports() {
  return getScouts().map(function(s) { return {scout:s, reports:s.reports||[]}; });
}

function hireScout(region, skill) {
  var scouts = getScouts();
  if (scouts.length >= 3) return {ok:false, reason:'Maximum 3 scouts allowed'};
  skill = Math.max(1, Math.min(5, skill || 2));
  var fee = skill * 25000;
  var weeklyWage = skill * 2000;
  var myTid = FM.state.myTeamId;
  var team = FM.state.teams[myTid];
  if (team && team.finances && team.finances.balance < fee) {
    return {ok:false, reason:'Insufficient funds (cost: ' + fee + ')'};
  }
  if (team && team.finances) team.finances.balance -= fee;
  var scout = {
    id: FM.nextId(),
    name: SCOUT_NAMES[scouts.length % SCOUT_NAMES.length],
    region: region || 'any',
    skill: skill, status: 'idle', weeksLeft: 0, targetLeagueId: null,
    weeklyWage: weeklyWage, reports: []
  };
  scouts.push(scout);
  return {ok:true, scout:scout};
}

function fireScout(scoutId) {
  var scouts = getScouts();
  var idx = scouts.map(function(s){return s.id;}).indexOf(scoutId);
  if (idx < 0) return {ok:false, reason:'Scout not found'};
  scouts.splice(idx, 1);
  return {ok:true};
}

function clearReports(scoutId) {
  var s = getScout(scoutId);
  if (s) s.reports = [];
}

return {initScouts:initScouts, initScoutsIfNeeded:initScoutsIfNeeded, getScout:getScout, sendScout:sendScout, recallScout:recallScout, weeklyScoutTick:weeklyScoutTick, getReports:getReports, hireScout:hireScout, fireScout:fireScout, clearReports:clearReports, getScouts:getScouts};
})();
