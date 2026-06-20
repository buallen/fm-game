/* ===========================================================================
 * bilingual.js — Bilingual name lookup (EN ↔ ZH) for clubs, leagues, players,
 *                nations, positions and cities. Mounted as FM.bilingual.
 *
 * IRON RULE: IIFE runs at load time; never calls FM.* module functions here.
 * All cross-module calls only inside runtime function bodies.
 * =========================================================================== */
FM.bilingual = (function () {
  'use strict';

  /* =========================================================================
   * LEAGUES
   * ========================================================================= */
  var LEAGUES = {
    'English Premier League':            '英格兰超级联赛',
    '英格兰超级联赛 (English Premier League)': '英格兰超级联赛',
    'La Liga':                           '西班牙甲级联赛',
    '西班牙甲级联赛 (La Liga)':           '西班牙甲级联赛',
    'Serie A':                           '意大利甲级联赛',
    '意大利甲级联赛 (Serie A)':           '意大利甲级联赛',
    'Bundesliga':                        '德国甲级联赛',
    '德国甲级联赛 (Bundesliga)':          '德国甲级联赛',
    'Ligue 1':                           '法国甲级联赛',
    '法国甲级联赛 (Ligue 1)':             '法国甲级联赛',
    'Eredivisie':                        '荷兰甲级联赛',
    '荷兰甲级联赛 (Eredivisie)':          '荷兰甲级联赛'
  };

  /* =========================================================================
   * CLUBS — key: English name as stored in DB
   * ========================================================================= */
  var CLUBS = {
    /* EPL */
    'Manchester City':             '曼彻斯特城',
    'Arsenal':                     '阿森纳',
    'Liverpool':                   '利物浦',
    'Manchester United':           '曼彻斯特联',
    'Chelsea':                     '切尔西',
    'Tottenham Hotspur':           '热刺',
    'Newcastle United':            '纽卡斯尔联',
    'Aston Villa':                 '阿斯顿维拉',
    'Brighton & Hove Albion':      '布莱顿',
    'West Ham United':             '西汉姆联',
    'Crystal Palace':              '水晶宫',
    'Fulham':                      '富勒姆',
    'Brentford':                   '布伦特福德',
    'Wolverhampton Wanderers':     '狼队',
    'Everton':                     '埃弗顿',
    'Nottingham Forest':           '诺丁汉森林',
    'AFC Bournemouth':             '伯恩茅斯',
    'Leicester City':              '莱斯特城',
    'Ipswich Town':                '伊普斯维奇',
    'Southampton':                 '南安普顿',
    /* La Liga */
    'Real Madrid':                 '皇家马德里',
    'Barcelona':                   '巴塞罗那',
    'Atlético Madrid':             '马德里竞技',
    'Athletic Club':               '毕尔巴鄂竞技',
    'Real Sociedad':               '皇家社会',
    'Real Betis':                  '皇家贝蒂斯',
    'Villarreal':                  '比利亚雷亚尔',
    'Valencia':                    '瓦伦西亚',
    'Sevilla':                     '塞维利亚',
    'Girona':                      '赫罗纳',
    'Osasuna':                     '奥萨苏纳',
    'Celta Vigo':                  '塞尔塔',
    'Rayo Vallecano':              '拉约瓦列卡诺',
    'Getafe':                      '赫塔费',
    'Mallorca':                    '马略卡',
    'Las Palmas':                  '拉斯帕尔马斯',
    'Deportivo Alavés':            '阿拉维斯',
    'Espanyol':                    '西班牙人',
    'Leganés':                     '莱加内斯',
    'Real Valladolid':             '巴拉多利德',
    /* Serie A */
    'Inter':                       '国际米兰',
    'AC Milan':                    'AC米兰',
    'Juventus':                    '尤文图斯',
    'Napoli':                      '那不勒斯',
    'AS Roma':                     '罗马',
    'Lazio':                       '拉齐奥',
    'Atalanta':                    '亚特兰大',
    'Fiorentina':                  '佛罗伦萨',
    'Bologna':                     '博洛尼亚',
    'Torino':                      '都灵',
    'Udinese':                     '乌迪内斯',
    'Genoa':                       '热那亚',
    'Como':                        '科莫',
    'Parma':                       '帕尔马',
    'Cagliari':                    '卡利亚里',
    'Hellas Verona':               '维罗纳',
    'Empoli':                      '恩波利',
    'Lecce':                       '莱切',
    'Venezia':                     '威尼斯',
    'Monza':                       '蒙扎',
    /* Bundesliga */
    'Bayern München':              '拜仁慕尼黑',
    'Bayer 04 Leverkusen':         '勒沃库森',
    'Borussia Dortmund':           '多特蒙德',
    'RB Leipzig':                  '莱比锡红牛',
    'VfB Stuttgart':               '斯图加特',
    'Eintracht Frankfurt':         '法兰克福',
    'TSG Hoffenheim':              '霍芬海姆',
    'SC Freiburg':                 '弗赖堡',
    'Borussia Mönchengladbach':    '门兴格拉德巴赫',
    'VfL Wolfsburg':               '沃尔夫斯堡',
    '1. FC Union Berlin':          '柏林联合',
    '1. FSV Mainz 05':             '美因茨',
    'FC Augsburg':                 '奥格斯堡',
    'Werder Bremen':               '不来梅',
    '1. FC Heidenheim':            '海登海姆',
    'VfL Bochum':                  '波鸿',
    'FC St. Pauli':                '圣保利',
    'Holstein Kiel':               '基尔',
    /* Ligue 1 */
    'Paris Saint-Germain':         '巴黎圣日耳曼',
    'AS Monaco':                   '摩纳哥',
    'Olympique de Marseille':      '马赛',
    'Olympique Lyonnais':          '里昂',
    'LOSC Lille':                  '里尔',
    'OGC Nice':                    '尼斯',
    'RC Lens':                     '朗斯',
    'Stade Rennais':               '雷恩',
    'RC Strasbourg Alsace':        '斯特拉斯堡',
    'Stade Brestois 29':           '布雷斯特',
    'Toulouse FC':                 '图卢兹',
    'Montpellier HSC':             '蒙彼利埃',
    'FC Nantes':                   '南特',
    'Stade de Reims':              '兰斯',
    'Le Havre AC':                 '勒阿弗尔',
    'Angers SCO':                  '昂热',
    'AJ Auxerre':                  '欧塞尔',
    'AS Saint-Etienne':            '圣埃蒂安',
    /* Eredivisie */
    'AFC Ajax':                    '阿贾克斯',
    'PSV Eindhoven':               '埃因霍温',
    'Feyenoord':                   '费耶诺德',
    'AZ Alkmaar':                  '阿尔克马尔',
    'FC Twente':                   '特温特',
    'FC Utrecht':                  '乌得勒支',
    'FC Groningen':                '格罗宁根',
    'Sparta Rotterdam':            '斯巴达鹿特丹',
    'Go Ahead Eagles':             '鹰队',
    'NEC Nijmegen':                '奈梅亨',
    'Heracles Almelo':             '阿尔梅洛',
    'PEC Zwolle':                  '兹沃勒',
    'Fortuna Sittard':             '锡塔德',
    'Almere City FC':              '阿尔梅勒城',
    'RKC Waalwijk':                '瓦尔韦克',
    'NAC Breda':                   '布雷达',
    'Willem II':                   '威廉二世',
    'Excelsior':                   '埃克塞尔西奥'
  };

  /* =========================================================================
   * PLAYERS — top/famous players with standard Chinese transliterations
   * ========================================================================= */
  var PLAYERS = {
    /* EPL */
    'Erling Haaland':              '哈兰德',
    'Kevin De Bruyne':             '德布劳内',
    'Phil Foden':                  '福登',
    'Rodri':                       '罗德里',
    'Bernardo Silva':              '贝尔纳多·席尔瓦',
    'Bukayo Saka':                 '萨卡',
    'Martin Odegaard':             '厄德高',
    'Declan Rice':                 '赖斯',
    'Gabriel Magalhaes':           '加布里埃尔',
    'William Saliba':              '萨利巴',
    'Ben White':                   '怀特',
    'Ruben Dias':                  '迪亚斯',
    'Ederson':                     '埃德森',
    'Mohamed Salah':               '萨拉赫',
    'Virgil van Dijk':             '范戴克',
    'Trent Alexander-Arnold':      '阿诺德',
    'Cody Gakpo':                  '加克波',
    'Darwin Nunez':                '努涅斯',
    'Alisson':                     '阿利松',
    'Marcus Rashford':             '拉什福德',
    'Bruno Fernandes':             '费尔南德斯',
    'Harry Maguire':               '马奎尔',
    'Casemiro':                    '卡塞米罗',
    'Cole Palmer':                 '帕尔默',
    'Nicolas Jackson':             '杰克逊',
    'Reece James':                 '詹姆斯',
    'Enzo Fernandez':              '恩佐·费尔南德斯',
    'Son Heung-min':               '孙兴慜',
    'James Maddison':              '麦迪逊',
    'Dejan Kulusevski':            '库鲁谢夫斯基',
    /* Real Madrid / La Liga */
    'Vinicius Jr':                 '维尼修斯',
    'Jude Bellingham':             '贝林厄姆',
    'Rodrygo':                     '罗德里戈',
    'Federico Valverde':           '巴尔韦德',
    'Luka Modric':                 '莫德里奇',
    'Toni Kroos':                  '克罗斯',
    'Eduardo Camavinga':           '卡马文加',
    'Aurélien Tchouaméni':         '乔阿梅尼',
    'David Alaba':                 '阿拉巴',
    'Dani Carvajal':               '卡瓦哈尔',
    'Thibaut Courtois':            '库尔图瓦',
    'Andriy Lunin':                '卢宁',
    'Robert Lewandowski':          '莱万多夫斯基',
    'Pedri':                       '佩德里',
    'Gavi':                        '加维',
    'Lamine Yamal':                '亚马尔',
    'Raphinha':                    '拉菲尼亚',
    'Ilkay Gundogan':              '居达甘',
    'Antoine Griezmann':           '格列兹曼',
    'Jan Oblak':                   '奥布拉克',
    'Alvaro Morata':               '莫拉塔',
    'Paulo Dybala':                '迪巴拉',
    /* Serie A */
    'Lautaro Martinez':            '劳塔罗',
    'Nicolo Barella':              '巴雷拉',
    'Hakan Calhanoglu':            '恰尔汗奥卢',
    'Marcus Thuram':               '图拉姆',
    'Mike Maignan':                '迈尼昂',
    'Theo Hernandez':              '埃尔南德斯',
    'Rafael Leao':                 '莱昂',
    'Federico Chiesa':             '基耶萨',
    'Dusan Vlahovic':              '弗拉霍维奇',
    'Adrien Rabiot':               '拉比奥',
    'Victor Osimhen':              '奥斯梅恩',
    'Khvicha Kvaratskhelia':       '克瓦拉茨赫利亚',
    'Gianluigi Donnarumma':        '多纳鲁马',
    'Lorenzo Pellegrini':          '佩莱格里尼',
    /* Bundesliga */
    'Harry Kane':                  '凯恩',
    'Jamal Musiala':               '穆西亚拉',
    'Leroy Sane':                  '萨内',
    'Serge Gnabry':                '格纳布里',
    'Thomas Muller':               '穆勒',
    'Manuel Neuer':                '诺伊尔',
    'Florian Wirtz':               '维尔茨',
    'Granit Xhaka':                '扎卡',
    'Victor Boniface':             '博尼法斯',
    /* Ligue 1 */
    'Kylian Mbappe':               '姆巴佩',
    'Marquinhos':                  '马基尼奥斯',
    'Achraf Hakimi':               '阿什拉夫',
    'Ousmane Dembele':             '登贝莱',
    'Nuno Mendes':                 '努诺·门德斯',
    'Vitinha':                     '维蒂尼亚',
    /* Eredivisie */
    'Cody Gakpo':                  '加克波',
    'Jurrien Timber':              '廷伯'
  };

  /* =========================================================================
   * NATIONALITIES (FIFA codes → Chinese)
   * ========================================================================= */
  var NATS = {
    ENG:'英格兰', SCO:'苏格兰', WAL:'威尔士', NIR:'北爱尔兰',
    FRA:'法国', GER:'德国', ESP:'西班牙', ITA:'意大利',
    POR:'葡萄牙', NED:'荷兰', BEL:'比利时', AUT:'奥地利',
    SUI:'瑞士', POL:'波兰', UKR:'乌克兰', CRO:'克罗地亚',
    SRB:'塞尔维亚', CZE:'捷克', DEN:'丹麦', SWE:'瑞典',
    NOR:'挪威', FIN:'芬兰', RUS:'俄罗斯', TUR:'土耳其',
    GRE:'希腊', ROM:'罗马尼亚', HUN:'匈牙利', SVK:'斯洛伐克',
    SVN:'斯洛文尼亚', ALB:'阿尔巴尼亚', MNE:'黑山',
    BRA:'巴西', ARG:'阿根廷', URU:'乌拉圭', COL:'哥伦比亚',
    CHI:'智利', PER:'秘鲁', ECU:'厄瓜多尔', PAR:'巴拉圭',
    VEN:'委内瑞拉', BOL:'玻利维亚', MEX:'墨西哥', USA:'美国',
    CAN:'加拿大', COS:'哥斯达黎加',
    EGY:'埃及', MAR:'摩洛哥', ALG:'阿尔及利亚', TUN:'突尼斯',
    SEN:'塞内加尔', NGR:'尼日利亚', NGA:'尼日利亚', GHA:'加纳',
    CMR:'喀麦隆', CIV:'科特迪瓦', IVC:'科特迪瓦', GUI:'几内亚',
    MLI:'马里', BFA:'布基纳法索', GAB:'加蓬', COD:'刚果',
    JPN:'日本', KOR:'韩国', CHN:'中国', AUS:'澳大利亚',
    NZL:'新西兰', IRN:'伊朗', IRQ:'伊拉克', SAU:'沙特阿拉伯'
  };

  /* =========================================================================
   * POSITIONS
   * ========================================================================= */
  var POSITIONS = {
    GK:'门将', CB:'中后卫', FB:'边后卫', LB:'左后卫', RB:'右后卫',
    DM:'防守中场', CM:'中场', AM:'攻击中场', LM:'左中场', RM:'右中场',
    WG:'边锋', LW:'左边锋', RW:'右边锋', SS:'影子前锋', ST:'中锋', CF:'中锋'
  };

  /* =========================================================================
   * CITIES
   * ========================================================================= */
  var CITIES = {
    'London':'伦敦', 'Manchester':'曼彻斯特', 'Liverpool':'利物浦',
    'Birmingham':'伯明翰', 'Newcastle':'纽卡斯尔', 'Leeds':'利兹',
    'Brighton':'布莱顿', 'Wolverhampton':'伍尔弗汉普顿',
    'Nottingham':'诺丁汉', 'Leicester':'莱斯特', 'Ipswich':'伊普斯维奇',
    'Southampton':'南安普顿', 'Bournemouth':'伯恩茅斯',
    'Madrid':'马德里', 'Barcelona':'巴塞罗那', 'Seville':'塞维利亚',
    'Sevilla':'塞维利亚', 'Valencia':'瓦伦西亚', 'Bilbao':'毕尔巴鄂',
    'San Sebastián':'圣塞巴斯蒂安', 'Pamplona':'潘普洛纳', 'Vigo':'维戈',
    'Palma':'帕尔马', 'Las Palmas':'拉斯帕尔马斯',
    'Milan':'米兰', 'Turin':'都灵', 'Rome':'罗马', 'Naples':'那不勒斯',
    'Bergamo':'贝加莫', 'Florence':'佛罗伦萨', 'Bologna':'博洛尼亚',
    'Genoa':'热那亚', 'Verona':'维罗纳', 'Venice':'威尼斯',
    'München':'慕尼黑', 'Dortmund':'多特蒙德', 'Leverkusen':'勒沃库森',
    'Leipzig':'莱比锡', 'Stuttgart':'斯图加特', 'Frankfurt':'法兰克福',
    'Wolfsburg':'沃尔夫斯堡', 'Berlin':'柏林', 'Bremen':'不来梅',
    'Mainz':'美因茨', 'Augsburg':'奥格斯堡', 'Freiburg':'弗赖堡',
    'Bochum':'波鸿', 'Hamburg':'汉堡', 'Kiel':'基尔',
    'Mönchengladbach':'门兴格拉德巴赫', 'Sinsheim':'辛斯海姆',
    'Heidenheim':'海登海姆',
    'Paris':'巴黎', 'Monaco':'摩纳哥', 'Marseille':'马赛', 'Lyon':'里昂',
    'Lille':'里尔', 'Nice':'尼斯', 'Lens':'朗斯', 'Rennes':'雷恩',
    'Strasbourg':'斯特拉斯堡', 'Brest':'布雷斯特', 'Toulouse':'图卢兹',
    'Montpellier':'蒙彼利埃', 'Nantes':'南特', 'Reims':'兰斯',
    'Le Havre':'勒阿弗尔', 'Angers':'昂热', 'Auxerre':'欧塞尔',
    'Saint-Etienne':'圣埃蒂安',
    'Amsterdam':'阿姆斯特丹', 'Eindhoven':'埃因霍温', 'Rotterdam':'鹿特丹',
    'Alkmaar':'阿尔克马尔', 'Enschede':'恩斯赫德', 'Utrecht':'乌得勒支',
    'Groningen':'格罗宁根', 'Deventer':'德芬特尔', 'Nijmegen':'奈梅亨',
    'Almelo':'阿尔梅洛', 'Zwolle':'兹沃勒', 'Sittard':'锡塔德',
    'Almere':'阿尔梅勒', 'Waalwijk':'瓦尔韦克', 'Breda':'布雷达',
    'Tilburg':'蒂尔堡'
  };

  /* =========================================================================
   * NEWS TEMPLATES — bilingual news strings
   * Each key maps to { en: '...', zh: '...' }; use {team}, {player}, {pos},
   * {league} as placeholders (substituted at render time).
   * ========================================================================= */
  var NEWS_ZH = {
    /* Match results */
    'WIN':               '{team}主场获胜，士气大振！',
    'DRAW':              '{team}平局收场，积分被分走。',
    'LOSS':              '{team}落败，主帅承压。',
    /* Board */
    'BOARD_PLEASED':     '董事会对{team}本赛季表现感到满意。',
    'BOARD_UNHAPPY':     '董事会对{team}排名感到失望，信心指数下滑。',
    'BOARD_SACK':        '{team}主帅遭到解雇。',
    'BOARD_BACKING':     '董事会宣布力挺{team}主帅，信心指数回升。',
    /* Transfers */
    'PLAYER_SOLD':       '{player}以转会交易离开{team}。',
    'PLAYER_SIGNED':     '{team}完成对{player}的签约。',
    'CONTRACT_RENEWED':  '{player}与{team}续签合同。',
    'FREE_AGENT_SIGNED': '{team}免签{player}。',
    'PLAYER_RELEASED':   '{player}与{team}解约。',
    /* Training */
    'TRAINING_HARD':     '{team}本周加强训练，体能有所下降。',
    'TRAINING_LIGHT':    '{team}轻量训练，球员保存体力。',
    /* Youth */
    'YOUTH_INTAKE':      '{team}青训营迎来新一批球员。',
    'YOUTH_PROMOTED':    '{player}从{team}青训营晋升一线队。',
    /* Scout */
    'SCOUT_REPORT':      '{team}球探递交{league}球员侦查报告。',
    /* Random events */
    'TEAM_BONDING':      '{team}举办团建活动，士气提升。',
    'DRESSING_ROOM_UNREST': '{team}更衣室传出不和消息，士气下滑。',
    'CAPTAIN_INSPIRES':  '{team}队长发表激励演讲，士气提升。',
    'TRAINING_KNOCK':    '{player}训练中受轻伤，本周状态下滑。',
    'NIGGLING_INJURY':   '{player}小伤困扰，状态有所下降。',
    'INJURY_SCARE':      '{player}受伤险些退场，经检查无大碍。',
    'HOT_STREAK':        '{player}状态火热，近期表现出色。',
    'COLD_SPELL':        '{player}状态低迷，需要重新找回节奏。',
    'KEEPER_IN_FORM':    '{player}连续扑救，表现神勇。',
    'RIVAL_INTEREST':    '外界传闻多支豪门有意引进{player}。',
    'PLAYER_WANTS_MOVE': '{player}寻求转会，要求离队。',
    'SHIRT_SPONSOR':     '{team}宣布新球衣赞助商合作，财务收入增加。',
    'MATCHDAY_REVENUE':  '{team}本轮主场票房收入良好。',
    'FA_FINE':           '{team}因违规行为被足协罚款。',
    'YOUTH_BREAKTHROUGH':'{player}青训球员表现亮眼，引发关注。',
    'LOCAL_TALENT':      '{team}发掘本地天才新星。',
    'TRANSFER_BUDGET':   '{team}获得追加转会预算，可操作空间扩大。',
    'POSITIVE_PRESS':    '媒体对{team}本赛季表现给予正面报道。',
    'TABLOID_STORY':     '小报炒作{player}与俱乐部产生矛盾的传闻，士气受影响。',
    'MANAGER_OF_MONTH':  '{team}主帅荣获月最佳教练奖。',
    'WAGE_CONCERN':      '{team}薪资支出超标，财务需要注意。',
    'CONTRACT_EXPIRY':   '{player}合同即将到期，续约谈判开始。',
    'PRESS_CONF_TITLE':  '主帅出席赛前发布会，讲述联赛夺冠目标。',
    'PRESS_CONF_FORM':   '主帅在发布会上就球队近期低迷表现作出解释。',
    'SEASON_START':      '新赛季正式开始，{team}目标冲击前列。',
    'SEASON_END':        '赛季落幕，{team}完成第{pos}名收官。',
    'MANAGER_OF_MONTH_WIN': '{team}主帅赢得本月最佳教练！',
    'BOARDROOM_TENSION': '{team}高层出现内部分歧，管理层震荡。'
  };

  /* =========================================================================
   * Helpers
   * ========================================================================= */
  function isZh() {
    try { return FM.i18n && FM.i18n.lang === 'zh'; } catch(e) { return false; }
  }

  /** Return just the Chinese name (or '' if unknown) */
  function clubZh(en) { return CLUBS[en] || ''; }
  function leagueZh(en) { return LEAGUES[en] || ''; }
  function playerZh(en) { return PLAYERS[en] || ''; }
  function natZh(code) { return NATS[code] || code; }
  function posZh(code) { return POSITIONS[code] || code; }
  function cityZh(en) { return CITIES[en] || en; }

  /** Bilingual display string — when zh active and zh name known:
   *  mode 'both': "中文 (EN)"
   *  mode 'zh':   "中文"       (tables, narrow)
   *  mode 'en':   "EN"         (always)
   */
  function display(en, zh, mode) {
    if (!isZh() || !zh) return en || '';
    mode = mode || 'both';
    if (mode === 'zh') return zh;
    return zh + ' (' + en + ')';
  }

  function club(en, mode) { return display(en, clubZh(en), mode); }
  function league(en, mode) { return display(en, leagueZh(en), mode); }
  function player(en, mode) { return display(en, playerZh(en), mode); }
  function nat(code) { return isZh() ? natZh(code) : code; }
  function pos(code) { return isZh() ? posZh(code) : code; }
  function city(en) { return isZh() ? cityZh(en) : en; }

  /** Translate a news string key with substitutions.
   *  newsStr(key, vars) → zh string when lang=zh, else null (caller uses EN).
   *  vars: { team, player, pos, league }
   */
  function newsStr(key, vars) {
    if (!isZh()) return null;
    var tpl = NEWS_ZH[key];
    if (!tpl) return null;
    return tpl.replace(/\{(\w+)\}/g, function(m, k) {
      return (vars && vars[k] != null) ? String(vars[k]) : m;
    });
  }

  return {
    isZh: isZh,
    club: club, clubZh: clubZh,
    league: league, leagueZh: leagueZh,
    player: player, playerZh: playerZh,
    nat: nat, natZh: natZh,
    pos: pos, posZh: posZh,
    city: city, cityZh: cityZh,
    display: display,
    newsStr: newsStr,
    /* expose raw dicts for external extension */
    _CLUBS: CLUBS, _PLAYERS: PLAYERS, _LEAGUES: LEAGUES,
    _NATS: NATS, _POSITIONS: POSITIONS, _CITIES: CITIES,
    _NEWS_ZH: NEWS_ZH
  };
})();
