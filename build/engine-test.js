// Headless 引擎多赛季闭环 + 修复点断言（vm 沙箱，跳过 DOM 重的 pitch/ui）
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const BUILD = __dirname;
const MOD = path.join(BUILD, 'modules');

const store = {};
const localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; },
  clear: () => { for (const k in store) delete store[k]; },
  key: i => Object.keys(store)[i] || null,
  get length() { return Object.keys(store).length; }
};
const sandbox = {
  console, Math, JSON, Date, parseInt, parseFloat, isNaN, isFinite,
  String, Number, Boolean, Array, Object, Error, RegExp,
  setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
  requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, localStorage,
};
sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.self = sandbox;
vm.createContext(sandbox);

const ENGINE = ['contract','data','ratings','tactics','match','season','transfer','training','events','save'];
const srcPath = n => n === 'contract' ? path.join(BUILD, 'contract.js') : path.join(MOD, n + '.js');
for (const n of ENGINE) {
  try { vm.runInContext(fs.readFileSync(srcPath(n), 'utf8'), sandbox, { filename: n + '.js' }); }
  catch (e) { console.log('LOAD-FAIL', n, '::', e.message); process.exit(1); }
}
const FM = sandbox.FM;

let PASS = 0, FAIL = 0;
function assert(cond, label, detail) {
  if (cond) { PASS++; console.log('  PASS', label, detail !== undefined ? '(' + detail + ')' : ''); }
  else { FAIL++; console.log('  FAIL', label, detail !== undefined ? '(' + detail + ')' : ''); }
}
function caStats() {
  const cas = Object.values(FM.state.players).map(p => p.ca);
  const sum = cas.reduce((a, b) => a + b, 0);
  return { n: cas.length, min: Math.min.apply(null, cas), max: Math.max.apply(null, cas), avg: +(sum / cas.length).toFixed(1), at99: cas.filter(c => c >= 99).length };
}
function moraleStats() {
  const ms = Object.values(FM.state.players).map(p => p.morale);
  const sum = ms.reduce((a, b) => a + b, 0);
  return { avg: +(sum / ms.length).toFixed(1), min: Math.min.apply(null, ms), max: Math.max.apply(null, ms) };
}

console.log('=== 1. newGame ===');
FM.data.newGame({ managerName: 'TESTER', seed: 7777 });
const S = FM.state;
assert(S.leagues.length >= 2, 'leagues>=2', S.leagues.length);
assert(Object.keys(S.teams).length >= 20, 'teams>=20', Object.keys(S.teams).length);
assert(Object.keys(S.players).length >= 400, 'players>=400', Object.keys(S.players).length);
assert(S.myTeamId && S.teams[S.myTeamId], 'myTeam exists', S.myTeamId);
const base = caStats();
console.log('  CA baseline:', JSON.stringify(base));
assert(base.at99 < 30, 'baseline at99 small', base.at99);
assert(base.avg > 40 && base.avg < 80, 'baseline avg sane', base.avg);

console.log('\n=== 2. morale 衰减单元验证（修复点）===');
const tp = Object.values(S.players)[0];
tp.morale = 100; FM.events.weeklyRoll();
console.log('  morale 100 ->', tp.morale);
assert(tp.morale < 100, 'weeklyRoll 把过高 morale 拉向中性', tp.morale);
tp.morale = 0; FM.events.weeklyRoll();
console.log('  morale 0 ->', tp.morale);
assert(tp.morale > 0, 'weeklyRoll 把过低 morale 拉向中性', tp.morale);

console.log('\n=== 3. 多赛季滚动（4 季）+ 成长不爆炸 ===');
const teamIds = Object.keys(S.teams);
function advanceOneRound() {
  for (const tid of teamIds) { try { FM.training.trainWeek(tid); } catch (e) {} }
  try { FM.season.advanceWeek(); } catch (e) {}
  try { FM.events.weeklyRoll(); } catch (e) {}
  FM.season.playRound();
}
const history = [];
for (let s = 1; s <= 4; s++) {
  let guard = 0;
  while (!FM.season.isSeasonEnd() && guard < 40) { advanceOneRound(); guard++; }
  const sumry = FM.season.endSeason();
  const cs = caStats(), ms = moraleStats();
  history.push({ season: s, rounds: guard, ca: cs, morale: ms });
  console.log('  season', s, '| rounds', guard, '| CA', JSON.stringify(cs), '| morale', JSON.stringify(ms),
              '| champion', (sumry && (sumry.championId || sumry.champion)) || '?');
  assert(guard < 40, 'season ' + s + ' 正常结束（无失控循环）', guard);
}
const last = history[history.length - 1].ca;
assert(last.at99 < base.n * 0.15, '4 季后 ca>=99 未失控 (<15%)', last.at99 + '/' + base.n);
assert(last.avg > 45 && last.avg < 85, '4 季后 avg ca 仍合理', last.avg);
assert(FM.state.season >= 5, '滚动到第 5 赛季未崩', FM.state.season);

console.log('\n=== 4. 存档读档 + 私有字段保留（修复点）===');
const focusVal = (FM.training.FOCI && FM.training.FOCI[1]) || 'attack';
FM.training.setFocus(FM.state.myTeamId, focusVal);
const savedFocus = FM.state.teams[FM.state.myTeamId]._trainingFocus;
const pid = FM.state.teams[FM.state.myTeamId].playerIds[0];
FM.state.players[pid]._milestoneGoals = 5;
FM.state.players[pid]._trainingFocus = 'finishing';
console.log('  存档前 team._trainingFocus =', savedFocus, '| player._milestoneGoals = 5');
FM.save.save();
// 破坏 live state，再 load 还原
FM.state.teams[FM.state.myTeamId]._trainingFocus = 'WIPED';
FM.state.players[pid]._milestoneGoals = 999;
FM.state.players[pid]._trainingFocus = 'WIPED';
const ok = FM.save.load();
assert(ok !== false, 'save.load() 成功', ok);
const rTeam = FM.state.teams[FM.state.myTeamId];
const rP = FM.state.players[pid];
assert(rTeam && rTeam._trainingFocus === savedFocus, 'team._trainingFocus 经存读档保留', rTeam && rTeam._trainingFocus);
assert(rP && rP._milestoneGoals === 5, 'player._milestoneGoals 经存读档保留', rP && rP._milestoneGoals);
assert(rP && rP._trainingFocus === 'finishing', 'player._trainingFocus 经存读档保留', rP && rP._trainingFocus);

console.log('\n=== 汇总 ===');
console.log(FAIL === 0 ? ('✅ 全部通过  PASS ' + PASS) : ('❌ PASS ' + PASS + ' | FAIL ' + FAIL));
process.exit(FAIL > 0 ? 1 : 0);
