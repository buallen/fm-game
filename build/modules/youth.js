FM.youth = (function(){
  'use strict';

  var FIRST = ['Luca','Marco','Finn','Kai','Noah','Leon','Felix','Elias','Jonas','Emil',
                'James','Oliver','Harry','Tom','Ethan','Luis','Ivan','Mateo','Rayan','Nico'];
  var LAST = ['Silva','Muller','Davies','Santos','Berg','Rossi','Dubois','Weber','Nkosi','Petrov',
               'Walsh','Kim','Ito','Diaz','Mensah','Osei','Ferreira','Kuhn','Blanc','Yildiz'];

  function rngInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
  function rngPick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }

  function genYouthName(rng) {
    return rngPick(rng, FIRST) + ' ' + rngPick(rng, LAST);
  }

  function getYouthSquad(tid) {
    var team = FM.state.teams[tid];
    if (!team || !team._youthPlayers) return [];
    return team._youthPlayers.map(function(id){ return FM.state.players[id]; }).filter(Boolean);
  }

  function youthIntake(tid, rng) {
    var team = FM.state.teams[tid];
    if (!team) return;
    if (!team._youthPlayers) team._youthPlayers = [];
    var count = rngInt(rng, 2, 4);
    var positions = FM.POS_DETAIL || ['GK','CB','FB','CM','ST','WG','AM'];
    var added = [];
    for (var i = 0; i < count; i++) {
      var pos = rngPick(rng, positions);
      var ca = rngInt(rng, 38, 52);
      var pa = rngInt(rng, Math.max(ca + 15, 62), 82);
      var age = rngInt(rng, 16, 17);
      var p = FM.factory.makePlayer({
        name: genYouthName(rng),
        posDetail: pos, age: age, ca: ca, pa: pa,
        real: false, youth: true, nat: 'ENG'
      });
      p.id = FM.nextId();
      FM.state.players[p.id] = p;
      team._youthPlayers.push(p.id);
      added.push(p.name);
    }
    if (FM.state.news) {
      FM.state.news.push({
        title: 'Youth Intake',
        titleZh: '青训营新生报到',
        body: count + ' new talents joined the academy: ' + added.join(', '),
        bodyZh: count + ' 名新球员加入青训营：' + added.join('、'),
        date: 'Season ' + FM.state.season,
        type: 'youth'
      });
    }
  }

  function weeklyYouthDev(tid, rng) {
    var team = FM.state.teams[tid];
    if (!team || !team._youthPlayers || !team._youthPlayers.length) return;
    var attrs = FM.ATTRS || [];
    team._youthPlayers.forEach(function(id) {
      var p = FM.state.players[id];
      if (!p) return;
      if (rng() < 0.25) {
        var attr = rngPick(rng, attrs);
        if (attr && p[attr] !== undefined) {
          var gap = (p.pa || 70) - (p.ca || 50);
          if (gap > 3 && p[attr] < 90) {
            p[attr] = FM.clamp ? FM.clamp(p[attr] + 1, 1, 99) : Math.min(99, p[attr] + 1);
          }
        }
        if (FM.ratings && FM.ratings.computeCA) {
          p.ca = FM.ratings.computeCA(p);
        }
        if (p.ca >= (p.pa || 70) - 5) p._youthReady = true;
      }
    });
  }

  function promoteYouth(youthId) {
    var p = FM.state.players[youthId];
    if (!p) return {ok:false, reason:'Player not found'};
    var myTid = FM.state.myTeamId;
    var team = FM.state.teams[myTid];
    if (!team) return {ok:false, reason:'No team'};
    if (!team._youthPlayers) return {ok:false, reason:'Not in academy'};
    var idx = team._youthPlayers.indexOf(youthId);
    if (idx < 0) return {ok:false, reason:'Not in academy'};
    if (team.playerIds.length >= 30) return {ok:false, reason:'Squad full (max 30)'};
    team._youthPlayers.splice(idx, 1);
    team.playerIds.push(youthId);
    p.youth = false;
    p._youthReady = false;
    if (FM.state.news) {
      FM.state.news.push({title:'Youth Promotion', titleZh:'青训球员晋升', body: p.name + ' promoted from academy to first team.', bodyZh: p.name + ' 从青训营晋升一线队。', date:'Season '+FM.state.season, type:'youth'});
    }
    return {ok:true};
  }

  function rejectYouth(youthId) {
    var p = FM.state.players[youthId];
    if (!p) return {ok:false, reason:'Player not found'};
    var myTid = FM.state.myTeamId;
    var team = FM.state.teams[myTid];
    if (!team || !team._youthPlayers) return {ok:false, reason:'Not in academy'};
    var idx = team._youthPlayers.indexOf(youthId);
    if (idx >= 0) team._youthPlayers.splice(idx, 1);
    delete FM.state.players[youthId];
    if (FM.state.news) {
      FM.state.news.push({title:'Released from Academy', titleZh:'青训球员解约', body: (p.name||'Player') + ' has been released from the youth academy.', bodyZh: (p.name||'球员') + ' 已从青训营解约离开。', date:'Season '+FM.state.season, type:'youth'});
    }
    return {ok:true};
  }

  function seasonYouthIntake(tid, rng) {
    youthIntake(tid, rng);
  }

  return {youthIntake:youthIntake, weeklyYouthDev:weeklyYouthDev, promoteYouth:promoteYouth, rejectYouth:rejectYouth, getYouthSquad:getYouthSquad, seasonYouthIntake:seasonYouthIntake};
})();
