/* ===========================================================================
 * FM — Retro SEGA 16-bit Football Manager
 * ui.js  (load #12, last)  —  mount: FM.ui
 *
 * Screens, navigation, DOM rendering, all interaction wiring, the boot
 * bootstrap and the "continue" turn engine (training -> events -> my match
 * via pitch -> AI matches via season.playRound -> table/news -> season end).
 *
 * IRON RULE honoured: the IIFE body below runs at load time and NEVER calls
 * another FM.* module function. Every cross-module call lives inside a function
 * that runs later (at runtime, after FM.boot()).
 * =========================================================================== */
FM.ui = (function () {
  'use strict';

  /* =========================================================================
   * 0. Module-local state (no FM.* calls here)
   * ========================================================================= */
  var SCREENS = ['title', 'newGame', 'hub', 'squad', 'player', 'tactics',
    'fixtures', 'table', 'match', 'transfer', 'training', 'news',
    'finances', 'history', 'settings', 'youth', 'scouts', 'press'];

  // Nav items shown once a game is in progress. {screen,key}; the label is
  // resolved at render time via i18n so the nav re-translates on a lang flip.
  var NAV_ITEMS = [
    { screen: 'hub', key: 'nav.hub' },
    { screen: 'squad', key: 'nav.squad' },
    { screen: 'tactics', key: 'nav.tactics' },
    { screen: 'fixtures', key: 'nav.fixtures' },
    { screen: 'table', key: 'nav.table' },
    { screen: 'transfer', key: 'nav.transfer' },
    { screen: 'training', key: 'nav.training' },
    { screen: 'news', key: 'nav.news' },
    { screen: 'finances', key: 'nav.finances' },
    { screen: 'history', key: 'nav.history' },
    { screen: 'settings', key: 'nav.settings' }
  ];

  var current = 'title';      // active screen name
  var currentParams = null;   // params passed to the active screen
  var booted = false;         // guard: init() only runs once
  var subscribed = false;     // guard: bus subscriptions only attached once
  var pitchReady = false;     // guard: FM.pitch.init only called once per canvas
  var advancing = false;      // guard against re-entrant continue/turn
  // Pending new-game form selection (chosen team id before commit).
  var pendingTeamSel = null;
  // Name of the pending selection, used to re-highlight after a reseed.
  var selectedTeamName = null;

  /* =========================================================================
   * 1. Tiny DOM helpers (pure, no FM.* calls)
   * ========================================================================= */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function screenEl() { return document.getElementById('screen'); }
  function navEl() { return document.getElementById('nav'); }

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = String(txt);
    return n;
  }
  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }

  // Build a button element with a click handler (handler bound at runtime).
  function btn(label, cls, onClick, disabled) {
    var b = el('button', 'fm-btn' + (cls ? ' ' + cls : ''), label);
    if (disabled) b.setAttribute('disabled', 'disabled');
    else if (onClick) b.addEventListener('click', onClick);
    return b;
  }

  function panel(title, raised) {
    var p = el('div', 'fm-panel' + (raised ? ' fm-panel--raised' : ''));
    if (title) {
      var h = el('h3', 'fm-panel__title', title);
      p.appendChild(h);
    }
    return p;
  }

  function stat(label, value, valueCls) {
    var s = el('div', 'fm-stat');
    s.appendChild(el('span', 'fm-stat__label', label));
    var v = el('span', 'fm-stat__value' + (valueCls ? ' ' + valueCls : ''), value);
    s.appendChild(v);
    return s;
  }

  function pill(txt) { return el('span', 'fm-pill', txt); }
  function badge(txt, cls) { return el('span', 'fm-badge' + (cls ? ' ' + cls : ''), txt); }

  /* =========================================================================
   * 1b. i18n — UI STATIC TEXT ONLY.
   *
   * t(key, vars?) is a thin shorthand over FM.i18n.t. It degrades gracefully if
   * i18n.js is somehow absent (returns the raw key), so the UI never crashes.
   *
   * DICT below is the FULL bilingual key set for every static string ui.js
   * renders (en = original wording, zh = simplified Chinese). DYNAMIC content
   * (player/club/league names, news bodies, nationalities) is NEVER keyed here —
   * it stays in its source language. Registered via FM.i18n.extend at load time.
   * ========================================================================= */
  function t(key, vars) {
    try {
      if (FM.i18n && typeof FM.i18n.t === 'function') return FM.i18n.t(key, vars);
    } catch (e) { /* fall through */ }
    return String(key);
  }

  var DICT = {
    en: {
      // ---- nav ----
      'nav.hub': 'Office', 'nav.squad': 'Squad', 'nav.tactics': 'Tactics',
      'nav.fixtures': 'Fixtures', 'nav.table': 'Table', 'nav.transfer': 'Market',
      'nav.training': 'Training', 'nav.news': 'News', 'nav.finances': 'Finance',
      'nav.history': 'History', 'nav.settings': 'System',
      'nav.lang.en': 'EN', 'nav.lang.zh': '中文',

      // ---- buttons / actions ----
      'btn.continue': 'Continue', 'btn.newGame': 'New Career',
      'btn.deleteSave': 'Delete Save', 'btn.back': 'Back',
      'btn.start': 'Start Career', 'btn.roll': 'Roll', 'btn.next': 'Next',
      'btn.advance': 'Advance', 'btn.endSeason': 'End Season',
      'btn.playMatch': 'Play Match', 'btn.preMatchTactics': 'Pre-Match: Tactics',
      'btn.allNews': 'All News', 'btn.editLineup': 'Edit Lineup',
      'btn.autoPick': 'Auto-Pick XI', 'btn.autoPickBest': 'Auto-Pick Best XI',
      'btn.validate': 'Validate', 'btn.sell': 'Sell Player',
      'btn.makeOffer': 'Make Offer', 'btn.buy': 'Buy', 'btn.select': 'Select',
      'btn.cancel': 'Cancel', 'btn.markAllRead': 'Mark All Read',
      'btn.save': 'Save Game', 'btn.exportSave': 'Export Save',
      'btn.importSave': 'Import Save', 'btn.exportWorld': 'Export World Data',
      'btn.importWorld': 'Import World Data', 'btn.import': 'Import',
      'btn.export': 'Export', 'btn.selectAll': 'Select All',
      'btn.download': 'Download', 'btn.chooseFile': 'Choose File…',
      'btn.abandon': 'Abandon → Title', 'btn.backTitle': 'Back to Title',
      'btn.office': 'Office', 'btn.nextSeason': 'Start Next Season',
      'btn.viewHistory': 'View History', 'btn.kickOff': 'Kick Off',
      'btn.simulateFast': 'Simulate (Fast)', 'btn.toTeams': 'Pick Club →',
      'btn.changeLeague': '← Change League',

      // ---- screen titles / headers ----
      'screen.title.h1': 'FM 16', 'screen.title.h2': 'RETRO FOOTBALL MANAGER',
      'screen.title.sub': 'A 16-BIT MANAGEMENT CAREER',
      'screen.title.hint': 'PRESS NEW CAREER TO PICK YOUR CLUB',
      'screen.newGame': 'NEW CAREER',
      'screen.chooseLeague': 'CHOOSE A LEAGUE',
      'screen.chooseClub': 'CHOOSE YOUR CLUB',
      'screen.nextMatch': 'NEXT MATCH', 'screen.finances': 'FINANCES',
      'screen.squad': 'SQUAD', 'screen.latestNews': 'LATEST NEWS',
      'screen.tactics': 'TACTICS', 'screen.startingXI': 'STARTING XI',
      'screen.swap': 'SWAP', 'screen.fixtures': 'FIXTURES',
      'screen.table': 'LEAGUE TABLE', 'screen.transfer': 'TRANSFER MARKET',
      'screen.availablePlayers': 'AVAILABLE PLAYERS', 'screen.training': 'TRAINING',
      'screen.devWatch': 'DEVELOPMENT WATCH', 'screen.news': 'NEWS FEED',
      'screen.finances.full': 'FINANCES', 'screen.wageBill': 'WAGE BILL',
      'screen.history': 'CAREER HISTORY', 'screen.settings': 'SYSTEM',
      'screen.attributes': 'ATTRIBUTES', 'screen.thisSeason': 'THIS SEASON',
      'screen.careerHistory': 'CAREER HISTORY', 'screen.noMatch': 'NO MATCH',
      'screen.roundResults': 'ROUND {n} RESULTS', 'screen.otherResults': 'OTHER RESULTS',
      'screen.standings': 'STANDINGS', 'screen.seasonReview': 'SEASON {n} — REVIEW',
      'screen.topScorers': 'TOP SCORERS', 'screen.exportSave': 'EXPORT SAVE — COPY THIS STRING',
      'screen.exportWorld': 'EXPORT WORLD — COPY OR DOWNLOAD',
      'screen.importWorld': 'IMPORT WORLD DATA',
      'screen.dataIO': 'WORLD DATA', 'screen.dataNotice': 'DATA NOTICE',
      'screen.gamePrefs': 'GAME PREFERENCES', 'screen.saveManage': 'SAVE MANAGEMENT',

      // ---- inline labels ----
      'label.managerName': 'Manager Name:', 'label.worldSeed': 'World Seed:',
      'label.formation': 'Formation:', 'label.mentality': 'Mentality:',
      'label.tempo': 'Tempo:', 'label.pressing': 'Pressing:',
      'label.aggression': 'Aggression:', 'label.pos': 'Pos:',
      'label.difficulty': 'Difficulty:', 'label.language': 'Language:',
      'label.window': 'WINDOW', 'label.budget': 'BUDGET',
      'label.balance': 'Balance', 'label.transferBudget': 'Transfer Budget',
      'label.wageBudget': 'Wage Budget', 'label.weeklyWages': 'Weekly Wages',
      'label.players': 'Players', 'label.squadRating': 'Squad Rating',
      'label.injured': 'Injured', 'label.fitness': 'FITNESS',
      'label.morale': 'MORALE', 'label.form': 'FORM', 'label.value': 'VALUE',
      'label.wage': 'WAGE', 'label.contract': 'CONTRACT', 'label.apps': 'APPS',
      'label.goals': 'GOALS', 'label.assists': 'ASSISTS', 'label.clnSht': 'CLN SHT',
      'label.avgRtg': 'AVG RTG', 'label.age': 'AGE', 'label.nat': 'Nat',
      'label.rep': 'REP', 'label.clubs': 'CLUBS', 'label.country': 'COUNTRY',
      'label.tier': 'TIER', 'label.wageHeadroom': 'Wage Headroom',
      'label.wageBillWeekly': 'Current Wage Bill (weekly)',
      'label.wageBudgetWeekly': 'Wage Budget (weekly)',

      // ---- table headers ----
      'th.pos': 'Pos', 'th.name': 'Name', 'th.age': 'Age', 'th.ca': 'CA',
      'th.pa': 'PA', 'th.fit': 'Fit', 'th.mor': 'Mor', 'th.frm': 'Frm',
      'th.apps': 'Apps', 'th.gls': 'Gls', 'th.ast': 'Ast', 'th.val': 'Val',
      'th.slot': 'Slot', 'th.player': 'Player', 'th.swap': 'Swap',
      'th.roleFit': 'Role Fit', 'th.status': 'Status', 'th.nat': 'Nat',
      'th.rnd': 'Rnd', 'th.home': 'Home', 'th.score': 'Score', 'th.away': 'Away',
      'th.rank': '#', 'th.team': 'Team', 'th.p': 'P', 'th.w': 'W', 'th.d': 'D',
      'th.l': 'L', 'th.gf': 'GF', 'th.ga': 'GA', 'th.gd': 'GD', 'th.pts': 'Pts',
      'th.asking': 'Asking', 'th.owner': 'Owner', 'th.gap': 'Gap',
      'th.wagePerWk': 'Wage/wk', 'th.years': 'Years', 'th.season': 'Season',
      'th.avg': 'Avg', 'th.champion': 'Champion', 'th.myPos': 'My Pos',
      'th.myPts': 'My Pts', 'th.promoted': 'Promoted', 'th.relegated': 'Relegated',

      // ---- messages / toasts ----
      'msg.careerLoaded': 'Career loaded',
      'msg.saveCorrupt': 'Save corrupt — start new',
      'msg.saveDeleted': 'Save deleted',
      'msg.enterName': 'Enter a manager name',
      'msg.pickClub': 'Pick a club first', 'msg.pickLeague': 'Pick a league first',
      'msg.couldNotStart': 'Could not start career',
      'msg.welcome': 'Welcome, {name}', 'msg.bestXI': 'Best XI selected',
      'msg.formationSet': 'Formation: {name}', 'msg.lineupValid': 'Lineup valid',
      'msg.invalidLineup': 'Invalid: {reason}', 'msg.selected': '{name} selected',
      'msg.soldFor': 'Sold for {amount}', 'msg.saleFailed': 'Sale failed: {reason}',
      'msg.signedFor': '{name} signed for {amount}',
      'msg.offerRejected': 'Offer rejected: {reason}',
      'msg.windowClosed': 'Transfer window is closed',
      'msg.alreadyYours': 'Already your player', 'msg.invalidOffer': 'Invalid offer',
      'msg.trainingFocus': 'Training focus: {focus}', 'msg.matchError': 'Match engine error',
      'msg.gameSaved': 'Game saved', 'msg.saveFailed': 'Save failed',
      'msg.saveImported': 'Save imported', 'msg.importFailed': 'Import failed — bad data',
      'msg.exportFailed': 'Export failed',
      'msg.worldImportOk': 'World imported: +{leagues} leagues, +{nations} nations',
      'msg.worldImportFail': 'World import failed: {reason}',
      'msg.worldExportFail': 'World export failed',
      'msg.fileReadFail': 'Could not read file',
      'msg.seasonBegins': 'Season {n} begins',
      'msg.langSet': 'Language: {lang}',

      // ---- generic / prompts ----
      'txt.sortedByAbility': 'Sorted by ability. Click a player for the full card.',
      'txt.pickPlayerSlot': 'Pick a player to fill this position. Out-of-position players show a fitness penalty.',
      'txt.noCareer': 'NO CAREER LOADED', 'txt.noLeague': 'NO LEAGUE',
      'txt.playerNotFound': 'PLAYER NOT FOUND', 'txt.freeAgent': 'FREE AGENT',
      'txt.empty': '— EMPTY —', 'txt.noNewsYet': 'No news yet.',
      'txt.noNewsPlay': 'No news yet. Play a match to generate headlines.',
      'txt.noPlayers': 'No players available right now.',
      'txt.noFixtures': 'No other fixtures.', 'txt.noFixtureRound': 'NO FIXTURE THIS ROUND.',
      'txt.seasonComplete': 'SEASON COMPLETE — TIME TO WRAP UP.',
      'txt.trainingHint': 'Pick a weekly training focus. It nudges relevant attributes between matches and shapes youth growth at season end.',
      'txt.noSeasons': 'No completed seasons yet. Finish a season to build your legacy.',
      'txt.noCareerProgress': 'No career in progress.',
      'txt.injured': 'INJURED', 'txt.inj': 'INJ', 'txt.injuredOut': 'Out for approximately {days} days.',
      'txt.promoLegend': 'top {n}', 'txt.relegLegend': 'bottom {n}',
      'txt.windowOpen': 'OPEN', 'txt.windowClosed': 'CLOSED',
      'txt.kickoffSoon': 'KICKOFF SOON', 'txt.fullTime': 'FULL TIME',
      'txt.roundAdvanced': 'ROUND ADVANCED — NO FIXTURE FOR YOU.',
      'txt.win': 'WIN!', 'txt.defeat': 'DEFEAT', 'txt.draw': 'DRAW',
      'txt.champions': 'CHAMPIONS', 'txt.youWonTitle': 'YOU WON THE TITLE!',
      'txt.youFinished': 'YOU FINISHED #{pos}', 'txt.promoted': 'PROMOTED!',
      'txt.relegated': 'RELEGATED…', 'txt.seasonCompleteTitle': 'SEASON COMPLETE',
      'txt.exportHint': 'Copy this string to back up or share. Re-import via Import.',
      'txt.importWorldHint': 'Paste a world JSON blob below, or choose a .json file, then Import.',
      'txt.pasteSave': 'Paste an exported save string:',
      'txt.offerPrompt': 'Offer for {name} (asking {ask})?\nYour budget: {budget}',
      'txt.confirmAbandon': 'Return to title? Unsaved progress will be lost.',
      'txt.confirmDelete': 'Permanently delete the saved career?',
      'txt.fast': 'Fast', 'txt.on': 'ON', 'txt.off': 'OFF',
      'txt.fastMatch': 'Fast Match', 'txt.sound': 'Sound',
      'txt.manager': 'MANAGER', 'txt.season': 'SEASON', 'txt.round': 'ROUND',
      'txt.leaguePos': 'LEAGUE POS', 'txt.free': 'FREE', 'txt.home': 'HOME',
      'txt.away': 'AWAY', 'txt.vs': 'vs', 'txt.current': 'CURRENT',
      'txt.xi': 'XI', 'txt.bench': 'BENCH', 'txt.promo': 'PROMO',
      'txt.releg': 'RELEG', 'txt.motm': 'MOTM', 'txt.you': 'YOU',
      'txt.nextMark': 'NEXT', 'txt.advanceRound': 'Advance Round',
      'screen.error': 'SCREEN ERROR', 'txt.renderError': 'Something went wrong rendering "{name}".',
      'btn.backOffice': 'Back to Office', 'btn.backTitle2': 'Back to Title',

      // ---- disclaimer ----
      'disclaimer.title': 'DATA NOTICE'
    },
    zh: {
      // ---- nav ----
      'nav.hub': '俱乐部', 'nav.squad': '阵容', 'nav.tactics': '战术',
      'nav.fixtures': '赛程', 'nav.table': '积分榜', 'nav.transfer': '转会',
      'nav.training': '训练', 'nav.news': '新闻', 'nav.finances': '财务',
      'nav.history': '历史', 'nav.settings': '系统',
      'nav.lang.en': 'EN', 'nav.lang.zh': '中文',

      // ---- buttons / actions ----
      'btn.continue': '继续', 'btn.newGame': '新的生涯',
      'btn.deleteSave': '删除存档', 'btn.back': '返回',
      'btn.start': '开始生涯', 'btn.roll': '随机', 'btn.next': '下一步',
      'btn.advance': '推进', 'btn.endSeason': '结束赛季',
      'btn.playMatch': '进行比赛', 'btn.preMatchTactics': '赛前战术',
      'btn.allNews': '全部新闻', 'btn.editLineup': '编辑阵容',
      'btn.autoPick': '自动选首发', 'btn.autoPickBest': '自动选最佳首发',
      'btn.validate': '校验', 'btn.sell': '出售球员',
      'btn.makeOffer': '报价', 'btn.buy': '购买', 'btn.select': '选择',
      'btn.cancel': '取消', 'btn.markAllRead': '全部标为已读',
      'btn.save': '保存游戏', 'btn.exportSave': '导出存档',
      'btn.importSave': '导入存档', 'btn.exportWorld': '导出世界数据',
      'btn.importWorld': '导入世界数据', 'btn.import': '导入',
      'btn.export': '导出', 'btn.selectAll': '全选',
      'btn.download': '下载', 'btn.chooseFile': '选择文件…',
      'btn.abandon': '放弃 → 标题', 'btn.backTitle': '返回标题',
      'btn.office': '俱乐部', 'btn.nextSeason': '开始下个赛季',
      'btn.viewHistory': '查看历史', 'btn.kickOff': '开球',
      'btn.simulateFast': '快速模拟', 'btn.toTeams': '选择俱乐部 →',
      'btn.changeLeague': '← 更换联赛',

      // ---- screen titles / headers ----
      'screen.title.h1': 'FM 16', 'screen.title.h2': '复古足球经理',
      'screen.title.sub': '16 位机管理生涯',
      'screen.title.hint': '按「新的生涯」挑选你的俱乐部',
      'screen.newGame': '新的生涯',
      'screen.chooseLeague': '选择联赛',
      'screen.chooseClub': '选择你的俱乐部',
      'screen.nextMatch': '下一场比赛', 'screen.finances': '财务',
      'screen.squad': '阵容', 'screen.latestNews': '最新新闻',
      'screen.tactics': '战术', 'screen.startingXI': '首发十一人',
      'screen.swap': '换人', 'screen.fixtures': '赛程',
      'screen.table': '联赛积分榜', 'screen.transfer': '转会市场',
      'screen.availablePlayers': '可签下球员', 'screen.training': '训练',
      'screen.devWatch': '发展观察', 'screen.news': '新闻动态',
      'screen.finances.full': '财务', 'screen.wageBill': '薪资账单',
      'screen.history': '生涯历史', 'screen.settings': '系统',
      'screen.attributes': '属性', 'screen.thisSeason': '本赛季',
      'screen.careerHistory': '生涯历史', 'screen.noMatch': '无比赛',
      'screen.roundResults': '第 {n} 轮结果', 'screen.otherResults': '其他比赛结果',
      'screen.standings': '积分榜', 'screen.seasonReview': '第 {n} 赛季 — 回顾',
      'screen.topScorers': '射手榜', 'screen.exportSave': '导出存档 — 复制此字符串',
      'screen.exportWorld': '导出世界 — 复制或下载',
      'screen.importWorld': '导入世界数据',
      'screen.dataIO': '世界数据', 'screen.dataNotice': '数据声明',
      'screen.gamePrefs': '游戏设置', 'screen.saveManage': '存档管理',

      // ---- inline labels ----
      'label.managerName': '经理姓名：', 'label.worldSeed': '世界种子：',
      'label.formation': '阵型：', 'label.mentality': '心态：',
      'label.tempo': '节奏：', 'label.pressing': '逼抢：',
      'label.aggression': '凶悍度：', 'label.pos': '位置：',
      'label.difficulty': '难度：', 'label.language': '语言：',
      'label.window': '窗口', 'label.budget': '预算',
      'label.balance': '余额', 'label.transferBudget': '转会预算',
      'label.wageBudget': '薪资预算', 'label.weeklyWages': '周薪总额',
      'label.players': '球员数', 'label.squadRating': '阵容评分',
      'label.injured': '受伤', 'label.fitness': '体能',
      'label.morale': '士气', 'label.form': '状态', 'label.value': '身价',
      'label.wage': '周薪', 'label.contract': '合同', 'label.apps': '出场',
      'label.goals': '进球', 'label.assists': '助攻', 'label.clnSht': '零封',
      'label.avgRtg': '平均评分', 'label.age': '年龄', 'label.nat': '国籍',
      'label.rep': '声望', 'label.clubs': '俱乐部', 'label.country': '国家',
      'label.tier': '级别', 'label.wageHeadroom': '薪资余量',
      'label.wageBillWeekly': '当前周薪账单',
      'label.wageBudgetWeekly': '周薪预算',

      // ---- table headers ----
      'th.pos': '位置', 'th.name': '姓名', 'th.age': '年龄', 'th.ca': '能力',
      'th.pa': '潜力', 'th.fit': '体能', 'th.mor': '士气', 'th.frm': '状态',
      'th.apps': '出场', 'th.gls': '进球', 'th.ast': '助攻', 'th.val': '身价',
      'th.slot': '位置', 'th.player': '球员', 'th.swap': '替换',
      'th.roleFit': '位置适配', 'th.status': '状态', 'th.nat': '国籍',
      'th.rnd': '轮', 'th.home': '主队', 'th.score': '比分', 'th.away': '客队',
      'th.rank': '#', 'th.team': '球队', 'th.p': '赛', 'th.w': '胜', 'th.d': '平',
      'th.l': '负', 'th.gf': '进', 'th.ga': '失', 'th.gd': '净', 'th.pts': '分',
      'th.asking': '要价', 'th.owner': '所属', 'th.gap': '差距',
      'th.wagePerWk': '周薪', 'th.years': '年限', 'th.season': '赛季',
      'th.avg': '均分', 'th.champion': '冠军', 'th.myPos': '我的排名',
      'th.myPts': '我的积分', 'th.promoted': '升级', 'th.relegated': '降级',

      // ---- messages / toasts ----
      'msg.careerLoaded': '已读取生涯',
      'msg.saveCorrupt': '存档损坏 — 请重新开始',
      'msg.saveDeleted': '存档已删除',
      'msg.enterName': '请输入经理姓名',
      'msg.pickClub': '请先选择俱乐部', 'msg.pickLeague': '请先选择联赛',
      'msg.couldNotStart': '无法开始生涯',
      'msg.welcome': '欢迎，{name}', 'msg.bestXI': '已选出最佳首发',
      'msg.formationSet': '阵型：{name}', 'msg.lineupValid': '阵容有效',
      'msg.invalidLineup': '无效：{reason}', 'msg.selected': '已选择 {name}',
      'msg.soldFor': '以 {amount} 售出', 'msg.saleFailed': '出售失败：{reason}',
      'msg.signedFor': '{name} 以 {amount} 签下',
      'msg.offerRejected': '报价被拒：{reason}',
      'msg.windowClosed': '转会窗口已关闭',
      'msg.alreadyYours': '已是你的球员', 'msg.invalidOffer': '无效报价',
      'msg.trainingFocus': '训练重点：{focus}', 'msg.matchError': '比赛引擎错误',
      'msg.gameSaved': '游戏已保存', 'msg.saveFailed': '保存失败',
      'msg.saveImported': '存档已导入', 'msg.importFailed': '导入失败 — 数据有误',
      'msg.exportFailed': '导出失败',
      'msg.worldImportOk': '世界已导入：+{leagues} 个联赛，+{nations} 个国家队',
      'msg.worldImportFail': '世界导入失败：{reason}',
      'msg.worldExportFail': '世界导出失败',
      'msg.fileReadFail': '无法读取文件',
      'msg.seasonBegins': '第 {n} 赛季开始',
      'msg.langSet': '语言：{lang}',

      // ---- generic / prompts ----
      'txt.sortedByAbility': '按能力排序。点击球员查看完整资料卡。',
      'txt.pickPlayerSlot': '挑选一名球员填补此位置。非本职位置的球员会有适配惩罚。',
      'txt.noCareer': '未读取生涯', 'txt.noLeague': '无联赛',
      'txt.playerNotFound': '未找到球员', 'txt.freeAgent': '自由球员',
      'txt.empty': '— 空缺 —', 'txt.noNewsYet': '暂无新闻。',
      'txt.noNewsPlay': '暂无新闻。进行一场比赛以产生头条。',
      'txt.noPlayers': '当前没有可签下的球员。',
      'txt.noFixtures': '没有其他比赛。', 'txt.noFixtureRound': '本轮无你的比赛。',
      'txt.seasonComplete': '赛季结束 — 该收官了。',
      'txt.trainingHint': '选择每周训练重点。它会在比赛之间提升相关属性，并影响赛季末的年轻球员成长。',
      'txt.noSeasons': '尚未完成任何赛季。完成一个赛季来建立你的传奇。',
      'txt.noCareerProgress': '当前没有进行中的生涯。',
      'txt.injured': '受伤', 'txt.inj': '伤', 'txt.injuredOut': '预计缺阵约 {days} 天。',
      'txt.promoLegend': '前 {n} 名', 'txt.relegLegend': '后 {n} 名',
      'txt.windowOpen': '开放', 'txt.windowClosed': '关闭',
      'txt.kickoffSoon': '即将开球', 'txt.fullTime': '全场结束',
      'txt.roundAdvanced': '本轮已推进 — 你没有比赛。',
      'txt.win': '胜！', 'txt.defeat': '负', 'txt.draw': '平',
      'txt.champions': '冠军', 'txt.youWonTitle': '你赢得了冠军！',
      'txt.youFinished': '你排名第 {pos}', 'txt.promoted': '升级！',
      'txt.relegated': '降级…', 'txt.seasonCompleteTitle': '赛季结束',
      'txt.exportHint': '复制此字符串以备份或分享。可通过「导入」重新载入。',
      'txt.importWorldHint': '在下方粘贴世界 JSON 数据，或选择一个 .json 文件，然后点击导入。',
      'txt.pasteSave': '粘贴导出的存档字符串：',
      'txt.offerPrompt': '为 {name} 报价（要价 {ask}）？\n你的预算：{budget}',
      'txt.confirmAbandon': '返回标题？未保存的进度将丢失。',
      'txt.confirmDelete': '永久删除已保存的生涯？',
      'txt.fast': '快速', 'txt.on': '开', 'txt.off': '关',
      'txt.fastMatch': '快速比赛', 'txt.sound': '声音',
      'txt.manager': '经理', 'txt.season': '赛季', 'txt.round': '轮次',
      'txt.leaguePos': '联赛排名', 'txt.free': '自由', 'txt.home': '主场',
      'txt.away': '客场', 'txt.vs': '对', 'txt.current': '当前',
      'txt.xi': '首发', 'txt.bench': '替补', 'txt.promo': '升级',
      'txt.releg': '降级', 'txt.motm': '最佳球员', 'txt.you': '你',
      'txt.nextMark': '下一场', 'txt.advanceRound': '推进一轮',
      'screen.error': '页面错误', 'txt.renderError': '渲染「{name}」时出错。',
      'btn.backOffice': '返回俱乐部', 'btn.backTitle2': '返回标题',

      // ---- disclaimer ----
      'disclaimer.title': '数据声明'
    }
  };

  // Register the full key set with the i18n engine at LOAD time. This is the
  // ONLY load-time FM.* touch and it is a pure data merge (no game logic):
  // FM.i18n.extend just copies keys into its private dict. Guarded so a missing
  // i18n.js never breaks ui.js boot.
  try {
    if (FM.i18n && typeof FM.i18n.extend === 'function') FM.i18n.extend(DICT.en, DICT.zh);
  } catch (e) { /* non-fatal */ }

  // Disclaimer banner (fm-disclaimer markup from shell.html). Rendered on the
  // title / new-game / settings screens. The body is the active-language
  // disclaimer.data (pre-seeded by i18n.js from FM.DISCLAIMER).
  function disclaimerBanner() {
    var box = el('div', 'fm-disclaimer');
    box.appendChild(el('span', 'fm-disclaimer__title', t('disclaimer.title')));
    box.appendChild(document.createTextNode(t('disclaimer.data')));
    return box;
  }

  /* =========================================================================
   * 2. Formatting helpers (read FM.* constants only — allowed at runtime)
   * ========================================================================= */
  // Compact integer "credits" formatting, no decimals (contract §0.8).
  function money(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0;
    var a = Math.abs(n);
    var out;
    if (a >= 1000000) out = trimNum(a / 1000000) + 'M';
    else if (a >= 1000) out = trimNum(a / 1000) + 'K';
    else out = String(a);
    return (neg ? '-' : '') + out + ' cr';
  }
  function trimNum(x) {
    var s = (Math.round(x * 10) / 10).toString();
    return s;
  }
  // Wrap money in a coloured node.
  function moneyNode(n) {
    var node = el('span', 'fm-money' + ((Number(n) || 0) < 0 ? ' fm-money--neg' : ''), money(n));
    return node;
  }
  function plusMinus(n) {
    n = Math.round(Number(n) || 0);
    return (n > 0 ? '+' : '') + n;
  }
  // Map a 0..99 attr to a quality class for the bar.
  function attrClass(v) {
    if (v >= 75) return 'fm-attr--good';
    if (v >= 50) return 'fm-attr--ok';
    return 'fm-attr--low';
  }

  /* =========================================================================
   * 3. Safe state accessors (runtime). All guard against an empty world so
   *    every screen degrades gracefully on boot / before a game exists.
   * ========================================================================= */
  function S() { return FM.state; }
  function hasGame() {
    var s = FM.state;
    return !!(s && s.myTeamId && s.teams && s.teams[s.myTeamId]);
  }
  function myTeam() {
    var s = FM.state;
    if (!s || !s.myTeamId) return null;
    return s.teams ? s.teams[s.myTeamId] : null;
  }
  function team(id) { return (FM.state.teams && FM.state.teams[id]) || null; }
  function player(id) { return (FM.state.players && FM.state.players[id]) || null; }
  function teamName(id) { var t = team(id); return t ? t.name : '???'; }
  function teamShort(id) { var t = team(id); return t ? t.short : '???'; }

  // Bilingual display helpers — use only in render paths, not in logic.
  function dispTeam(id) {
    var t = team(id); if (!t) return '???';
    try { return FM.bilingual ? FM.bilingual.club(t.name, 'zh') : t.name; } catch(e) { return t.name; }
  }
  function dispTeamFull(id) {
    var t = team(id); if (!t) return '???';
    try { return FM.bilingual ? FM.bilingual.club(t.name, 'both') : t.name; } catch(e) { return t.name; }
  }
  function dispLeague(lg) {
    if (!lg) return '';
    try { return FM.bilingual ? FM.bilingual.league(lg.name, 'zh') : lg.name; } catch(e) { return lg.name; }
  }
  function dispPlayer(p) {
    if (!p || !p.name) return '???';
    try { return FM.bilingual ? FM.bilingual.player(p.name, 'zh') : p.name; } catch(e) { return p.name; }
  }
  function dispNat(code) {
    try { return FM.bilingual ? FM.bilingual.nat(code) : code; } catch(e) { return code; }
  }
  function dispPos(code) {
    try { return FM.bilingual ? FM.bilingual.pos(code) : code; } catch(e) { return code; }
  }

  // Players of a team (array of Player objects, skipping missing ids).
  function squadOf(t) {
    var out = [];
    if (!t || !t.playerIds) return out;
    for (var i = 0; i < t.playerIds.length; i++) {
      var p = player(t.playerIds[i]);
      if (p) out.push(p);
    }
    return out;
  }

  // The league my team is in (fallback to first league or null).
  function myLeague() {
    var s = FM.state;
    if (!s || !s.leagues || !s.leagues.length) return null;
    var t = myTeam();
    if (t && t.leagueId) {
      for (var i = 0; i < s.leagues.length; i++) {
        if (s.leagues[i].id === t.leagueId) return s.leagues[i];
      }
    }
    return s.leagues[0] || null;
  }

  /* =========================================================================
   * 4. Navigation rendering
   * ========================================================================= */
  function renderNav() {
    var nav = navEl();
    if (!nav) return;
    // Keep the brand span (first child), remove injected items.
    var brand = nav.querySelector('.fm-nav__brand');
    clear(nav);
    if (brand) nav.appendChild(brand);
    else {
      var b = el('span', 'fm-nav__brand', 'FM 16');
      nav.appendChild(b);
    }
    if (!hasGame()) {
      // Even pre-game, offer the language toggle so the title/new-game chrome
      // can be flipped before a career exists.
      nav.appendChild(langToggle());
      return; // no game nav items on the title / pre-game screens
    }

    for (var i = 0; i < NAV_ITEMS.length; i++) {
      (function (item) {
        var label = t(item.key);
        var cls = 'fm-nav__item' + (current === item.screen ? ' fm-nav__item--active' : '');
        var b = el('button', cls, label);
        // Unread news indicator on the News tab.
        if (item.screen === 'news') {
          var unread = unreadNewsCount();
          if (unread > 0) b.textContent = label + ' (' + unread + ')';
        }
        b.addEventListener('click', function () { show(item.screen); });
        navEl().appendChild(b);
      })(NAV_ITEMS[i]);
    }

    // Language toggle (EN / 中文) pinned to the right of the nav.
    nav.appendChild(langToggle());
  }

  // Build the EN / 中文 language switch. Clicking sets the language (which writes
  // settings.lang + emits STATE_CHANGED) and immediately re-renders the UI.
  function langToggle() {
    var wrap = el('div', 'fm-lang');
    var langs = (FM.i18n && FM.i18n.LANGS) ? FM.i18n.LANGS : ['en', 'zh'];
    var active = (FM.i18n && FM.i18n.lang) ? FM.i18n.lang : 'en';
    for (var i = 0; i < langs.length; i++) {
      (function (code) {
        var cls = 'fm-lang__btn' + (code === active ? ' fm-lang__btn--active' : '');
        var b = el('button', cls, t('nav.lang.' + code));
        b.addEventListener('click', function () {
          if (code === ((FM.i18n && FM.i18n.lang) || 'en')) return;
          try { if (FM.i18n && FM.i18n.setLang) FM.i18n.setLang(code); } catch (e) { }
          // Persist the chosen language into the save if a game is in progress.
          if (hasGame()) { try { FM.save.save(); } catch (e) { } }
          refresh();
        });
        wrap.appendChild(b);
      })(langs[i]);
    }
    return wrap;
  }

  function unreadNewsCount() {
    var s = FM.state;
    if (!s || !s.news) return 0;
    var c = 0;
    for (var i = 0; i < s.news.length; i++) if (!s.news[i].read) c++;
    return c;
  }

  /* =========================================================================
   * 5. Toast
   * ========================================================================= */
  var toastTimer = null;
  function toast(msg, kind) {
    // Remove any existing toast first.
    var old = document.querySelector('.fm-toast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }

    var t = el('div', 'fm-toast' + (kind === 'danger' ? ' fm-toast--danger' : ''), msg);
    if (kind === 'warn') t.style.borderColor = FM.COLORS.warn;
    document.body.appendChild(t);
    toastTimer = setTimeout(function () {
      if (t.parentNode) t.parentNode.removeChild(t);
      toastTimer = null;
    }, 2600);
  }

  /* =========================================================================
   * 6. Scoreboard widget (top of match screen / continue summary)
   *    data: { homeId, awayId, homeGoals, awayGoals, clock?, ticker? }
   * ========================================================================= */
  function renderScoreboard(data) {
    data = data || {};
    var wrap = el('div', 'fm-scoreboard');

    var homeName = data.homeShort || (data.homeId ? teamShort(data.homeId) : 'HOM');
    var awayName = data.awayShort || (data.awayId ? teamShort(data.awayId) : 'AWY');
    var hg = (data.homeGoals != null) ? data.homeGoals : 0;
    var ag = (data.awayGoals != null) ? data.awayGoals : 0;

    wrap.appendChild(el('span', 'fm-scoreboard__team', homeName));
    var score = el('span', 'fm-scoreboard__score fm-seg', hg + ' - ' + ag);
    wrap.appendChild(score);
    wrap.appendChild(el('span', 'fm-scoreboard__team', awayName));

    if (data.clock != null) {
      var clk = el('span', 'fm-scoreboard__clock', String(data.clock) + "'");
      wrap.appendChild(clk);
    }

    var outer = el('div');
    outer.appendChild(wrap);
    if (data.ticker) {
      var tk = el('div', 'fm-ticker', data.ticker);
      outer.appendChild(tk);
    }
    return outer;
  }

  /* =========================================================================
   * 7. Reusable widgets
   * ========================================================================= */
  // A compact rating chip 1..99.
  function caChip(v) {
    var n = Math.round(Number(v) || 0);
    var cls = n >= 75 ? 'fm-badge--gold' : '';
    return badge(n, cls);
  }

  // Render a player's attribute grid (fm-attrs).
  function attrsGrid(p) {
    var grid = el('div', 'fm-attrs');
    for (var i = 0; i < FM.ATTRS.length; i++) {
      var key = FM.ATTRS[i];
      var v = p.attrs ? (p.attrs[key] != null ? p.attrs[key] : FM.ATTR_DEFAULT) : FM.ATTR_DEFAULT;
      var row = el('div', 'fm-attr ' + attrClass(v));
      row.appendChild(el('span', null, prettyAttr(key)));
      var bar = el('div', 'fm-attr__bar');
      var fill = el('i');
      fill.style.width = FM.clamp(v, FM.ATTR_MIN, FM.ATTR_MAX) + '%';
      bar.appendChild(fill);
      row.appendChild(bar);
      row.appendChild(el('span', null, v));
      grid.appendChild(row);
    }
    return grid;
  }
  // Humanize an attr camelCase key for display.
  function prettyAttr(k) {
    return k.replace(/([A-Z])/g, ' $1').replace(/^./, function (c) { return c.toUpperCase(); });
  }

  // A row in a squad/league table.
  function tableRow(cells, rowCls) {
    var tr = el('tr', 'fm-table__row' + (rowCls ? ' ' + rowCls : ''));
    for (var i = 0; i < cells.length; i++) {
      var td = el('td', 'fm-table__cell');
      var c = cells[i];
      if (c instanceof Node) td.appendChild(c);
      else td.textContent = (c == null ? '' : String(c));
      tr.appendChild(td);
    }
    return tr;
  }
  function tableHead(labels) {
    var thead = el('thead', 'fm-table__head');
    var tr = el('tr');
    for (var i = 0; i < labels.length; i++) tr.appendChild(el('th', null, labels[i]));
    thead.appendChild(tr);
    return thead;
  }

  // Empty-state panel.
  function emptyState(msg) {
    var p = panel(null, true);
    p.appendChild(el('p', 'fm-center', msg));
    p.style.color = 'var(--fm-ink-dim)';
    return p;
  }

  /* =========================================================================
   * 8. SCREENS — each returns nothing; they render into #screen.
   *    Cross-module calls inside these run at user-interaction time only.
   * ========================================================================= */

  /* ---- title --------------------------------------------------------- */
  function screenTitle(root) {
    var wrap = el('div', 'fm-title-screen');
    wrap.appendChild(el('h1', null, t('screen.title.h1')));
    wrap.appendChild(el('h2', null, t('screen.title.h2')));

    var sub = el('p', 'fm-center');
    sub.style.color = 'var(--fm-ink-dim)';
    sub.textContent = t('screen.title.sub');
    wrap.appendChild(sub);

    var actions = el('div', 'fm-row');
    actions.style.justifyContent = 'center';

    var canContinue = false;
    try { canContinue = FM.save.hasSave(); } catch (e) { canContinue = false; }

    if (canContinue) {
      actions.appendChild(btn(t('btn.continue'), 'fm-btn--primary', function () {
        var ok = false;
        try { ok = FM.save.load(); } catch (e) { ok = false; }
        if (ok && hasGame()) {
          syncLangFromState();
          toast(t('msg.careerLoaded'));
          show('hub');
        } else {
          toast(t('msg.saveCorrupt'), 'danger');
        }
      }));
    }
    actions.appendChild(btn(t('btn.newGame'), canContinue ? 'fm-btn--ghost' : 'fm-btn--primary', function () {
      show('newGame');
    }));

    if (canContinue) {
      actions.appendChild(btn(t('btn.deleteSave'), 'fm-btn--danger', function () {
        try { FM.save.clear(); } catch (e) { /* ignore */ }
        toast(t('msg.saveDeleted'));
        show('title');
      }));
    }

    wrap.appendChild(actions);

    var hint = el('p', 'fm-center');
    hint.style.color = 'var(--fm-ink-dim)';
    hint.style.fontSize = '11px';
    hint.textContent = t('screen.title.hint');
    wrap.appendChild(hint);

    // Data disclaimer prominently on the title screen.
    wrap.appendChild(disclaimerBanner());

    root.appendChild(wrap);
  }

  // After loading / importing a save, follow its settings.lang so the UI shows
  // the saved language. FM.i18n.sync reads FM.state.settings.lang; we re-render.
  function syncLangFromState() {
    try { if (FM.i18n && typeof FM.i18n.sync === 'function') FM.i18n.sync(); } catch (e) { }
  }

  /* ---- newGame : pick league -> club (data-driven via FM.DB) ---------- */
  // Pending new-game selections (module-local; reset when entering the screen).
  var pendingLeagueId = null;     // chosen DB league id (null = none / legacy)
  var pendingLeagueName = null;

  function dbLeagues() {
    try {
      if (FM.DB && typeof FM.DB.listLeagues === 'function') return FM.DB.listLeagues() || [];
    } catch (e) { }
    return [];
  }
  function dbIsEmpty() { return dbLeagues().length === 0; }

  function screenNewGame(root) {
    var p = panel(t('screen.newGame'), true);

    // Disclaimer at the very top of the new-career screen.
    p.appendChild(disclaimerBanner());

    // Manager name input.
    var nameRow = el('div', 'fm-row');
    nameRow.style.alignItems = 'center';
    nameRow.appendChild(el('span', null, t('label.managerName')));
    var nameInput = el('input', 'fm-input');
    nameInput.type = 'text';
    nameInput.value = (S() && S().managerName && S().managerName !== 'Gaffer') ? S().managerName : '';
    nameInput.maxLength = 20;
    nameInput.style.flex = '1';
    nameRow.appendChild(nameInput);
    p.appendChild(nameRow);

    // Seed input (optional, for reproducible worlds).
    var seedRow = el('div', 'fm-row');
    seedRow.style.alignItems = 'center';
    seedRow.appendChild(el('span', null, t('label.worldSeed')));
    var seedInput = el('input', 'fm-input');
    seedInput.type = 'text';
    seedInput.maxLength = 10;
    seedInput.style.flex = '1';
    seedRow.appendChild(seedInput);
    seedRow.appendChild(btn(t('btn.roll'), 'fm-btn--ghost', function () {
      seedInput.value = String((Math.random() * 2000000000) >>> 0);
    }));
    p.appendChild(seedRow);

    // Body host: either the league picker (DB present) or the legacy team
    // preview picker (DB empty / fallback).
    var body = el('div');
    p.appendChild(body);

    var info = el('p');
    info.style.color = 'var(--fm-ink-dim)';
    info.style.fontSize = '11px';
    p.appendChild(info);

    var actions = el('div', 'fm-row');
    var startBtn = btn(t('btn.start'), 'fm-btn--primary', function () { onStart(); });
    actions.appendChild(startBtn);
    actions.appendChild(btn(t('btn.back'), 'fm-btn--ghost', function () { show('title'); }));
    p.appendChild(actions);

    root.appendChild(p);

    // Reset selections on (re)entry.
    pendingLeagueId = null; pendingLeagueName = null;
    pendingTeamSel = null; selectedTeamName = null;

    var legacy = dbIsEmpty();

    function commitFinal(nm, seed) {
      // Data-driven path: pass the chosen leagueId + club into data.newGame.
      var ok = commitNewGame(nm, seed, pendingTeamSel, legacy ? null : pendingLeagueId);
      if (!ok) { toast(t('msg.couldNotStart'), 'danger'); return; }
      try { FM.save.save(); } catch (e) { /* non-fatal */ }
      toast(t('msg.welcome', { name: nm }));
      show('hub');
    }

    function onStart() {
      var nm = (nameInput.value || '').trim();
      if (!nm) { toast(t('msg.enterName'), 'warn'); nameInput.focus(); return; }
      if (!legacy && !pendingLeagueId) { toast(t('msg.pickLeague'), 'warn'); return; }
      if (!pendingTeamSel) { toast(t('msg.pickClub'), 'warn'); return; }
      commitFinal(nm, parseSeed(seedInput.value));
    }

    // ---- DB path: step 1 leagues, step 2 clubs ----
    function renderLeaguePicker() {
      clear(body);
      pendingTeamSel = null; selectedTeamName = null;
      body.appendChild(el('p', 'fm-panel__title', t('screen.chooseLeague')));
      var grid = el('div', 'fm-select-grid');
      var leagues = dbLeagues();
      for (var i = 0; i < leagues.length; i++) {
        (function (lg) {
          var card = el('div', 'fm-select-card' +
            (pendingLeagueId === lg.id ? ' fm-select-card--active' : ''));
          var lgDisp = (typeof FM.bilingual !== 'undefined') ? FM.bilingual.league(lg.name, 'both') : lg.name;
          card.appendChild(el('div', 'fm-select-card__name', lgDisp));
          var meta = el('div', 'fm-select-card__meta');
          meta.textContent = (lg.country || '') + ' · ' +
            t('label.tier') + ' ' + lg.tier + ' · ' +
            lg.clubCount + ' ' + t('label.clubs');
          card.appendChild(meta);
          card.addEventListener('click', function () {
            pendingLeagueId = lg.id; pendingLeagueName = lg.name;
            renderClubPicker();
          });
          grid.appendChild(card);
        })(leagues[i]);
      }
      body.appendChild(grid);
      info.textContent = t('screen.chooseLeague');
    }

    function renderClubPicker() {
      clear(body);
      var head = el('div', 'fm-row');
      head.style.alignItems = 'center';
      head.appendChild(btn(t('btn.changeLeague'), 'fm-btn--ghost', function () {
        pendingLeagueId = null; pendingLeagueName = null;
        pendingTeamSel = null; selectedTeamName = null;
        renderLeaguePicker();
      }));
      head.appendChild(el('span', 'fm-panel__title', pendingLeagueName || t('screen.chooseClub')));
      body.appendChild(head);

      var seed = parseSeed(seedInput.value);
      // Preview the chosen league's clubs WITHOUT mutating the live state.
      var rows = previewTeams(nameInput.value, seed, pendingLeagueId);
      var grid = el('div', 'fm-select-grid');
      pendingTeamSel = null; selectedTeamName = null;
      for (var i = 0; i < rows.length; i++) {
        (function (row) {
          if (!row) return;
          var card = el('div', 'fm-select-card');
          var clubDisp = (typeof FM.bilingual !== 'undefined') ? FM.bilingual.club(row.name, 'zh') : row.name;
          card.appendChild(el('div', 'fm-select-card__name', row.short + ' · ' + clubDisp));
          var meta = el('div', 'fm-select-card__meta');
          var lgNameDisp = row.leagueName ? ((typeof FM.bilingual !== 'undefined') ? FM.bilingual.league(row.leagueName, 'zh') : row.leagueName) : '';
          meta.textContent = t('label.rep') + ' ' + (row.reputation || 0) +
            (lgNameDisp ? ' · ' + lgNameDisp : '');
          card.appendChild(meta);
          var kit = el('div', 'fm-select-card__kit');
          var i1 = el('i'); i1.style.background = row.color1 || FM.COLORS.kitHome;
          var i2 = el('i'); i2.style.background = row.color2 || FM.COLORS.kitAway;
          kit.appendChild(i1); kit.appendChild(i2);
          card.appendChild(kit);
          card.addEventListener('click', function () {
            pendingTeamSel = row.id; selectedTeamName = row.name;
            var cards = grid.querySelectorAll('.fm-select-card');
            for (var j = 0; j < cards.length; j++) cards[j].className = 'fm-select-card';
            card.className = 'fm-select-card fm-select-card--active';
            info.textContent = clubDisp;
          });
          grid.appendChild(card);
        })(rows[i]);
      }
      body.appendChild(grid);
      info.textContent = t('screen.chooseClub');
    }

    // ---- Legacy path: single-step team preview (procedural world) ----
    function renderLegacyTeams() {
      clear(body);
      body.appendChild(el('p', 'fm-panel__title', t('screen.chooseClub')));
      var teamGrid = el('div', 'fm-select-grid');
      var prevName = pendingTeamSel ? selectedTeamName : null;
      var rows = previewTeams(nameInput.value, parseSeed(seedInput.value), null);
      pendingTeamSel = null; selectedTeamName = null;
      for (var i = 0; i < rows.length; i++) {
        (function (row) {
          if (!row) return;
          var card = el('div', 'fm-select-card');
          card.appendChild(el('div', 'fm-select-card__name', row.short + ' · ' + row.name));
          var meta = el('div', 'fm-select-card__meta');
          meta.textContent = t('label.rep') + ' ' + (row.reputation || 0) +
            (row.leagueName ? ' · ' + row.leagueName : '');
          card.appendChild(meta);
          var kit = el('div', 'fm-select-card__kit');
          var i1 = el('i'); i1.style.background = row.color1 || FM.COLORS.kitHome;
          var i2 = el('i'); i2.style.background = row.color2 || FM.COLORS.kitAway;
          kit.appendChild(i1); kit.appendChild(i2);
          card.appendChild(kit);
          card.addEventListener('click', function () {
            pendingTeamSel = row.id; selectedTeamName = row.name;
            var cards = teamGrid.querySelectorAll('.fm-select-card');
            for (var j = 0; j < cards.length; j++) cards[j].className = 'fm-select-card';
            card.className = 'fm-select-card fm-select-card--active';
            info.textContent = selectedTeamName;
          });
          if (prevName && row.name === prevName) {
            pendingTeamSel = row.id; selectedTeamName = row.name;
            card.className = 'fm-select-card fm-select-card--active';
          }
          teamGrid.appendChild(card);
        })(rows[i]);
      }
      body.appendChild(teamGrid);
      info.textContent = t('screen.chooseClub');
    }

    // Re-preview the club list when the seed changes (only meaningful once a
    // league/team list is showing).
    seedInput.addEventListener('input', function () {
      if (legacy) renderLegacyTeams();
      else if (pendingLeagueId) renderClubPicker();
    });

    if (legacy) renderLegacyTeams();
    else renderLeaguePicker();
  }

  function parseSeed(raw) {
    raw = (raw || '').trim();
    if (!raw) return (Math.random() * 2000000000) >>> 0;
    var n = parseInt(raw, 10);
    if (isFinite(n) && n > 0) return n >>> 0;
    return FM.hashStr(raw);
  }

  /* ---- hub : office dashboard ---------------------------------------- */
  function screenHub(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var s = S();
    var tm = myTeam();
    var lg = myLeague();

    // Header panel.
    var head = panel(null, true);
    var title = el('div');
    title.style.display = 'flex';
    title.style.justifyContent = 'space-between';
    title.style.alignItems = 'center';
    var left = el('div');
    var nm = el('div', 'fm-player__name', dispTeamFull(tm.id));
    left.appendChild(nm);
    var sub = el('div');
    sub.style.color = 'var(--fm-ink-dim)';
    sub.style.fontSize = '11px';
    sub.textContent = t('txt.manager') + ': ' + s.managerName + ' · ' + (lg ? dispLeague(lg) : t('txt.free')) +
      ' · ' + t('txt.season') + ' ' + s.season + ' · ' + t('txt.round') + ' ' + (s.round || 0) + '/' + FM.ROUNDS_PER_SEASON;
    left.appendChild(sub);
    title.appendChild(left);

    // League position chip.
    var pos = leaguePosition(lg, tm.id);
    var posChip = el('div');
    posChip.style.textAlign = 'right';
    var rk = el('div', 'fm-player__name', pos > 0 ? ('#' + pos) : '-');
    rk.style.color = pos === 1 ? 'var(--fm-gold)' : 'var(--fm-accent)';
    posChip.appendChild(rk);
    posChip.appendChild(el('div', 'fm-stat__label', t('txt.leaguePos')));
    title.appendChild(posChip);
    head.appendChild(title);
    root.appendChild(head);

    // Next fixture + Continue.
    var next = nextFixtureForMe(lg);
    var matchPanel = panel(t('screen.nextMatch'), true);
    if (next) {
      var oppId = next.homeId === tm.id ? next.awayId : next.homeId;
      var venue = next.homeId === tm.id ? t('txt.home') : t('txt.away');
      var sb = renderScoreboard({
        homeId: next.homeId, awayId: next.awayId,
        homeGoals: 0, awayGoals: 0,
        ticker: t('txt.round') + ' ' + next.round + ' · ' + venue + ' ' + t('txt.vs') + ' ' + teamName(oppId).toUpperCase()
      });
      matchPanel.appendChild(sb);
      var row = el('div', 'fm-row');
      row.appendChild(btn(t('btn.playMatch'), 'fm-btn--primary', function () {
        show('match', { fixture: next });
      }));
      row.appendChild(btn(t('btn.preMatchTactics'), 'fm-btn--ghost', function () { show('tactics'); }));
      matchPanel.appendChild(row);
    } else if (s.round >= FM.ROUNDS_PER_SEASON) {
      matchPanel.appendChild(el('p', null, t('txt.seasonComplete')));
      matchPanel.appendChild(btn(t('btn.endSeason'), 'fm-btn--primary', function () { doEndSeason(); }));
    } else {
      matchPanel.appendChild(el('p', null, t('txt.noFixtureRound')));
      matchPanel.appendChild(btn(t('btn.advance'), 'fm-btn--primary', function () { doContinue(); }));
    }
    root.appendChild(matchPanel);

    // Quick stats grid.
    var grid = el('div', 'fm-row');

    var fin = panel(t('screen.finances'));
    fin.appendChild(finStat(t('label.balance'), tm.finances.balance));
    fin.appendChild(finStat(t('label.transferBudget'), tm.finances.transferBudget));
    fin.appendChild(finStat(t('label.wageBudget'), tm.finances.wageBudget));
    fin.appendChild(finStat(t('label.weeklyWages'), totalWages(tm)));
    grid.appendChild(fin);

    var sq = panel(t('screen.squad'));
    var players = squadOf(tm);
    sq.appendChild(stat(t('label.players'), players.length + '/' + FM.SQUAD_SIZE));
    var rating = 0;
    try { rating = FM.ratings.squadRating(tm); } catch (e) { rating = 0; }
    sq.appendChild(stat(t('label.squadRating'), rating, 'fm-money'));
    sq.appendChild(stat(t('label.injured'), countInjured(players)));
    sq.appendChild(stat(t('label.formation').replace(':', ''), formationName(tm.formation)));
    grid.appendChild(sq);

    root.appendChild(grid);

    // Latest news preview.
    var newsPanel = panel(t('screen.latestNews'));
    var recent = (s.news || []).slice(-4).reverse();
    if (!recent.length) newsPanel.appendChild(el('p', 'fm-news__body', t('txt.noNewsYet')));
    else for (var i = 0; i < recent.length; i++) newsPanel.appendChild(newsItemNode(recent[i], true));
    var moreRow = el('div', 'fm-row');
    moreRow.appendChild(btn(t('btn.allNews'), 'fm-btn--ghost', function () { show('news'); }));
    newsPanel.appendChild(moreRow);
    root.appendChild(newsPanel);
  }

  function finStat(label, amount) {
    var s = el('div', 'fm-stat');
    s.appendChild(el('span', 'fm-stat__label', label));
    s.appendChild(moneyNode(amount));
    return s;
  }
  function totalWages(t) {
    var sum = 0;
    var sq = squadOf(t);
    for (var i = 0; i < sq.length; i++) sum += (sq[i].contract ? sq[i].contract.wage : 0) || 0;
    return sum;
  }
  function countInjured(players) {
    var c = 0;
    for (var i = 0; i < players.length; i++) if (players[i].injuryDays > 0) c++;
    return c;
  }
  function formationName(key) {
    var f = FM.FORMATIONS[key];
    return f ? f.name : (key || '4-4-2');
  }

  /* ---- squad : list + lineup picker ---------------------------------- */
  function screenSquad(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var tm = myTeam();
    var players = squadOf(tm).slice();

    var p = panel(t('screen.squad') + ' — ' + dispTeamFull(tm.id), true);
    var hint = el('p', 'fm-news__body');
    hint.textContent = t('txt.sortedByAbility');
    p.appendChild(hint);

    // Sort by CA descending for readability.
    players.sort(function (a, b) { return (b.ca || 0) - (a.ca || 0); });

    var table = el('table', 'fm-table');
    table.appendChild(tableHead([t('th.pos'), t('th.name'), t('th.age'), t('th.ca'), t('th.pa'), t('th.fit'), t('th.mor'), t('th.frm'), t('th.apps'), t('th.gls'), t('th.val'), '']));
    var tbody = el('tbody');
    for (var i = 0; i < players.length; i++) {
      (function (pl) {
        var inLineup = isInLineup(tm, pl.id);
        var cells = [
          posPill(pl.posDetail),
          nameWithFlags(pl),
          pl.age,
          caChip(pl.ca),
          pl.pa,
          fitnessNode(pl.fitness),
          Math.round(pl.morale),
          formNode(pl.form),
          pl.seasonStats ? pl.seasonStats.apps : 0,
          pl.seasonStats ? pl.seasonStats.goals : 0,
          money(pl.value),
          inLineup ? badge(t('txt.xi'), 'fm-badge--gold') : ''
        ];
        var tr = tableRow(cells, inLineup ? 'fm-table__row--me' : '');
        tr.style.cursor = 'pointer';
        tr.addEventListener('click', function () { show('player', { playerId: pl.id }); });
        tbody.appendChild(tr);
      })(players[i]);
    }
    table.appendChild(tbody);
    p.appendChild(table);

    var actions = el('div', 'fm-row');
    actions.appendChild(btn(t('btn.editLineup'), 'fm-btn--primary', function () { show('tactics'); }));
    actions.appendChild(btn(t('btn.autoPick'), 'fm-btn--ghost', function () {
      autoPick(tm);
      toast(t('msg.bestXI'));
      refresh();
    }));
    p.appendChild(actions);
    root.appendChild(p);
  }

  function posPill(pos) { return el('span', 'fm-pill', pos); }
  function nameWithFlags(p) {
    var span = el('span', null, dispPlayer(p));
    if (p.injuryDays > 0) { span.appendChild(document.createTextNode(' ')); span.appendChild(badge(t('txt.inj'), '')); span.lastChild.style.color = 'var(--fm-danger)'; span.lastChild.style.borderColor = 'var(--fm-danger)'; }
    return span;
  }
  function fitnessNode(f) {
    f = Math.round(f);
    var n = el('span', null, f);
    if (f < 50) n.style.color = 'var(--fm-danger)';
    else if (f < FM.TUNING.FITNESS_PENALTY_BELOW) n.style.color = 'var(--fm-warn)';
    else n.style.color = 'var(--fm-accent)';
    return n;
  }
  function formNode(form) {
    var n = el('span', null, plusMinus(form));
    if (form > 0) n.style.color = 'var(--fm-accent)';
    else if (form < 0) n.style.color = 'var(--fm-danger)';
    return n;
  }

  function isInLineup(t, pid) {
    var lu = t.tactics && t.tactics.lineup ? t.tactics.lineup : [];
    for (var i = 0; i < lu.length; i++) if (lu[i] === pid) return true;
    return false;
  }

  /* ---- player : full attribute card ---------------------------------- */
  function screenPlayer(root, params) {
    var pid = params && params.playerId;
    var p = pid ? player(pid) : null;
    if (!p) { root.appendChild(emptyState(t('txt.playerNotFound'))); return; }

    var card = el('div', 'fm-player');
    var top = el('div');
    top.style.display = 'flex';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'flex-start';

    var left = el('div');
    left.appendChild(el('div', 'fm-player__name', p.name));
    // POS_LABEL + AGE chrome keyed; the position code & nationality are dynamic.
    var posLine = el('div', 'fm-player__pos',
      (FM.POS_LABEL[p.posDetail] || p.posDetail) + ' (' + p.posDetail + ') · ' + t('label.age') + ' ' + p.age +
      (p.nat ? ' · ' + t('label.nat') + ' ' + p.nat : ''));
    left.appendChild(posLine);
    var teamLine = el('div', 'fm-news__body', p.teamId ? teamName(p.teamId) : t('txt.freeAgent'));
    left.appendChild(teamLine);
    top.appendChild(left);

    var right = el('div');
    right.style.textAlign = 'right';
    var caBig = el('div', 'fm-player__name', Math.round(p.ca));
    caBig.style.color = 'var(--fm-accent)';
    right.appendChild(caBig);
    right.appendChild(el('div', 'fm-stat__label', t('th.ca') + ' · ' + t('th.pa') + ' ' + Math.round(p.pa)));
    top.appendChild(right);
    card.appendChild(top);

    // Condition row.
    var cond = el('div', 'fm-row');
    cond.style.marginTop = '8px';
    cond.appendChild(condPanel(t('label.fitness'), Math.round(p.fitness), '%'));
    cond.appendChild(condPanel(t('label.morale'), Math.round(p.morale), '%'));
    cond.appendChild(condPanel(t('label.form'), plusMinus(p.form), ''));
    cond.appendChild(condPanel(t('label.value'), money(p.value), ''));
    cond.appendChild(condPanel(t('label.wage'), money(p.contract ? p.contract.wage : 0) + '/wk', ''));
    cond.appendChild(condPanel(t('label.contract'), (p.contract ? p.contract.years : 0) + ' yrs', ''));
    card.appendChild(cond);

    if (p.injuryDays > 0) {
      var inj = el('div', 'fm-news');
      inj.className = 'fm-news fm-news--unread';
      inj.style.borderLeftColor = 'var(--fm-danger)';
      inj.appendChild(el('div', 'fm-news__title', t('txt.injured')));
      inj.appendChild(el('div', 'fm-news__body', t('txt.injuredOut', { days: p.injuryDays })));
      card.appendChild(inj);
    }

    // Attributes.
    var attrTitle = el('h3', 'fm-panel__title', t('screen.attributes'));
    attrTitle.style.marginTop = '10px';
    card.appendChild(attrTitle);
    card.appendChild(attrsGrid(p));

    // Season stats.
    var ss = p.seasonStats || FM.factory.makeSeasonStats();
    var statTitle = el('h3', 'fm-panel__title', t('screen.thisSeason'));
    statTitle.style.marginTop = '10px';
    card.appendChild(statTitle);
    var sg = el('div', 'fm-row');
    sg.appendChild(condPanel(t('label.apps'), ss.apps, ''));
    sg.appendChild(condPanel(t('label.goals'), ss.goals, ''));
    sg.appendChild(condPanel(t('label.assists'), ss.assists, ''));
    sg.appendChild(condPanel(t('label.clnSht'), ss.cleanSheets, ''));
    sg.appendChild(condPanel(t('label.avgRtg'), (Math.round((ss.avgRating || 0) * 10) / 10).toFixed(1), ''));
    card.appendChild(sg);

    // History.
    if (p.history && p.history.length) {
      var hTitle = el('h3', 'fm-panel__title', t('screen.careerHistory'));
      hTitle.style.marginTop = '10px';
      card.appendChild(hTitle);
      var ht = el('table', 'fm-table');
      ht.appendChild(tableHead([t('th.season'), t('th.apps'), t('th.gls'), t('th.ast'), t('th.avg'), t('th.ca')]));
      var hb = el('tbody');
      for (var i = 0; i < p.history.length; i++) {
        var h = p.history[i];
        hb.appendChild(tableRow([
          h.season != null ? h.season : '-',
          h.apps != null ? h.apps : (h.seasonStats ? h.seasonStats.apps : '-'),
          h.goals != null ? h.goals : (h.seasonStats ? h.seasonStats.goals : '-'),
          h.assists != null ? h.assists : (h.seasonStats ? h.seasonStats.assists : '-'),
          h.avgRating != null ? (Math.round(h.avgRating * 10) / 10).toFixed(1) : '-',
          h.ca != null ? h.ca : '-'
        ]));
      }
      ht.appendChild(hb);
      card.appendChild(ht);
    }

    // Actions.
    var actions = el('div', 'fm-row');
    actions.style.marginTop = '10px';
    var tm = myTeam();
    if (tm && p.teamId === tm.id) {
      actions.appendChild(btn(t('btn.sell'), 'fm-btn--danger', function () {
        var res = { ok: false, reason: 'unavailable' };
        try { res = FM.transfer.sell(tm.id, p.id); } catch (e) { res = { ok: false, reason: 'error' }; }
        if (res && res.ok) {
          toast(t('msg.soldFor', { amount: money(res.fee || p.value) }));
          afterRosterChange();
          show('squad');
        } else {
          toast(t('msg.saleFailed', { reason: (res && res.reason ? res.reason : 'unknown') }), 'danger');
        }
      }));
    } else if (tm && p.teamId !== tm.id) {
      actions.appendChild(btn(t('btn.makeOffer'), 'fm-btn--primary', function () { buyFlow(p); }));
    }
    actions.appendChild(btn(t('btn.back'), 'fm-btn--ghost', function () { window.history && false; show('squad'); }));
    card.appendChild(actions);

    root.appendChild(card);
  }

  function condPanel(label, value, suffix) {
    var p = el('div', 'fm-card');
    p.style.flex = '1';
    p.style.minWidth = '72px';
    p.style.textAlign = 'center';
    var v = el('div');
    v.style.fontSize = '16px';
    v.style.fontWeight = 'bold';
    v.style.color = 'var(--fm-accent)';
    v.textContent = String(value) + (suffix || '');
    p.appendChild(v);
    p.appendChild(el('div', 'fm-stat__label', label));
    return p;
  }

  /* ---- tactics : formation, lineup picker, sliders ------------------- */
  function screenTactics(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var tm = myTeam();

    // Ensure tactics object & lineup exist.
    if (!tm.tactics) tm.tactics = FM.factory.makeTactics({ formation: tm.formation });
    if (!tm.tactics.lineup || tm.tactics.lineup.length !== FM.STARTING_XI) autoPick(tm);

    var p = panel(t('screen.tactics') + ' — ' + tm.name, true);

    // Formation selector.
    var formRow = el('div', 'fm-row');
    formRow.style.alignItems = 'center';
    formRow.appendChild(el('span', null, t('label.formation')));
    for (var i = 0; i < FM.FORMATION_KEYS.length; i++) {
      (function (key) {
        var active = tm.formation === key;
        var b = btn(FM.FORMATIONS[key].name, active ? 'fm-btn--primary' : 'fm-btn--ghost', function () {
          tm.formation = key;
          if (tm.tactics) tm.tactics.formation = key;
          autoPick(tm); // re-pick for the new shape
          toast(t('msg.formationSet', { name: FM.FORMATIONS[key].name }));
          refresh();
        });
        formRow.appendChild(b);
      })(FM.FORMATION_KEYS[i]);
    }
    p.appendChild(formRow);

    // Mentality / tempo / pressing / aggression selectors.
    p.appendChild(enumRow(t('label.mentality'), FM.MENTALITY, tm.tactics.mentality, function (v) {
      tm.tactics.mentality = v; refresh();
    }));
    p.appendChild(enumRow(t('label.tempo'), FM.TEMPO, tm.tactics.tempo, function (v) {
      tm.tactics.tempo = v; refresh();
    }));
    p.appendChild(enumRow(t('label.pressing'), FM.PRESSING, tm.tactics.pressing, function (v) {
      tm.tactics.pressing = v; refresh();
    }));
    // Aggression 1..5.
    var aggOpts = [];
    for (var a = FM.AGGRESSION_MIN; a <= FM.AGGRESSION_MAX; a++) aggOpts.push(a);
    p.appendChild(enumRow(t('label.aggression'), aggOpts, tm.tacticAggression, function (v) {
      tm.tacticAggression = v;
      if (tm.tactics) tm.tactics.aggression = v;
      refresh();
    }));

    root.appendChild(p);

    // Lineup picker: starting XI + bench.
    var luPanel = panel(t('screen.startingXI'), true);
    var slots = formationSlots(tm.formation);
    var lineup = tm.tactics.lineup;

    var xiTable = el('table', 'fm-table');
    xiTable.appendChild(tableHead([t('th.slot'), t('th.player'), t('th.pos'), t('th.fit'), t('th.ca'), t('th.swap')]));
    var xiBody = el('tbody');
    for (var si = 0; si < slots.length; si++) {
      (function (slotIdx) {
        var slot = slots[slotIdx];
        var pid = lineup[slotIdx];
        var pl = player(pid);
        var fitRole = 0;
        if (pl) { try { fitRole = FM.tactics.roleFitness(pl, slot.pos); } catch (e) { fitRole = 0; } }
        var swapBtn = btn('↔', 'fm-btn--ghost', function () { openSwap(tm, slotIdx, slot.pos); });
        var fitTag = roleFitTag(fitRole);
        var cells = [
          el('span', 'fm-pill', slot.pos),
          pl ? pl.name : t('txt.empty'),
          pl ? fitTag : '',
          pl ? Math.round(pl.fitness) : '',
          pl ? caChip(pl.ca) : '',
          swapBtn
        ];
        var rowCls = (pl && pl.injuryDays > 0) ? 'fm-table__row--releg' : '';
        xiBody.appendChild(tableRow(cells, rowCls));
      })(si);
    }
    xiTable.appendChild(xiBody);
    luPanel.appendChild(xiTable);

    var luActions = el('div', 'fm-row');
    luActions.appendChild(btn(t('btn.autoPickBest'), 'fm-btn--primary', function () {
      autoPick(tm); toast(t('msg.bestXI')); refresh();
    }));
    luActions.appendChild(btn(t('btn.validate'), 'fm-btn--ghost', function () {
      var res = { ok: true };
      try { res = FM.tactics.validateLineup(tm, tm.tactics.lineup); } catch (e) { res = { ok: false, reason: 'error' }; }
      if (res.ok) toast(t('msg.lineupValid'));
      else toast(t('msg.invalidLineup', { reason: (res.reason || 'unknown') }), 'danger');
    }));
    luPanel.appendChild(luActions);
    root.appendChild(luPanel);
  }

  function enumRow(label, opts, currentVal, onPick) {
    var row = el('div', 'fm-row');
    row.style.alignItems = 'center';
    var lab = el('span', null, label + ':');
    lab.style.minWidth = '90px';
    row.appendChild(lab);
    for (var i = 0; i < opts.length; i++) {
      (function (v) {
        var active = String(currentVal) === String(v);
        var b = btn(String(v).toUpperCase(), active ? 'fm-btn--primary' : 'fm-btn--ghost', function () { onPick(v); });
        row.appendChild(b);
      })(opts[i]);
    }
    return row;
  }

  function roleFitTag(f) {
    var pct = Math.round((f || 0) * 100);
    var span = el('span', null, pct + '%');
    if (pct >= 85) span.style.color = 'var(--fm-accent)';
    else if (pct >= 60) span.style.color = 'var(--fm-warn)';
    else span.style.color = 'var(--fm-danger)';
    return span;
  }

  // Modal-less swap: render a sub-screen listing bench players for a slot.
  function openSwap(tm, slotIdx, slotPos) {
    var root = screenEl();
    clear(root);
    var p = panel(t('screen.swap') + ' — ' + slotPos, true);
    p.appendChild(el('p', 'fm-news__body', t('txt.pickPlayerSlot')));

    var lineup = tm.tactics.lineup.slice();
    var all = squadOf(tm).slice();
    // Sort by role fitness then CA.
    all.sort(function (a, b) {
      var fa = 0, fb = 0;
      try { fa = FM.tactics.roleFitness(a, slotPos); fb = FM.tactics.roleFitness(b, slotPos); } catch (e) { }
      var diff = (fb * 100 + b.ca) - (fa * 100 + a.ca);
      return diff;
    });

    var table = el('table', 'fm-table');
    table.appendChild(tableHead([t('th.player'), t('th.nat'), t('th.roleFit'), t('th.ca'), t('th.fit'), t('th.status'), '']));
    var body = el('tbody');
    for (var i = 0; i < all.length; i++) {
      (function (pl) {
        var inLineupIdx = lineup.indexOf(pl.id);
        var fit = 0;
        try { fit = FM.tactics.roleFitness(pl, slotPos); } catch (e) { }
        var status = inLineupIdx === slotIdx ? t('txt.current') : (inLineupIdx >= 0 ? t('txt.xi') : t('txt.bench'));
        var pick = btn(t('btn.select'), 'fm-btn--ghost', function () {
          // If chosen player is already elsewhere in XI, swap the two slots.
          if (inLineupIdx >= 0 && inLineupIdx !== slotIdx) {
            var tmp = tm.tactics.lineup[slotIdx];
            tm.tactics.lineup[slotIdx] = pl.id;
            tm.tactics.lineup[inLineupIdx] = tmp;
          } else {
            tm.tactics.lineup[slotIdx] = pl.id;
          }
          toast(t('msg.selected', { name: pl.name }));
          show('tactics');
        });
        if (pl.injuryDays > 0) pick.setAttribute('disabled', 'disabled');
        var cells = [
          pl.name,
          pl.nat || pl.posDetail,
          roleFitTag(fit),
          caChip(pl.ca),
          Math.round(pl.fitness),
          status,
          pl.injuryDays > 0 ? badge(t('txt.inj')) : pick
        ];
        var tr = tableRow(cells, inLineupIdx === slotIdx ? 'fm-table__row--me' : '');
        body.appendChild(tr);
      })(all[i]);
    }
    table.appendChild(body);
    p.appendChild(table);
    p.appendChild(btn(t('btn.cancel'), 'fm-btn--ghost', function () { show('tactics'); }));
    root.appendChild(p);
  }

  /* ---- fixtures : full schedule -------------------------------------- */
  function screenFixtures(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var tm = myTeam();
    var lg = myLeague();
    if (!lg) { root.appendChild(emptyState(t('txt.noLeague'))); return; }

    // lg.name dynamic; the rest is keyed.
    var p = panel(t('screen.fixtures') + ' — ' + dispLeague(lg) + ' · ' + t('txt.season') + ' ' + lg.season, true);
    var byRound = groupFixturesByRound(lg);
    var rounds = Object.keys(byRound).map(Number).sort(function (a, b) { return a - b; });

    // Mark NEXT on the exact fixture nextFixtureForMe() would route us to, so
    // the schedule and the Office "NEXT MATCH" always agree (incl. the
    // earliest-unplayed fallback case).
    var myNext = nextFixtureForMe(lg);

    var table = el('table', 'fm-table');
    table.appendChild(tableHead([t('th.rnd'), t('th.home'), t('th.score'), t('th.away'), '']));
    var body = el('tbody');
    for (var r = 0; r < rounds.length; r++) {
      var rn = rounds[r];
      var fxs = byRound[rn];
      for (var f = 0; f < fxs.length; f++) {
        var fx = fxs[f];
        var mine = fx.homeId === tm.id || fx.awayId === tm.id;
        var score = fx.played && fx.result ? (fx.result.homeGoals + ' - ' + fx.result.awayGoals) : t('txt.vs');
        var marker = '';
        if (fx.played) marker = '✓';
        else if (myNext && fx === myNext) marker = t('txt.nextMark');
        var cells = [rn, teamShort(fx.homeId), score, teamShort(fx.awayId), marker];
        body.appendChild(tableRow(cells, mine ? 'fm-table__row--me' : ''));
      }
    }
    table.appendChild(body);
    p.appendChild(table);
    root.appendChild(p);
  }

  function groupFixturesByRound(lg) {
    var map = {};
    var fx = lg.fixtures || [];
    for (var i = 0; i < fx.length; i++) {
      var r = fx[i].round;
      (map[r] = map[r] || []).push(fx[i]);
    }
    return map;
  }

  /* ---- table : league standings -------------------------------------- */
  function screenTable(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var lg = myLeague();
    if (!lg) { root.appendChild(emptyState(t('txt.noLeague'))); return; }
    var tm = myTeam();

    var p = panel(t('screen.table') + ' — ' + dispLeague(lg), true);
    var rows = lg.table && lg.table.length ? lg.table.slice() : buildFallbackTable(lg);

    var table = el('table', 'fm-table');
    table.appendChild(tableHead([t('th.rank'), t('th.team'), t('th.p'), t('th.w'), t('th.d'), t('th.l'), t('th.gf'), t('th.ga'), t('th.gd'), t('th.pts')]));
    var body = el('tbody');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      var rank = i + 1;
      var rowCls = '';
      if (row.teamId === tm.id) rowCls = 'fm-table__row--me';
      else if (rank <= FM.PROMOTION_SLOTS) rowCls = 'fm-table__row--promo';
      else if (rank > rows.length - FM.RELEGATION_SLOTS) rowCls = 'fm-table__row--releg';
      var cells = [
        rank,
        dispTeam(row.teamId),
        row.played, row.won, row.drawn, row.lost,
        row.gf, row.ga, plusMinus(row.gd),
        el('strong', null, row.points)
      ];
      body.appendChild(tableRow(cells, rowCls));
    }
    table.appendChild(body);
    p.appendChild(table);

    var legend = el('p', 'fm-news__body');
    legend.innerHTML = '';
    legend.appendChild(badge(t('txt.promo'), 'fm-badge--gold'));
    legend.appendChild(document.createTextNode(' ' + t('txt.promoLegend', { n: FM.PROMOTION_SLOTS }) + ' · '));
    var rel = badge(t('txt.releg'));
    rel.style.color = 'var(--fm-danger)'; rel.style.borderColor = 'var(--fm-danger)';
    legend.appendChild(rel);
    legend.appendChild(document.createTextNode(' ' + t('txt.relegLegend', { n: FM.RELEGATION_SLOTS })));
    p.appendChild(legend);

    root.appendChild(p);
  }

  // Fallback table if season.recomputeTable hasn't populated lg.table.
  function buildFallbackTable(lg) {
    var rows = {};
    for (var i = 0; i < lg.teamIds.length; i++) rows[lg.teamIds[i]] = FM.factory.makeTableRow(lg.teamIds[i]);
    var fx = lg.fixtures || [];
    for (var j = 0; j < fx.length; j++) {
      var f = fx[j];
      if (!f.played || !f.result) continue;
      var r = f.result;
      var h = rows[f.homeId], a = rows[f.awayId];
      if (!h || !a) continue;
      h.played++; a.played++;
      h.gf += r.homeGoals; h.ga += r.awayGoals;
      a.gf += r.awayGoals; a.ga += r.homeGoals;
      if (r.homeGoals > r.awayGoals) { h.won++; a.lost++; h.points += FM.POINTS.win; a.points += FM.POINTS.loss; }
      else if (r.homeGoals < r.awayGoals) { a.won++; h.lost++; a.points += FM.POINTS.win; h.points += FM.POINTS.loss; }
      else { h.drawn++; a.drawn++; h.points += FM.POINTS.draw; a.points += FM.POINTS.draw; }
    }
    var arr = [];
    for (var k in rows) { rows[k].gd = rows[k].gf - rows[k].ga; arr.push(rows[k]); }
    arr.sort(tieBreakSort);
    return arr;
  }

  function tieBreakSort(a, b) {
    var order = FM.TABLE_TIEBREAK;
    for (var i = 0; i < order.length; i++) {
      var key = order[i];
      if (key === 'name') {
        var na = teamName(a.teamId), nb = teamName(b.teamId);
        if (na < nb) return -1; if (na > nb) return 1; return 0;
      }
      var av = a[key], bv = b[key];
      if (av !== bv) return bv - av; // descending for numeric keys
    }
    return 0;
  }

  /* ---- transfer : market browser ------------------------------------- */
  function screenTransfer(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var s = S();
    var tm = myTeam();

    var head = panel(t('screen.transfer'), true);
    var winLine = el('div', 'fm-row');
    winLine.style.alignItems = 'center';
    var winStatus = el('span', null, t('label.window') + ': ' + (s.transferWindowOpen ? t('txt.windowOpen') : t('txt.windowClosed')));
    winStatus.style.color = s.transferWindowOpen ? 'var(--fm-accent)' : 'var(--fm-danger)';
    winLine.appendChild(winStatus);
    winLine.appendChild(el('span', null, ' · ' + t('label.budget') + ': '));
    winLine.appendChild(moneyNode(tm.finances.transferBudget));
    head.appendChild(winLine);
    root.appendChild(head);

    // Filter controls.
    var filterState = { posGroup: null, maxPrice: null, minCA: null };
    var p = panel(t('screen.availablePlayers'), true);
    var filters = el('div', 'fm-row');
    filters.style.alignItems = 'center';
    filters.appendChild(el('span', null, t('label.pos')));
    var groups = ['ALL'].concat(FM.POS_GROUPS);
    for (var g = 0; g < groups.length; g++) {
      (function (grp) {
        // POS group codes (ALL/GK/DF/MF/FW) are short engine constants; left as-is.
        var b = btn(grp, 'fm-btn--ghost', function () {
          filterState.posGroup = grp === 'ALL' ? null : grp;
          renderMarket();
        });
        filters.appendChild(b);
      })(groups[g]);
    }
    p.appendChild(filters);

    var listWrap = el('div');
    p.appendChild(listWrap);
    root.appendChild(p);

    function renderMarket() {
      clear(listWrap);
      var list = [];
      try {
        var filter = {};
        if (filterState.posGroup) filter.posGroup = filterState.posGroup;
        list = FM.transfer.market(filter) || [];
      } catch (e) { list = []; }

      // Client-side position filter fallback (in case module ignores filter).
      if (filterState.posGroup) {
        list = list.filter(function (pl) { return pl.posGroup === filterState.posGroup; });
      }
      // Sort by ability desc, cap to a sane page.
      list.sort(function (a, b) { return (b.ca || 0) - (a.ca || 0); });
      list = list.slice(0, 60);

      if (!list.length) { listWrap.appendChild(el('p', 'fm-news__body', t('txt.noPlayers'))); return; }

      var table = el('table', 'fm-table');
      table.appendChild(tableHead([t('th.pos'), t('th.name'), t('th.age'), t('th.ca'), t('th.pa'), t('th.asking'), t('th.owner'), '']));
      var body = el('tbody');
      for (var i = 0; i < list.length; i++) {
        (function (pl) {
          var ask = 0;
          try { ask = FM.transfer.askingPrice(pl); } catch (e) { ask = pl.value || 0; }
          var owner = pl.teamId ? teamShort(pl.teamId) : t('txt.free');
          var buyBtn = btn(t('btn.buy'), 'fm-btn--primary', function () { buyFlow(pl, ask); });
          if (!s.transferWindowOpen) buyBtn.setAttribute('disabled', 'disabled');
          var cells = [
            posPill(pl.posDetail), pl.name, pl.age,
            caChip(pl.ca), pl.pa, money(ask), owner, buyBtn
          ];
          var tr = tableRow(cells);
          // Click name area to view full card.
          tr.querySelectorAll('.fm-table__cell')[1].style.cursor = 'pointer';
          tr.querySelectorAll('.fm-table__cell')[1].addEventListener('click', function () {
            show('player', { playerId: pl.id });
          });
          body.appendChild(tr);
        })(list[i]);
      }
      table.appendChild(body);
      listWrap.appendChild(table);
    }
    renderMarket();
  }

  // Buy flow with a simple confirm using window.prompt for the offer amount.
  function buyFlow(pl, suggested) {
    var s = S();
    var tm = myTeam();
    if (!s.transferWindowOpen) { toast(t('msg.windowClosed'), 'danger'); return; }
    if (pl.teamId === tm.id) { toast(t('msg.alreadyYours'), 'warn'); return; }
    var ask = suggested;
    if (ask == null) { try { ask = FM.transfer.askingPrice(pl); } catch (e) { ask = pl.value || 0; } }

    var raw = window.prompt(
      t('txt.offerPrompt', { name: pl.name, ask: money(ask), budget: money(tm.finances.transferBudget) }),
      String(Math.round(ask)));
    if (raw == null) return; // cancelled
    var offer = parseInt(raw, 10);
    if (!isFinite(offer) || offer < 0) { toast(t('msg.invalidOffer'), 'danger'); return; }

    var res = { ok: false, reason: 'unavailable' };
    try { res = FM.transfer.buy(tm.id, pl.id, offer); } catch (e) { res = { ok: false, reason: 'error' }; }
    if (res && res.ok) {
      toast(t('msg.signedFor', { name: pl.name, amount: money(res.fee != null ? res.fee : offer) }));
      afterRosterChange();
      refresh();
    } else {
      toast(t('msg.offerRejected', { reason: (res && res.reason ? res.reason : 'unknown') }), 'danger');
    }
  }

  // After buying/selling, make sure lineup is still valid.
  function afterRosterChange() {
    var t = myTeam();
    if (!t) return;
    if (!t.tactics) t.tactics = FM.factory.makeTactics({ formation: t.formation });
    var lineup = t.tactics.lineup || [];
    var valid = lineup.length === FM.STARTING_XI && lineup.every(function (id) {
      var p = player(id);
      return p && p.teamId === t.id;
    });
    if (!valid) autoPick(t);
    try { FM.save.save(); } catch (e) { /* non-fatal */ }
  }

  /* ---- training : focus picker --------------------------------------- */
  function screenTraining(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var tm = myTeam();

    var p = panel(t('screen.training') + ' — ' + tm.name, true);
    p.appendChild(el('p', 'fm-news__body', t('txt.trainingHint')));

    var foci = (FM.training && FM.training.FOCI) ? FM.training.FOCI : ['balanced'];
    var currentFocus = tm.trainingFocus || 'balanced';

    var row = el('div', 'fm-row');
    for (var i = 0; i < foci.length; i++) {
      (function (f) {
        var active = currentFocus === f;
        // focus codes are engine constants → shown as their code (uppercased).
        var b = btn(f.toUpperCase(), active ? 'fm-btn--primary' : 'fm-btn--ghost', function () {
          try { FM.training.setFocus(tm.id, f); } catch (e) { }
          tm.trainingFocus = f; // mirror locally for highlight
          toast(t('msg.trainingFocus', { focus: f }));
          refresh();
        });
        row.appendChild(b);
      })(foci[i]);
    }
    p.appendChild(row);
    root.appendChild(p);

    // Development watchlist: youngest / highest potential gap players.
    var devPanel = panel(t('screen.devWatch'), true);
    var players = squadOf(tm).slice();
    players.sort(function (a, b) { return (b.pa - b.ca) - (a.pa - a.ca); });
    var table = el('table', 'fm-table');
    table.appendChild(tableHead([t('th.name'), t('th.pos'), t('th.age'), t('th.ca'), t('th.pa'), t('th.gap'), t('th.fit')]));
    var body = el('tbody');
    for (var j = 0; j < players.length; j++) {
      var pl = players[j];
      var gap = Math.max(0, (pl.pa || 0) - (pl.ca || 0));
      var gapNode = el('span', null, '+' + gap);
      if (gap >= 8) gapNode.style.color = 'var(--fm-accent)';
      else if (gap >= 3) gapNode.style.color = 'var(--fm-warn)';
      body.appendChild(tableRow([
        pl.name, posPill(pl.posDetail), pl.age, caChip(pl.ca), pl.pa, gapNode, Math.round(pl.fitness)
      ]));
    }
    table.appendChild(body);
    devPanel.appendChild(table);
    root.appendChild(devPanel);
  }

  /* ---- news : full feed ---------------------------------------------- */
  function screenNews(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var s = S();

    var p = panel(t('screen.news'), true);
    var actions = el('div', 'fm-row');
    actions.appendChild(btn(t('btn.markAllRead'), 'fm-btn--ghost', function () {
      try { FM.events.markRead(); } catch (e) { markAllReadFallback(); }
      refresh();
    }));
    p.appendChild(actions);

    var news = (s.news || []).slice().reverse();
    if (!news.length) {
      // News body text is DYNAMIC content; this empty-state placeholder is keyed.
      p.appendChild(el('p', 'fm-news__body', t('txt.noNewsPlay')));
    } else {
      for (var i = 0; i < news.length; i++) {
        (function (n) {
          var node = newsItemNode(n, false);
          node.style.cursor = 'pointer';
          node.addEventListener('click', function () {
            if (!n.read) {
              try { FM.events.markRead(n.id); } catch (e) { n.read = true; }
              renderNav();
            }
            node.className = 'fm-news';
          });
          p.appendChild(node);
        })(news[i]);
      }
    }
    root.appendChild(p);
  }

  function markAllReadFallback() {
    var s = S();
    if (s.news) for (var i = 0; i < s.news.length; i++) s.news[i].read = true;
  }

  // Extract clickable entities from a news item's meta for linkify()
  function buildNewsEntities(n) {
    var m = n.meta || {};
    var ents = [];
    var myTid = FM.state ? FM.state.myTeamId : null;
    [m.playerId, m.mom].forEach(function(pid) {
      if (!pid) return;
      var p = player(pid);
      if (!p) return;
      var names = [dispPlayer(p)];
      if (p.name && p.name !== names[0]) names.push(p.name);
      names.forEach(function(nm) {
        if (nm && nm !== '???') ents.push({ text: nm, screen: 'player', params: { playerId: pid } });
      });
    });
    [m.homeId, m.awayId].forEach(function(tid) {
      if (!tid) return;
      var t = team(tid);
      if (!t) return;
      var displayName = dispTeam(tid);
      var scr = (tid === myTid) ? 'hub' : 'table';
      var names = [displayName];
      if (t.name && t.name !== displayName) names.push(t.name);
      names.forEach(function(nm) {
        if (nm && nm !== '???') ents.push({ text: nm, screen: scr, params: {} });
      });
    });
    return ents;
  }

  // Replace entity names in text with clickable <span class="fm-link"> nodes
  function linkify(text, ents) {
    if (!ents || !ents.length || !text) return document.createTextNode(text || '');
    var matches = [];
    ents.forEach(function(e) {
      if (!e.text) return;
      var idx = text.indexOf(e.text);
      if (idx >= 0) matches.push({ start: idx, end: idx + e.text.length, ent: e });
    });
    if (!matches.length) return document.createTextNode(text);
    matches.sort(function(a, b) { return a.start - b.start; });
    var filtered = [], lastEnd = 0;
    matches.forEach(function(m) {
      if (m.start >= lastEnd) { filtered.push(m); lastEnd = m.end; }
    });
    var frag = document.createDocumentFragment();
    var pos = 0;
    filtered.forEach(function(m) {
      if (m.start > pos) frag.appendChild(document.createTextNode(text.slice(pos, m.start)));
      var span = document.createElement('span');
      span.className = 'fm-link';
      span.textContent = m.ent.text;
      (function(s, p){ span.addEventListener('click', function(e){ e.stopPropagation(); FM.ui.show(s, p); }); })(m.ent.screen, m.ent.params);
      frag.appendChild(span);
      pos = m.end;
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    return frag;
  }

  function newsItemNode(n, compact) {
    var node = el('div', 'fm-news' + (n.read ? '' : ' fm-news--unread'));
    var zh = typeof FM.i18n !== 'undefined' && FM.i18n.lang === 'zh';
    var titleText = (zh && n.titleZh) ? n.titleZh : (n.title || newsTypeLabel(n.type));
    var bodyText  = (zh && n.bodyZh)  ? n.bodyZh  : (n.body  || '');
    // For common structured types, generate Chinese title at render time
    if (zh && !n.titleZh) {
      var rt = newsRenderZh(n);
      if (rt.title) titleText = rt.title;
      if (rt.body)  bodyText  = rt.body;
    }
    var ents = buildNewsEntities(n);
    var titleEl = el('div', 'fm-news__title');
    titleEl.style.color = newsTypeColor(n.type);
    titleEl.appendChild(linkify(titleText, ents));
    node.appendChild(titleEl);
    if (!compact || bodyText) {
      var bodyEl = el('div', 'fm-news__body');
      bodyEl.appendChild(linkify(bodyText, ents));
      node.appendChild(bodyEl);
    }
    var meta = el('div', 'fm-news__body');
    meta.style.fontSize = '10px';
    meta.style.opacity = '0.7';
    meta.textContent = 'S' + n.season + ' · R' + n.round + ' · ' + newsTypeLabel(n.type);
    node.appendChild(meta);
    return node;
  }

  function newsRenderZh(n) {
    var m = n.meta || {};
    var out = { title: '', body: '' };
    try {
      switch (n.type) {
        case 'result':
          if (m.homeId && m.awayId) {
            var hZ = dispTeam(m.homeId), aZ = dispTeam(m.awayId);
            out.title = hZ + ' ' + (m.homeGoals != null ? m.homeGoals + ' - ' + m.awayGoals : 'vs') + ' ' + aZ;
            if (m.outcome === 'win') out.body = hZ + ' 获胜！';
            else if (m.outcome === 'draw') out.body = '双方平局收场。';
            else if (m.outcome === 'loss') out.body = aZ + ' 获胜。';
          }
          break;
        case 'board':
          var pos = m.position, tgt = m.target;
          var posStr = pos ? '目前排名第 ' + pos + ' 位' : '';
          var tgtStr = tgt ? '（目标第 ' + tgt + ' 位）' : '';
          if (m.kind === 'expectation') {
            out.title = '董事会设定赛季目标';
            out.body = '目标：' + (m.label || '') + '，目标排名第 ' + (m.targetPos || '?') + ' 位。';
          } else if (m.kind === 'mood') {
            if (m.mood === 'pleased') { out.title = '董事会对进展满意'; out.body = posStr + tgtStr + '，战绩良好，继续保持。'; }
            else if (m.mood === 'patient') { out.title = '董事会催促改进'; out.body = posStr + tgtStr + '，略低于预期，需要回应。'; }
            else { out.title = '董事会对战绩感到担忧'; out.body = posStr + tgtStr + '，距目标差距明显，耐心已近极限。'; }
          } else if (m.kind === 'verdict') {
            if (m.verdict === 'delighted') { out.title = '董事会大喜 — 超额完成目标'; out.body = '最终排名第' + pos + '位，超过目标（第' + tgt + '位），董事会非常满意。'; }
            else if (m.verdict === 'satisfied') { out.title = '董事会满意 — 目标达成'; out.body = '第' + pos + '名收官，如期完成目标。'; }
            else if (m.verdict === 'disappointed') { out.title = '董事会失望 — 未达目标'; out.body = '最终第' + pos + '位，低于目标（第' + tgt + '位），明年需更好表现。'; }
            else { out.title = '董事会愤怒 — 赛季惨败'; out.body = '第' + pos + '名惨淡收官，远低于目标，主帅地位岌岌可危。'; }
          } else if (m.kind === 'sack') {
            out.title = '主帅遭到解雇';
            out.body = '董事会信心崩塌，主帅被解除职务。';
          }
          break;
        case 'transfer_in':
          if (m.playerId) {
            var p = player(m.playerId);
            out.title = (p ? dispPlayer(p) : '球员') + ' 加盟';
            out.body = '俱乐部完成签约。';
          }
          break;
        case 'transfer_out':
          if (m.playerId) {
            var p2 = player(m.playerId);
            out.title = (p2 ? dispPlayer(p2) : '球员') + ' 离队';
          }
          break;
        case 'injury':
          if (m.playerId) {
            var p3 = player(m.playerId);
            out.title = (p3 ? dispPlayer(p3) : '球员') + ' 受伤';
            out.body = '预计缺阵 ' + (m.days || '?') + ' 天。';
          }
          break;
        case 'milestone':
          if (m.playerId) {
            var p4 = player(m.playerId);
            if (m.goals) out.title = (p4 ? dispPlayer(p4) : '球员') + ' 本赛季进球达 ' + m.goals + ' 球';
            else if (m.apps) out.title = (p4 ? dispPlayer(p4) : '球员') + ' 累计 ' + m.apps + ' 场出场';
          }
          break;
        case 'season_start':
          out.title = '新赛季开幕';
          out.body = '赛季 ' + n.season + ' 正式开始，全力出击！';
          break;
        case 'season_end':
          out.title = '赛季落幕';
          break;
        case 'award':
          out.title = '荣誉时刻';
          break;
      }
    } catch(e) {}
    return out;
  }
  function newsTypeLabel(type) {
    return String(type || 'random').replace(/_/g, ' ').toUpperCase();
  }
  function newsTypeColor(type) {
    switch (type) {
      case 'result': return 'var(--fm-accent)';
      case 'transfer_in': return 'var(--fm-accent2)';
      case 'transfer_out': return 'var(--fm-warn)';
      case 'injury': return 'var(--fm-danger)';
      case 'award':
      case 'milestone': return 'var(--fm-gold)';
      case 'board': return 'var(--fm-accent2)';
      case 'season_start':
      case 'season_end': return 'var(--fm-purple)';
      default: return 'var(--fm-ink)';
    }
  }

  /* ---- finances ------------------------------------------------------ */
  function screenFinances(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var tm = myTeam();

    var p = panel(t('screen.finances.full') + ' — ' + tm.name, true);
    p.appendChild(finStat(t('label.balance'), tm.finances.balance));
    p.appendChild(finStat(t('label.transferBudget'), tm.finances.transferBudget));
    p.appendChild(finStat(t('label.wageBudgetWeekly'), tm.finances.wageBudget));
    p.appendChild(finStat(t('label.wageBillWeekly'), totalWages(tm)));
    var headroom = (tm.finances.wageBudget || 0) - totalWages(tm);
    p.appendChild(finStat(t('label.wageHeadroom'), headroom));
    root.appendChild(p);

    // Wage breakdown by player.
    var wp = panel(t('screen.wageBill'), true);
    var players = squadOf(tm).slice();
    players.sort(function (a, b) { return (b.contract ? b.contract.wage : 0) - (a.contract ? a.contract.wage : 0); });
    var table = el('table', 'fm-table');
    table.appendChild(tableHead([t('th.name'), t('th.pos'), t('th.ca'), t('th.wagePerWk'), t('th.years'), t('th.val')]));
    var body = el('tbody');
    for (var i = 0; i < players.length; i++) {
      var pl = players[i];
      body.appendChild(tableRow([
        pl.name, posPill(pl.posDetail), caChip(pl.ca),
        money(pl.contract ? pl.contract.wage : 0),
        pl.contract ? pl.contract.years : 0,
        money(pl.value)
      ]));
    }
    table.appendChild(body);
    wp.appendChild(table);
    root.appendChild(wp);
  }

  /* ---- history : past seasons ---------------------------------------- */
  function screenHistory(root) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var s = S();

    var p = panel(t('screen.history'), true);
    var hist = s.history || [];
    if (!hist.length) {
      p.appendChild(el('p', 'fm-news__body', t('txt.noSeasons')));
    } else {
      var table = el('table', 'fm-table');
      table.appendChild(tableHead([t('th.season'), t('th.champion'), t('th.myPos'), t('th.myPts'), t('th.promoted'), t('th.relegated')]));
      var body = el('tbody');
      for (var i = hist.length - 1; i >= 0; i--) {
        var h = hist[i];
        var champ = h.championId ? teamName(h.championId) : (h.champion || '-');
        var myPos = h.myPosition != null ? ('#' + h.myPosition) : (h.myPos != null ? '#' + h.myPos : '-');
        var promoted = h.promoted ? h.promoted.map(function (id) { return teamShort(id); }).join(' ') : '-';
        var relegated = h.relegated ? h.relegated.map(function (id) { return teamShort(id); }).join(' ') : '-';
        var champCell = el('span', null, champ);
        if (h.championId === (myTeam() && myTeam().id)) { champCell.appendChild(document.createTextNode(' ')); champCell.appendChild(badge(t('txt.you'), 'fm-badge--gold')); }
        body.appendChild(tableRow([
          h.season != null ? h.season : (i + 1),
          champCell,
          myPos,
          h.myPoints != null ? h.myPoints : '-',
          promoted, relegated
        ]));
      }
      table.appendChild(body);
      p.appendChild(table);
    }
    root.appendChild(p);
  }

  /* ---- settings : prefs / save IO / world IO / language / disclaimer -- */
  function screenSettings(root) {
    var s = S();
    var p = panel(t('screen.settings'), true);

    // Language control (also available in the nav, surfaced here per brief §7.1).
    var langRow = el('div', 'fm-row');
    langRow.style.alignItems = 'center';
    langRow.appendChild(el('span', null, t('label.language')));
    langRow.appendChild(langToggle());
    p.appendChild(langRow);

    if (hasGame()) {
      // Game preference toggles.
      var toggles = el('div', 'fm-row');
      toggles.appendChild(btn(t('txt.fastMatch') + ': ' + (s.settings.fastMatch ? t('txt.on') : t('txt.off')),
        s.settings.fastMatch ? 'fm-btn--primary' : 'fm-btn--ghost', function () {
          s.settings.fastMatch = !s.settings.fastMatch;
          refresh();
        }));
      toggles.appendChild(btn(t('txt.sound') + ': ' + (s.settings.sound ? t('txt.on') : t('txt.off')),
        s.settings.sound ? 'fm-btn--primary' : 'fm-btn--ghost', function () {
          s.settings.sound = !s.settings.sound;
          refresh();
        }));
      p.appendChild(toggles);

      // Difficulty codes are engine constants → shown verbatim, label keyed.
      var diffRow = enumRow(t('label.difficulty'), ['easy', 'normal', 'hard'], s.settings.difficulty, function (v) {
        s.settings.difficulty = v; refresh();
      });
      p.appendChild(diffRow);

      // Save management.
      var saveRow = el('div', 'fm-row');
      saveRow.appendChild(btn(t('btn.save'), 'fm-btn--primary', function () {
        var ok = false; try { ok = FM.save.save(); } catch (e) { ok = false; }
        toast(ok ? t('msg.gameSaved') : t('msg.saveFailed'), ok ? 'info' : 'danger');
      }));
      saveRow.appendChild(btn(t('btn.exportSave'), 'fm-btn--ghost', function () { exportFlow(); }));
      saveRow.appendChild(btn(t('btn.importSave'), 'fm-btn--ghost', function () { importFlow(); }));
      p.appendChild(saveRow);

      var dangerRow = el('div', 'fm-row');
      dangerRow.appendChild(btn(t('btn.abandon'), 'fm-btn--danger', function () {
        if (window.confirm(t('txt.confirmAbandon'))) {
          show('title');
        }
      }));
      dangerRow.appendChild(btn(t('btn.deleteSave'), 'fm-btn--danger', function () {
        if (window.confirm(t('txt.confirmDelete'))) {
          try { FM.save.clear(); } catch (e) { }
          toast(t('msg.saveDeleted'));
        }
      }));
      p.appendChild(dangerRow);
    } else {
      p.appendChild(el('p', 'fm-news__body', t('txt.noCareerProgress')));
      p.appendChild(btn(t('btn.backTitle'), 'fm-btn--primary', function () { show('title'); }));
    }

    // Info.
    var info = el('div', 'fm-news__body');
    info.style.marginTop = '8px';
    info.textContent = 'FM 16 · v' + (FM.VERSION || '1.0.0') + ' · seed ' + (s.settings ? s.settings.seed : '-');
    p.appendChild(info);
    root.appendChild(p);

    // World data catalogue import/export (FM.DB.exportJSON / importJSON).
    var dataPanel = panel(t('screen.dataIO'), true);
    var ioRow = el('div', 'fm-row');
    ioRow.appendChild(btn(t('btn.exportWorld'), 'fm-btn--ghost', function () { exportWorldFlow(); }));
    ioRow.appendChild(btn(t('btn.importWorld'), 'fm-btn--ghost', function () { importWorldFlow(); }));
    dataPanel.appendChild(ioRow);
    root.appendChild(dataPanel);

    // Data disclaimer notice in Settings (brief §7.3).
    var notice = panel(t('screen.dataNotice'), false);
    notice.appendChild(disclaimerBanner());
    root.appendChild(notice);
  }

  /* ---- Save game export / import (portable string) ------------------- */
  function exportFlow() {
    var data = '';
    try { data = FM.save.exportData(); } catch (e) { toast(t('msg.exportFailed'), 'danger'); return; }
    var root = screenEl();
    var p = panel(t('screen.exportSave'), true);
    var ta = el('textarea', 'fm-textarea');
    ta.value = data;
    ta.readOnly = true;
    p.appendChild(ta);
    var row = el('div', 'fm-row');
    row.appendChild(btn(t('btn.selectAll'), 'fm-btn--ghost', function () { ta.select(); }));
    row.appendChild(btn(t('btn.download'), 'fm-btn--ghost', function () {
      downloadText('fm-save.txt', data);
    }));
    row.appendChild(btn(t('btn.back'), 'fm-btn--ghost', function () { show('settings'); }));
    p.appendChild(row);
    clear(root);
    root.appendChild(p);
    ta.select();
  }

  function importFlow() {
    var raw = window.prompt(t('txt.pasteSave'));
    if (raw == null || !raw.trim()) return;
    var ok = false;
    try { ok = FM.save.importData(raw.trim()); } catch (e) { ok = false; }
    if (ok && hasGame()) {
      syncLangFromState();
      toast(t('msg.saveImported'));
      show('hub');
    } else {
      toast(t('msg.importFailed'), 'danger');
    }
  }

  /* ---- World DB catalogue export / import --------------------------- */
  // Export the registered world catalogue (leagues + nations) as JSON — shown
  // in a textarea for copy, with an optional file download.
  function exportWorldFlow() {
    var data = '';
    try {
      if (FM.DB && typeof FM.DB.exportJSON === 'function') data = FM.DB.exportJSON();
    } catch (e) { data = ''; }
    if (!data) { toast(t('msg.worldExportFail'), 'danger'); return; }

    var root = screenEl();
    var p = panel(t('screen.exportWorld'), true);
    p.appendChild(disclaimerBanner());
    var io = el('div', 'fm-data-io');
    var ta = el('textarea', 'fm-textarea');
    ta.value = data;
    ta.readOnly = true;
    io.appendChild(ta);
    var row = el('div', 'fm-row');
    row.appendChild(btn(t('btn.selectAll'), 'fm-btn--ghost', function () { ta.select(); }));
    row.appendChild(btn(t('btn.download'), 'fm-btn--ghost', function () {
      downloadText('fm-world.json', data);
    }));
    row.appendChild(btn(t('btn.back'), 'fm-btn--ghost', function () { show('settings'); }));
    io.appendChild(row);
    p.appendChild(io);
    clear(root);
    root.appendChild(p);
    ta.select();
  }

  // Import a world catalogue: paste JSON into a textarea OR pick a .json file
  // (read via FileReader), then merge via FM.DB.importJSON.
  function importWorldFlow() {
    var root = screenEl();
    var p = panel(t('screen.importWorld'), true);
    p.appendChild(el('p', 'fm-news__body', t('txt.importWorldHint')));

    var io = el('div', 'fm-data-io');
    var ta = el('textarea', 'fm-textarea');
    ta.placeholder = '{ "_fmdb": true, "leagues": [...], "nations": [...] }';
    io.appendChild(ta);

    // File input → FileReader → textarea.
    var file = el('input');
    file.type = 'file';
    file.accept = '.json,application/json,text/plain';
    file.className = 'fm-input';
    file.addEventListener('change', function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () { ta.value = String(reader.result || ''); };
      reader.onerror = function () { toast(t('msg.fileReadFail'), 'danger'); };
      reader.readAsText(f);
    });
    io.appendChild(file);

    var row = el('div', 'fm-row');
    row.appendChild(btn(t('btn.import'), 'fm-btn--primary', function () {
      var raw = (ta.value || '').trim();
      if (!raw) { toast(t('msg.importFailed'), 'danger'); return; }
      var res = { ok: false, reason: 'unknown', leagues: 0, nations: 0 };
      try {
        if (FM.DB && typeof FM.DB.importJSON === 'function') res = FM.DB.importJSON(raw);
      } catch (e) { res = { ok: false, reason: (e && e.message) || 'error' }; }
      if (res && res.ok) {
        toast(t('msg.worldImportOk', { leagues: res.leagues || 0, nations: res.nations || 0 }));
        show('settings');
      } else {
        toast(t('msg.worldImportFail', { reason: (res && res.reason) || 'unknown' }), 'danger');
      }
    }));
    row.appendChild(btn(t('btn.back'), 'fm-btn--ghost', function () { show('settings'); }));
    io.appendChild(row);
    p.appendChild(io);
    clear(root);
    root.appendChild(p);
  }

  // Trigger a client-side text download (works under file://; falls back to a
  // copy-able state if the browser blocks the synthetic click).
  function downloadText(filename, text) {
    try {
      var blob = new Blob([text], { type: 'application/octet-stream' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        try { URL.revokeObjectURL(url); } catch (e) { }
      }, 0);
    } catch (e) { /* non-fatal: textarea copy remains available */ }
  }

  /* ---- match : the marquee screen (pitch animation) ------------------ */
  function screenMatch(root, params) {
    if (!hasGame()) { root.appendChild(emptyState(t('txt.noCareer'))); return; }
    var s = S();
    var lg = myLeague();

    var fixture = (params && params.fixture) || nextFixtureForMe(lg);
    if (!fixture) {
      var done = panel(t('screen.noMatch'), true);
      if (s.round >= FM.ROUNDS_PER_SEASON) {
        done.appendChild(el('p', null, t('txt.seasonCompleteTitle')));
        done.appendChild(btn(t('btn.endSeason'), 'fm-btn--primary', function () { doEndSeason(); }));
      } else {
        done.appendChild(el('p', null, t('txt.noFixtureRound')));
        done.appendChild(btn(t('txt.advanceRound'), 'fm-btn--primary', function () { doContinue(); }));
      }
      root.appendChild(done);
      return;
    }

    var home = team(fixture.homeId);
    var away = team(fixture.awayId);

    // Pre-match panel: scoreboard + lineup readiness + GO button.
    var pre = panel(null, true);
    var sb = renderScoreboard({
      homeId: fixture.homeId, awayId: fixture.awayId,
      homeGoals: 0, awayGoals: 0, clock: 0,
      ticker: t('txt.kickoffSoon') + ' · ' + teamName(fixture.homeId).toUpperCase() + ' ' + t('txt.vs') + ' ' + teamName(fixture.awayId).toUpperCase()
    });
    pre.appendChild(sb);
    root.appendChild(pre);

    // Pitch canvas.
    var pitchWrap = el('div', 'fm-pitch');
    var hud = el('div', 'fm-pitch__hud');
    hud.appendChild(el('span', null, home ? home.short : 'HOM'));
    hud.appendChild(el('span', null, away ? away.short : 'AWY'));
    pitchWrap.appendChild(hud);
    var canvas = el('canvas', 'fm-pitch__canvas');
    // Match pitch.js's internal logical resolution (LOGICAL_W=160, LOGICAL_H=120)
    // so the coordinate system is consistent even before FM.pitch.init runs;
    // CSS width:100% + image-rendering:pixelated handles the visual upscale.
    canvas.width = 160; canvas.height = 120;
    canvas.id = 'fm-match-canvas';
    pitchWrap.appendChild(canvas);
    root.appendChild(pitchWrap);

    // Controls.
    var controls = panel(null, false);
    var ctrlRow = el('div', 'fm-row');
    var goBtn = btn(s.settings.fastMatch ? t('btn.simulateFast') : t('btn.kickOff'), 'fm-btn--primary', function () {
      goBtn.setAttribute('disabled', 'disabled');
      runMyMatch(fixture, home, away, canvas, pre);
    });
    ctrlRow.appendChild(goBtn);

    var fastToggle = btn(t('txt.fast') + ': ' + (s.settings.fastMatch ? t('txt.on') : t('txt.off')), 'fm-btn--ghost', function () {
      s.settings.fastMatch = !s.settings.fastMatch;
      goBtn.textContent = s.settings.fastMatch ? t('btn.simulateFast') : t('btn.kickOff');
      fastToggle.textContent = t('txt.fast') + ': ' + (s.settings.fastMatch ? t('txt.on') : t('txt.off'));
    });
    ctrlRow.appendChild(fastToggle);
    ctrlRow.appendChild(btn(t('nav.tactics'), 'fm-btn--ghost', function () { show('tactics'); }));
    controls.appendChild(ctrlRow);
    root.appendChild(controls);
  }

  // Run the user's own match through the pitch, then continue the round.
  function runMyMatch(fixture, home, away, canvas, prePanel) {
    var s = S();

    // Ensure both teams have valid tactics + lineups (auto-pick if missing).
    var homeTactics = ensureTactics(home);
    var awayTactics = ensureTactics(away);

    var sim;
    try {
      sim = FM.match.simulate(home, away, homeTactics, awayTactics);
    } catch (e) {
      toast(t('msg.matchError'), 'danger');
      // Fall back to advancing without my visual match.
      finishMyMatch(fixture, null);
      return;
    }
    if (!sim || !sim.result) { finishMyMatch(fixture, null); return; }

    // Init pitch once and play.
    try {
      if (!pitchReady || lastCanvas !== canvas) {
        FM.pitch.init(canvas);
        pitchReady = true;
        lastCanvas = canvas;
      }
    } catch (e) { /* if pitch fails to init, still resolve via onEnd path below */ }

    var resolved = false;
    var safetyTimer = null;
    function onEnd(result) {
      if (resolved) return;
      resolved = true;
      // Release the safety-net timer so a backgrounded tab can't fire it late.
      if (safetyTimer != null) { clearTimeout(safetyTimer); safetyTimer = null; }
      finishMyMatch(fixture, result || sim.result);
    }

    var opts = {
      speed: 1,
      fast: !!s.settings.fastMatch,
      onEnd: onEnd
    };

    try {
      FM.pitch.play(sim, home, away, opts);
    } catch (e) {
      // If presentation fails, resolve immediately with the simulated result.
      onEnd(sim.result);
    }

    // Safety net: if pitch never calls onEnd (e.g. fast path edge), resolve.
    // Non-fast cap kept modest (~20s) so a tab switch can't strand the match
    // for two minutes; cleared in onEnd once the match resolves normally.
    safetyTimer = setTimeout(function () { if (!resolved) onEnd(sim.result); }, s.settings.fastMatch ? 50 : 20000);
  }

  var lastCanvas = null;

  // After my match resolves: apply round, show result + continue button.
  function finishMyMatch(fixture, myResult) {
    try { FM.pitch.stop(); } catch (e) { }
    advanceRound(myResult);
    showRoundResult(fixture, myResult);
  }

  /* =========================================================================
   * 9. THE TURN ENGINE — continue / advance the season one round.
   *    Order (per spec): training -> events -> my match (pitch) -> AI matches
   *    (season.playRound) -> table/news update -> season-end check.
   * ========================================================================= */

  // Called from non-match contexts (e.g. bye round) to push the season on.
  function doContinue() {
    if (advancing) return;
    var s = S();
    var lg = myLeague();
    var next = nextFixtureForMe(lg);
    if (next) {
      // There IS a match for me — route to the match screen to play it.
      show('match', { fixture: next });
      return;
    }
    if (s.round >= FM.ROUNDS_PER_SEASON) { doEndSeason(); return; }
    // No fixture but season not over: just play the AI round and advance.
    advanceRound(null);
    showRoundResult(null, null);
  }

  // The core of advancing: weekly prep + AI fixtures + bookkeeping.
  function advanceRound(myResult) {
    if (advancing) return;
    advancing = true;
    var s = S();
    var t = myTeam();
    try {
      // 1. Weekly training for my team (and let module decide AI).
      if (t) { try { FM.training.trainWeek(t.id); } catch (e) { } }

      // 2. Advance the week (fitness recovery, morale decay, injury healing).
      try { FM.season.advanceWeek(); } catch (e) { }

      // 3. Random weekly events (news).
      try { FM.events.weeklyRoll(); } catch (e) { }

      // 4. AI transfers (if window open).
      if (s.transferWindowOpen) { try { FM.transfer.runAITransfers(); } catch (e) { } }

      // 5. Play the round: my injected result (if any) + all AI fixtures.
      try {
        FM.season.playRound(myResult || undefined);
      } catch (e) {
        // Fallback: if playRound throws, at least mark my fixture done.
        applyMyResultFallback(myResult);
      }

      // 6. Make sure the table is fresh.
      var lg = myLeague();
      if (lg) {
        try { FM.season.recomputeTable(lg); } catch (e) { lg.table = buildFallbackTable(lg); }
      }

      // 7. Persist progress.
      try { FM.save.save(); } catch (e) { }
    } finally {
      advancing = false;
    }
    renderNav();
  }

  // If season.playRound is unavailable, at least record my own fixture.
  function applyMyResultFallback(myResult) {
    if (!myResult) return;
    var lg = myLeague();
    if (!lg) return;
    var fx = lg.fixtures || [];
    for (var i = 0; i < fx.length; i++) {
      if (!fx[i].played && fx[i].homeId === myResult.homeId && fx[i].awayId === myResult.awayId) {
        fx[i].played = true; fx[i].result = myResult;
        try { FM.season.applyResult(lg, myResult); } catch (e) { }
        break;
      }
    }
    if (S().round < FM.ROUNDS_PER_SEASON) S().round = S().round + 1;
  }

  // Show the post-round result screen with a continue button.
  function showRoundResult(fixture, myResult) {
    var root = screenEl();
    clear(root);
    var s = S();
    var lg = myLeague();

    var p = panel(t('screen.roundResults', { n: (s.round || 0) }), true);

    // My result headline.
    if (myResult) {
      var sb = renderScoreboard({
        homeId: myResult.homeId, awayId: myResult.awayId,
        homeGoals: myResult.homeGoals, awayGoals: myResult.awayGoals,
        ticker: resultTicker(myResult)
      });
      p.appendChild(sb);

      // Scorers list (player names DYNAMIC).
      if (myResult.scorers && myResult.scorers.length) {
        var sc = el('div', 'fm-news__body');
        sc.style.textAlign = 'center';
        sc.textContent = myResult.scorers.map(function (g) {
          var nm = player(g.playerId);
          return (nm ? nm.name : '?') + " " + g.minute + "'";
        }).join('  ·  ');
        p.appendChild(sc);
      }
      // MoM (player name DYNAMIC; the MOTM label is keyed).
      if (myResult.mom) {
        var mom = player(myResult.mom);
        if (mom) {
          var momLine = el('div', 'fm-center');
          momLine.appendChild(badge(t('txt.motm') + ': ' + mom.name, 'fm-badge--gold'));
          p.appendChild(momLine);
        }
      }
    } else if (fixture) {
      var fr = fixture.result;
      if (fr) {
        p.appendChild(renderScoreboard({
          homeId: fr.homeId, awayId: fr.awayId,
          homeGoals: fr.homeGoals, awayGoals: fr.awayGoals,
          ticker: t('txt.fullTime')
        }));
      }
    } else {
      p.appendChild(el('p', 'fm-center', t('txt.roundAdvanced')));
    }
    root.appendChild(p);

    // Other results this round.
    var others = panel(t('screen.otherResults'), false);
    var fxs = lg ? lastPlayedRoundFixtures(lg) : [];
    if (fxs.length) {
      var table = el('table', 'fm-table');
      table.appendChild(tableHead([t('th.home'), t('th.score'), t('th.away')]));
      var body = el('tbody');
      var tm = myTeam();
      for (var i = 0; i < fxs.length; i++) {
        var fx = fxs[i];
        if (!fx.result) continue;
        var mine = (tm && (fx.homeId === tm.id || fx.awayId === tm.id));
        body.appendChild(tableRow([
          teamShort(fx.homeId),
          fx.result.homeGoals + ' - ' + fx.result.awayGoals,
          teamShort(fx.awayId)
        ], mine ? 'fm-table__row--me' : ''));
      }
      table.appendChild(body);
      others.appendChild(table);
    } else {
      others.appendChild(el('p', 'fm-news__body', t('txt.noFixtures')));
    }
    root.appendChild(others);

    // Mini table snapshot.
    var snap = panel(t('screen.standings'), false);
    var rows = lg && lg.table && lg.table.length ? lg.table : (lg ? buildFallbackTable(lg) : []);
    if (rows.length) {
      var st = el('table', 'fm-table');
      st.appendChild(tableHead([t('th.rank'), t('th.team'), t('th.p'), t('th.gd'), t('th.pts')]));
      var sb2 = el('tbody');
      var me = myTeam();
      for (var j = 0; j < rows.length; j++) {
        var row = rows[j];
        var cls = (me && row.teamId === me.id) ? 'fm-table__row--me' : '';
        sb2.appendChild(tableRow([j + 1, teamShort(row.teamId), row.played, plusMinus(row.gd), el('strong', null, row.points)], cls));
      }
      st.appendChild(sb2);
      snap.appendChild(st);
    }
    root.appendChild(snap);

    // Continue / season-end.
    var actions = panel(null, false);
    var btnRow = el('div', 'fm-row');
    if (s.round >= FM.ROUNDS_PER_SEASON) {
      btnRow.appendChild(btn(t('btn.endSeason'), 'fm-btn--primary', function () { doEndSeason(); }));
    } else {
      btnRow.appendChild(btn(t('btn.continue'), 'fm-btn--primary', function () { doContinue(); }));
    }
    btnRow.appendChild(btn(t('btn.office'), 'fm-btn--ghost', function () { show('hub'); }));
    btnRow.appendChild(btn(t('nav.table'), 'fm-btn--ghost', function () { show('table'); }));
    actions.appendChild(btnRow);
    root.appendChild(actions);

    // Make sure nav reflects unread news.
    renderNav();
  }

  function resultTicker(r) {
    var tm = myTeam();
    if (!tm) return t('txt.fullTime');
    var iAmHome = r.homeId === tm.id;
    var myGoals = iAmHome ? r.homeGoals : r.awayGoals;
    var oppGoals = iAmHome ? r.awayGoals : r.homeGoals;
    if (myGoals > oppGoals) return t('txt.win') + ' ' + myGoals + '-' + oppGoals;
    if (myGoals < oppGoals) return t('txt.defeat') + ' ' + myGoals + '-' + oppGoals;
    return t('txt.draw') + ' ' + myGoals + '-' + oppGoals;
  }

  // Fixtures from the most recently played round.
  function lastPlayedRoundFixtures(lg) {
    var fx = lg.fixtures || [];
    var maxPlayed = 0;
    for (var i = 0; i < fx.length; i++) if (fx[i].played) maxPlayed = Math.max(maxPlayed, fx[i].round);
    var out = [];
    for (var j = 0; j < fx.length; j++) if (fx[j].round === maxPlayed && fx[j].played) out.push(fx[j]);
    return out;
  }

  /* =========================================================================
   * 10. SEASON END
   * ========================================================================= */
  function doEndSeason() {
    if (advancing) return;
    advancing = true;
    var summary = null;
    try {
      summary = FM.season.endSeason();
    } catch (e) {
      summary = null;
    } finally {
      advancing = false;
    }
    try { FM.save.save(); } catch (e) { }
    renderNav();
    showSeasonSummary(summary);
  }

  function showSeasonSummary(summary) {
    var root = screenEl();
    clear(root);
    var s = S();

    // Prefer the authoritative season the summary captured for the finished
    // campaign; fall back to deriving it from the (already-bumped) live state.
    var reviewSeason = (summary && summary.season != null) ? summary.season : ((s.season || 1) - 1);
    var p = panel(t('screen.seasonReview', { n: reviewSeason }), true);
    var title = el('div', 'fm-title-screen');
    title.style.minHeight = '20vh';

    if (summary && summary.championId) {
      var champ = teamName(summary.championId); // club name DYNAMIC
      var h = el('h2', null, '🏆 ' + champ + ' 🏆');
      h.style.color = 'var(--fm-gold)';
      title.appendChild(h);
      title.appendChild(el('div', 'fm-news__body', t('txt.champions')));
    } else if (summary && summary.champion) {
      var h2 = el('h2', null, summary.champion);
      h2.style.color = 'var(--fm-gold)';
      title.appendChild(h2);
    } else {
      title.appendChild(el('h2', null, t('txt.seasonCompleteTitle')));
    }
    p.appendChild(title);

    // My finish.
    var me = myTeam();
    if (summary) {
      var myPos = summary.myPosition != null ? summary.myPosition : summary.myPos;
      if (myPos != null) {
        var line = el('p', 'fm-center');
        var champWon = (summary.championId && me && summary.championId === me.id);
        line.textContent = champWon ? t('txt.youWonTitle') : t('txt.youFinished', { pos: myPos });
        line.style.color = champWon ? 'var(--fm-gold)' : 'var(--fm-accent)';
        p.appendChild(line);
      }
      // Promotion / relegation notices.
      if (summary.promoted && me && summary.promoted.indexOf(me.id) >= 0) {
        var pr = el('p', 'fm-center'); pr.style.color = 'var(--fm-gold)'; pr.textContent = t('txt.promoted'); p.appendChild(pr);
      }
      if (summary.relegated && me && summary.relegated.indexOf(me.id) >= 0) {
        var rg = el('p', 'fm-center'); rg.style.color = 'var(--fm-danger)'; rg.textContent = t('txt.relegated'); p.appendChild(rg);
      }
    }
    root.appendChild(p);

    // Awards / top scorers if provided.
    if (summary && summary.topScorers && summary.topScorers.length) {
      var ts = panel(t('screen.topScorers'), false);
      var table = el('table', 'fm-table');
      table.appendChild(tableHead([t('th.player'), t('th.team'), t('th.gls')]));
      var body = el('tbody');
      for (var i = 0; i < summary.topScorers.length && i < 10; i++) {
        var row = summary.topScorers[i];
        var pl = player(row.playerId || row.id);
        body.appendChild(tableRow([
          pl ? pl.name : (row.name || '?'),
          pl && pl.teamId ? teamShort(pl.teamId) : '-',
          row.goals != null ? row.goals : '-'
        ]));
      }
      table.appendChild(body);
      ts.appendChild(table);
      root.appendChild(ts);
    }

    // Continue into the new season.
    var actions = panel(null, false);
    var row = el('div', 'fm-row');
    row.appendChild(btn(t('btn.nextSeason'), 'fm-btn--primary', function () {
      // endSeason already opened the new season; just go to the office.
      toast(t('msg.seasonBegins', { n: (s.season || 1) }));
      show('hub');
    }));
    row.appendChild(btn(t('btn.viewHistory'), 'fm-btn--ghost', function () { show('history'); }));
    actions.appendChild(row);
    root.appendChild(actions);
  }

  /* =========================================================================
   * 11. World building helpers (wrap FM.data — runtime only)
   * ========================================================================= */
  // Build a fresh world into FM.state for a given manager/seed (preview or
  // commit). leagueId (optional) routes data.newGame through FM.DB.buildWorld
  // for the chosen real league; omitting it lets data.js default (first league
  // when the DB is populated, or the legacy procedural world when it is empty).
  function buildWorld(managerName, seed, myTeamId, leagueId) {
    var opts = { managerName: (managerName || '').trim() || 'Gaffer', seed: seed };
    if (myTeamId) opts.myTeamId = myTeamId;
    if (leagueId) opts.leagueId = leagueId;
    try {
      FM.data.newGame(opts);
      return true;
    } catch (e) {
      return false;
    }
  }

  // PURE PREVIEW: produce a render-ready team list for a seed WITHOUT mutating
  // the live FM.state. FM.data.newGame swaps state contents in place, so we
  // snapshot the live state's own keys (the original child objects stay
  // referenced by the snapshot), build the preview world, read plain rows, then
  // restore the snapshot via FM.setState. An in-progress save is never lost.
  // Returns [{id,name,short,color1,color2,reputation,tier,leagueName}], strongest first.
  // leagueId (optional): when given, the preview world is built for that DB
  // league and the rows are restricted to that league's clubs.
  function previewTeams(managerName, seed, leagueId) {
    var backup = null;
    try {
      var live = FM.state;
      backup = {};
      for (var k in live) {
        if (Object.prototype.hasOwnProperty.call(live, k)) backup[k] = live[k];
      }
    } catch (e) { backup = null; }

    var rows = [];
    try {
      if (!buildWorld(managerName, seed, null, leagueId)) return [];
      var s = S();
      // Prefer save.js's render-ready enumerator if present (no live refs).
      if (FM.save && typeof FM.save.getTeamsForNewGame === 'function') {
        try { rows = FM.save.getTeamsForNewGame() || []; } catch (e) { rows = []; }
      }
      // Fallback: enumerate the top league ourselves into plain rows.
      if (!rows.length) {
        var leagueName = {}, leagueTier = {};
        var lgs = s.leagues || [];
        for (var li = 0; li < lgs.length; li++) {
          var lg = lgs[li];
          if (!lg) continue;
          var tids = lg.teamIds || [];
          for (var ti = 0; ti < tids.length; ti++) {
            leagueName[tids[ti]] = lg.name;
            leagueTier[tids[ti]] = lg.tier;
          }
        }
        var first = (s.leagues && s.leagues[0]) || null;
        var ids = first ? first.teamIds : Object.keys(s.teams || {});
        for (var i = 0; i < ids.length; i++) {
          var t = team(ids[i]);
          if (!t) continue;
          rows.push({
            id: t.id, name: t.name, short: t.short,
            color1: t.color1, color2: t.color2,
            reputation: t.reputation,
            tier: leagueTier[t.id] != null ? leagueTier[t.id] : 99,
            leagueName: leagueName[t.id] || ''
          });
        }
      }
      // When a specific DB league was requested, restrict the picker rows to
      // the clubs of the league the human plays in (data.js builds extra
      // leagues as AI divisions; we only let them pick from their own league).
      if (leagueId) {
        var playLg = leagueForDb(s, leagueId);
        if (playLg && playLg.teamIds && playLg.teamIds.length) {
          var allow = {};
          for (var ai = 0; ai < playLg.teamIds.length; ai++) allow[playLg.teamIds[ai]] = true;
          rows = rows.filter(function (r) { return allow[r.id]; });
        }
      }
    } catch (e) {
      rows = [];
    } finally {
      // Restore the live state contents exactly as they were.
      if (backup) { try { FM.setState(backup); } catch (e) { /* non-fatal */ } }
    }
    return rows;
  }

  // Find the in-state League the human plays in for a given DB league id. The
  // data-driven buildWorld writes settings.leagueId and keeps the player's
  // league as the first one; we match on settings.leagueId, falling back to the
  // first league. (League ids in state are factory-generated, not the DB id.)
  function leagueForDb(s, dbLeagueId) {
    if (!s || !s.leagues || !s.leagues.length) return null;
    // data.js sets settings.leagueId to the DB id and makes the human league
    // the primary one; its position is index 0 by construction.
    if (s.settings && s.settings.leagueId === dbLeagueId) return s.leagues[0];
    return s.leagues[0];
  }

  // Commit a final new game with the chosen club and ensure lineup ready.
  function commitNewGame(managerName, seed, teamId, leagueId) {
    var ok = buildWorld(managerName, seed, teamId, leagueId);
    if (!ok) return false;
    var s = S();
    // Guarantee my team id is set (in case data.newGame chose randomly).
    if (teamId && s.teams && s.teams[teamId]) s.myTeamId = teamId;
    if (!hasGame()) return false;
    var t = myTeam();
    // Ensure tactics + a valid starting XI exist from the off.
    if (!t.tactics) t.tactics = FM.factory.makeTactics({ formation: t.formation });
    autoPick(t);
    return true;
  }

  /* =========================================================================
   * 12. Lineup / tactics helpers (wrap FM.tactics — runtime only)
   * ========================================================================= */
  function ensureTactics(t) {
    if (!t) return FM.factory.makeTactics();
    if (!t.tactics) t.tactics = FM.factory.makeTactics({ formation: t.formation });
    // Sync mirrors.
    t.tactics.formation = t.formation || t.tactics.formation || '442';
    t.tactics.aggression = t.tacticAggression != null ? t.tacticAggression : t.tactics.aggression;
    var lu = t.tactics.lineup;
    var valid = lu && lu.length === FM.STARTING_XI && lu.every(function (id) {
      var p = player(id);
      return p && p.teamId === t.id && p.injuryDays === 0;
    });
    if (!valid) {
      try {
        var picked = FM.tactics.autoPickXI(t, t.formation);
        if (picked && picked.length === FM.STARTING_XI) t.tactics.lineup = picked;
      } catch (e) { /* leave empty; match.simulate auto-picks */ }
    }
    return t.tactics;
  }

  // Auto-pick best XI into team.tactics.lineup.
  function autoPick(t) {
    if (!t) return;
    if (!t.tactics) t.tactics = FM.factory.makeTactics({ formation: t.formation });
    try {
      var picked = FM.tactics.autoPickXI(t, t.formation);
      if (picked && picked.length === FM.STARTING_XI) {
        t.tactics.lineup = picked;
        return;
      }
    } catch (e) { /* fall through to manual fallback */ }
    // Fallback: naive pick (GK first, then by CA).
    t.tactics.lineup = naivePick(t);
  }

  // Deterministic-enough naive pick when tactics.autoPickXI is unavailable.
  function naivePick(t) {
    var sq = squadOf(t).filter(function (p) { return p.injuryDays === 0; });
    var slots = formationSlots(t.formation);
    var used = {};
    var lineup = new Array(slots.length);
    for (var i = 0; i < slots.length; i++) {
      var pos = slots[i].pos;
      var best = null, bestScore = -1;
      for (var j = 0; j < sq.length; j++) {
        var p = sq[j];
        if (used[p.id]) continue;
        var fit = 0;
        try { fit = FM.tactics.roleFitness(p, pos); } catch (e) { fit = (p.posDetail === pos) ? 1 : 0.4; }
        var score = fit * 100 + (p.ca || 0);
        if (score > bestScore) { bestScore = score; best = p; }
      }
      if (best) { lineup[i] = best.id; used[best.id] = true; }
    }
    // Fill any gaps (e.g. tiny squad) with remaining players.
    for (var k = 0; k < lineup.length; k++) {
      if (!lineup[k]) {
        for (var m = 0; m < sq.length; m++) { if (!used[sq[m].id]) { lineup[k] = sq[m].id; used[sq[m].id] = true; break; } }
      }
    }
    return lineup;
  }

  function formationSlots(key) {
    var f = FM.FORMATIONS[key] || FM.FORMATIONS['442'];
    return f.slots;
  }

  /* =========================================================================
   * 13. League position helpers
   * ========================================================================= */
  function leaguePosition(lg, teamId) {
    if (!lg) return 0;
    var rows = lg.table && lg.table.length ? lg.table : buildFallbackTable(lg);
    for (var i = 0; i < rows.length; i++) if (rows[i].teamId === teamId) return i + 1;
    return 0;
  }

  // The round season.playRound will play NEXT (preseason round 0 plays round 1;
  // otherwise st.round itself is the round about to be played). Single source of
  // truth so nextFixtureForMe and the Fixtures "NEXT" marker stay aligned.
  function nextRoundToPlay() {
    var r = S().round || 0;
    return r < 1 ? 1 : r;
  }

  function nextFixtureForMe(lg) {
    if (!lg) return null;
    var t = myTeam();
    if (!t) return null;
    var fx = lg.fixtures || [];
    var targetRound = nextRoundToPlay();
    // Prefer the fixture in the upcoming round; else the earliest unplayed.
    var earliest = null;
    for (var i = 0; i < fx.length; i++) {
      var f = fx[i];
      if (f.played) continue;
      if (f.homeId !== t.id && f.awayId !== t.id) continue;
      if (f.round === targetRound) return f;
      if (!earliest || f.round < earliest.round) earliest = f;
    }
    return earliest;
  }

  /* =========================================================================
   * 14. ROUTER — show / refresh
   * ========================================================================= */
  function show(name, params) {
    if (SCREENS.indexOf(name) < 0) name = hasGame() ? 'hub' : 'title';
    current = name;
    currentParams = params || null;
    renderNav();
    renderScreen();
    try { FM.bus.emit(FM.EVENTS.SCREEN_CHANGE, name); } catch (e) { }
  }

  function renderScreen() {
    var root = screenEl();
    if (!root) return;
    clear(root);
    try {
      switch (current) {
        case 'title': screenTitle(root); break;
        case 'newGame': screenNewGame(root); break;
        case 'hub': screenHub(root); break;
        case 'squad': screenSquad(root); break;
        case 'player': screenPlayer(root, currentParams); break;
        case 'tactics': screenTactics(root); break;
        case 'fixtures': screenFixtures(root); break;
        case 'table': screenTable(root); break;
        case 'match': screenMatch(root, currentParams); break;
        case 'transfer': screenTransfer(root); break;
        case 'training': screenTraining(root); break;
        case 'news': screenNews(root); break;
        case 'finances': screenFinances(root); break;
        case 'history': screenHistory(root); break;
        case 'settings': screenSettings(root); break;
        case 'youth':   if (FM.ui._screenYouth)  FM.ui._screenYouth();  break;
        case 'scouts':  if (FM.ui._screenScouts) FM.ui._screenScouts(); break;
        case 'press':   if (FM.ui._screenPress)  FM.ui._screenPress(currentParams); break;
        default: screenTitle(root); break;
      }
    } catch (e) {
      // Never leave a blank screen — show a recoverable error panel.
      clear(root);
      var p = panel(t('screen.error'), true);
      p.appendChild(el('p', 'fm-news__body', t('txt.renderError', { name: current })));
      var msg = el('p', 'fm-news__body');
      msg.style.fontSize = '10px';
      msg.textContent = String(e && e.message ? e.message : e);
      p.appendChild(msg);
      p.appendChild(btn(hasGame() ? t('btn.backOffice') : t('btn.backTitle2'), 'fm-btn--primary', function () {
        show(hasGame() ? 'hub' : 'title');
      }));
      root.appendChild(p);
    }
  }

  function refresh() {
    renderNav();
    renderScreen();
  }

  /* =========================================================================
   * 15. BUS SUBSCRIPTIONS — attached at init (runtime), not at load.
   * ========================================================================= */
  function subscribeBus() {
    if (subscribed) return;
    subscribed = true;

    FM.bus.on(FM.EVENTS.NEWS_ADDED, function () {
      // Refresh nav badge; refresh news screen if visible.
      renderNav();
      if (current === 'news' || current === 'hub') {
        // Defer to avoid re-entrancy during emit.
        scheduleRefresh();
      }
    });

    FM.bus.on(FM.EVENTS.TRANSFER_DONE, function () {
      if (current === 'transfer' || current === 'squad' || current === 'hub') scheduleRefresh();
    });

    FM.bus.on(FM.EVENTS.ROUND_ADVANCED, function () {
      renderNav();
    });

    FM.bus.on(FM.EVENTS.SEASON_ENDED, function () {
      renderNav();
    });

    // Live scoreboard ticks during a match (pitch emits MATCH_TICK).
    FM.bus.on(FM.EVENTS.MATCH_TICK, function (ev) {
      if (!ev) return;
      updateLiveScoreboard(ev);
    });
    FM.bus.on(FM.EVENTS.MATCH_START, function () { liveScore = { home: 0, away: 0 }; });
    FM.bus.on(FM.EVENTS.MATCH_END, function () { /* result screen handles the rest */ });
  }

  var liveScore = { home: 0, away: 0 };
  var refreshScheduled = false;
  function scheduleRefresh() {
    if (refreshScheduled) return;
    refreshScheduled = true;
    setTimeout(function () { refreshScheduled = false; refresh(); }, 0);
  }

  // Update the on-screen scoreboard from a streamed MatchEvent.
  function updateLiveScoreboard(ev) {
    if (current !== 'match') return;
    if (ev.type === 'goal') {
      if (ev.team === 'home') liveScore.home++;
      else liveScore.away++;
    }
    var board = document.querySelector('.fm-scoreboard');
    if (!board) return;
    var scoreEl = board.querySelector('.fm-scoreboard__score');
    if (scoreEl) scoreEl.textContent = liveScore.home + ' - ' + liveScore.away;
    var clk = board.querySelector('.fm-scoreboard__clock');
    if (clk && ev.minute != null) clk.textContent = ev.minute + "'";
    var ticker = board.parentNode ? board.parentNode.querySelector('.fm-ticker') : null;
    if (ticker && ev.detail) ticker.textContent = ev.detail;
  }

  /* =========================================================================
   * 16. INIT — wired by FM.boot() (contract.js) on DOMContentLoaded.
   *    Decides title vs continue based on FM.save.hasSave().
   * ========================================================================= */
  function init() {
    if (booted) return;
    booted = true;
    subscribeBus();

    // Decide opening screen.
    var savedExists = false;
    try { savedExists = FM.save.hasSave(); } catch (e) { savedExists = false; }

    if (savedExists) {
      var loaded = false;
      try { loaded = FM.save.load(); } catch (e) { loaded = false; }
      if (loaded && hasGame()) {
        show('hub');
        return;
      }
    }
    show('title');
  }

  /* =========================================================================
   * 17. window load fallback (per brief): initialise + show main menu.
   *     Registered at load time (this is NOT an FM.* module call — only a
   *     listener that fires later). FM.boot() may have already run init();
   *     the `booted` guard makes this idempotent. If for any reason init has
   *     not yet run by window.load, this kicks it off and shows the menu.
   * ========================================================================= */
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('load', function () {
      // If FM.boot already initialised us, do nothing (guarded by `booted`).
      if (!booted) {
        try { init(); } catch (e) { /* swallow — fall back below */ }
      }
      // Guarantee a visible screen even if everything else failed.
      var root = (typeof document !== 'undefined') && document.getElementById('screen');
      if (root && !root.firstChild) {
        try { show(hasGame() ? 'hub' : 'title'); } catch (e) { /* last resort: leave shell content */ }
      }
    });
  }

  /* =========================================================================
   * PUBLIC API (exact keys from contract.js §14 ui mount)
   * ========================================================================= */
  return {
    init: init,
    show: show,
    refresh: refresh,
    toast: toast,
    renderScoreboard: renderScoreboard,
    SCREENS: SCREENS
  };
})();
