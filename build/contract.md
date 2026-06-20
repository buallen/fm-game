# FM — Retro SEGA 16-bit Football Manager · ARCHITECTURE CONTRACT

> Single-file HTML game. Final artifact: `index.html` — double-click to play. Zero deps, zero network, zero build. Save via `localStorage`.
>
> **This document is the law.** Every field name, function signature, and constant below is load-bearing and must be referenced **verbatim**. `contract.js` is the executable source of truth; this file is its human-readable companion. Where they could disagree, `contract.js` wins.

---

## 0. Global rules every engineer MUST obey

1. **Namespace**: everything hangs off `window.FM`. Your module replaces exactly one mount object (e.g. `FM.match`) with an IIFE return value.
2. **Mount pattern**:
   ```js
   FM.match = (function () {
     'use strict';
     // private helpers here
     function simulate(home, away, hT, aT) { /* ... */ }
     function quickSim(/* ... */) { /* ... */ }
     return { simulate: simulate, quickSim: quickSim }; // EXACT public keys from contract.js
   })();
   ```
3. **IRON RULE — no cross-module calls at load time.** Inside the IIFE body that runs immediately, you may NOT call another `FM.*` module function (it may not be loaded yet). You may *reference* `FM.ATTRS`, `FM.COLORS`, `FM.TUNING`, `FM.factory.*`, etc. (these exist from `contract.js`). Cross-module calls (`FM.ratings.computeCA(...)`, `FM.match.simulate(...)`) are legal only **inside functions that run later**.
4. **Load order is fixed**: `contract → data → ratings → tactics → match → pitch → season → transfer → training → events → save → ui`.
5. **State**: read/write `FM.state` (the live singleton). Never reassign `FM.state`; to swap whole-state use `FM.setState(next)`. Use `FM.factory.*` to build objects so every field exists.
6. **Randomness**: use `FM.makeRng(seed)` for anything that must be reproducible (match sim, world gen). `Math.random` is allowed only for cosmetic, non-saved jitter.
7. **No external network, no external fonts/images.** Canvas + CSS only.
8. **Currency**: integer "credits", no decimals shown. Format with `ui` helpers.

---

## 1. Shared constants (defined in `contract.js`)

### 1.1 `FM.ATTRS` — 19 attributes (1–99), canonical order
```
goalkeeping, tackling, marking, heading, passing, crossing, finishing,
dribbling, firstTouch, technique, pace, stamina, strength, agility,
vision, positioning, composure, decisions, determination
```
`FM.ATTR_DEFAULT = 50`, `FM.ATTR_MIN = 1`, `FM.ATTR_MAX = 99`.
(Note: team-level "aggression" lives on `Team.tacticAggression`, NOT in `ATTRS`.)

### 1.2 Positions
- `FM.POS_GROUPS = ['GK','DF','MF','FW']`
- `FM.POS_DETAIL = ['GK','CB','FB','DM','CM','AM','WG','ST']`
- `FM.POS_DETAIL_GROUP` maps each detail → group (`GK→GK, CB/FB→DF, DM/CM/AM/WG→MF, ST→FW`).
- `FM.POS_LABEL` maps detail → display name.

### 1.3 `FM.POS_WEIGHTS[posDetail] = { attr: weight }`
Relative importance per position; need not sum to 1. `computeCA` normalizes by the sum of that position's weights. Unlisted attrs = weight 0. (Full table in `contract.js`.) Quick reference of the headline attr per role:
| pos | dominant attrs |
|-----|----------------|
| GK  | goalkeeping(10), positioning(6) |
| CB  | marking(9), tackling(8), heading(8), strength(7) |
| FB  | pace(7), stamina(7), crossing(6), tackling(6) |
| DM  | tackling(8), positioning(7), passing(6) |
| CM  | passing(8), vision(7), technique(6) |
| AM  | vision(8), passing(7), technique/dribbling/firstTouch(7) |
| WG  | pace(9), dribbling(8), crossing(7) |
| ST  | finishing(10), composure(7), heading(6) |

### 1.4 Formations — `FM.FORMATIONS[key]`
Keys: `FM.FORMATION_KEYS = ['442','433','352','451','532']`.
Each: `{ name, slots: [11 × {pos, x, y}] }`, **slot[0] is always GK**.
Coordinates are in the **home-attacking-up frame**: `x` 0=left→1=right, `y` 0=own goal→1=opponent goal. `pitch.js` mirrors the away team via `x→1−x, y→1−y`.

### 1.5 Tactics enums & modifiers
- `FM.MENTALITY = ['defensive','cautious','balanced','attacking','allout']`
- `FM.TEMPO = ['slow','normal','fast']`
- `FM.PRESSING = ['low','medium','high']`
- `FM.AGGRESSION_MIN=1`, `FM.AGGRESSION_MAX=5` (integer scale on `Team.tacticAggression`)
- Numeric modifier tables: `FM.MENTALITY_ATTACK_MOD`, `FM.MENTALITY_DEFENCE_MOD`, `FM.TEMPO_MOD`, `FM.PRESSING_MOD` — consumed by `ratings.teamStrength` and `match.simulate`.

### 1.6 `FM.COLORS` — Retro SEGA palette (hex; mirrored as CSS vars)
| key | hex | use |
|-----|-----|-----|
| `bg0` | `#0a0e14` | deepest background |
| `bg1` | `#101820` | panel bg |
| `bg2` | `#16202c` | raised panel |
| `ink` | `#d8f8e0` | primary text (phosphor) |
| `inkDim` | `#7fae8c` | dim text |
| `grid` | `#1d2b24` | grid / scanline tint |
| `pitchDark` | `#0d3b1e` | dark grass stripe |
| `pitchLight` | `#11521f` | light grass stripe |
| `pitchLine` | `#bdf5c8` | pitch markings |
| `ball` | `#f7f7d0` | the ball |
| `accent` | `#39ff14` | neon green (active/nav) |
| `accent2` | `#00e5ff` | cyan (info/links) |
| `warn` | `#ffd60a` | amber (money/warning) |
| `danger` | `#ff3864` | hot red/pink (injury/error) |
| `gold` | `#ffcf40` | trophies/champion |
| `purple` | `#b14aed` | rare/special |
| `boardBg` | `#1a0f00` | scoreboard bg (amber CRT) |
| `boardLit` | `#ff7b00` | lit segment |
| `boardDim` | `#3a2200` | unlit segment |
| `kitHome` | `#39ff14` | default home kit |
| `kitAway` | `#ff3864` | default away kit |

### 1.7 League rules
- `FM.POINTS = { win:3, draw:1, loss:0 }`
- `FM.TABLE_TIEBREAK = ['points','gd','gf','won','name']` (apply in order)
- `FM.LEAGUE_SIZE = 12`, `FM.ROUNDS_PER_SEASON = 22` (double round-robin)
- `FM.SQUAD_SIZE = 22`, `FM.STARTING_XI = 11`
- `FM.PROMOTION_SLOTS = 2`, `FM.RELEGATION_SLOTS = 2`

### 1.8 `FM.TUNING` — central numeric knobs
Read every magic number from here (full list in `contract.js`). Highlights:
`BASE_SHOTS_PER_TEAM=11`, `BASE_CONVERSION=0.11`, `GK_SAVE_SCALE=0.55`, `HOME_ADVANTAGE=0.06`, `ON_TARGET_RATE=0.42`, `INJURY_MATCH_PROB=0.04`; `PEAK_AGE_LOW=24`, `PEAK_AGE_HIGH=29`, `YOUTH_GROWTH_MAX=4`, `DECLINE_MAX=3`; `VALUE_CA_EXP=3.2`, `VALUE_BASE=250000`, `WAGE_FROM_VALUE=0.0009`; `FITNESS_DROP_PER_MATCH=18`, `FITNESS_RECOVER_PER_WEEK=22`, `MORALE_WIN=8/DRAW=0/LOSS=-8`.

### 1.9 Enums
- `FM.NEWS_TYPES = ['result','transfer_in','transfer_out','injury','milestone','board','rumour','award','season_start','season_end','random']`
- `FM.MATCH_EVENT_TYPES = ['kickoff','buildup','shot','goal','save','miss','corner','foul','injury','halftime','fulltime']`

### 1.10 Utilities (from `contract.js`)
`FM.makeRng(seed)→fn`, `FM.hashStr(str)→uint32`, `FM.clamp(v,lo,hi)`, `FM.nextId(prefix)`, `FM.setState(next)`, `FM.bus` (`on/off/emit`), `FM.EVENTS` (bus event names), `FM.boot()`.

---

## 2. Data model (field tables)

### 2.1 Player
| field | type | notes |
|-------|------|-------|
| `id` | string | unique, `p_*` |
| `name` | string | |
| `age` | number | |
| `posGroup` | `GK\|DF\|MF\|FW` | derived from posDetail |
| `posDetail` | `GK\|CB\|FB\|DM\|CM\|AM\|WG\|ST` | |
| `attrs` | object | keyed by `FM.ATTRS`, each 1..99 |
| `ca` | number 1..99 | current ability (= `ratings.computeCA`) |
| `pa` | number 1..99 | potential, `pa ≥ ca` |
| `form` | number −3..+3 | |
| `fitness` | number 0..100 | |
| `morale` | number 0..100 | |
| `injuryDays` | number | 0 = healthy |
| `contract` | `{wage:number, years:number}` | wage is weekly |
| `value` | number | transfer value |
| `seasonStats` | object | see below |
| `history` | array | per-season archived snapshots |
| `teamId` | string\|null | null = free agent |

`seasonStats`: `{ apps, goals, assists, cleanSheets, avgRating(0..10), _ratingSum }` — `avgRating = _ratingSum / apps`.

### 2.2 Team
| field | type | notes |
|-------|------|-------|
| `id` | string | `t_*` |
| `name` | string | |
| `short` | string | 3-letter UPPERCASE |
| `color1` | hex | primary kit |
| `color2` | hex | secondary kit |
| `playerIds` | string[] | squad |
| `formation` | string | one of `FM.FORMATION_KEYS` |
| `tacticAggression` | number 1..5 | |
| `tactics` | object | see Tactics |
| `finances` | `{balance, wageBudget, transferBudget}` | |
| `reputation` | number 1..99 | |
| `stadiumCap` | number | |
| `isAI` | boolean | |
| `leagueId` | string | current league |

### 2.3 Tactics (`FM.factory.makeTactics`)
`{ formation, mentality(FM.MENTALITY), tempo(FM.TEMPO), pressing(FM.PRESSING), aggression(1..5), lineup:string[11] }` — `lineup[0]` = GK; if `lineup` is empty, `match.simulate` calls `tactics.autoPickXI`.

### 2.4 League
`{ id, name, tier(1=top), teamIds:string[], fixtures:Fixture[], table:TableRow[], season:number }`

`Fixture`: `{ round, homeId, awayId, played:boolean, result:MatchResult|null }`
`TableRow`: `{ teamId, played, won, drawn, lost, gf, ga, gd, points }`

### 2.5 GameState = `FM.state`
`{ managerName, myTeamId, season(1-based), round(0=preseason..22), date(day index), leagues:League[], players:{id→Player}, teams:{id→Team}, freeAgents:string[], news:NewsItem[], history:[], transferWindowOpen:boolean, settings:{seed,sound,fastMatch,difficulty}, _seq }`

`NewsItem`: `{ id, season, round, type(FM.NEWS_TYPES), title, body, read:boolean, meta:object|null }`

---

## 3. Match engine — two layers (precise)

### 3.1 Logic layer — `FM.match`
```
FM.match.simulate(homeTeam, awayTeam, homeTactics, awayTactics)
  → { result: MatchResult, events: MatchEvent[] }
FM.match.quickSim(homeTeam, awayTeam, homeTactics, awayTactics)
  → MatchResult           // no events, for AI-vs-AI bulk
```

**MatchResult**
| field | type |
|-------|------|
| `homeId` | string |
| `awayId` | string |
| `homeGoals` | number |
| `awayGoals` | number |
| `stats` | `{home:Side, away:Side}` |
| `scorers` | `Scorer[]` |
| `playerRatings` | `{playerId → 0..10}` |
| `mom` | playerId\|null (man of the match) |

`Side` (stats per team): `{ shots, onTarget, possession(0..100), corners, fouls }`. **`home.possession + away.possession === 100`.**
`Scorer`: `{ playerId, team('home'|'away'), minute, assistId:string|null }`.

Use `FM.factory.makeMatchResult(homeId, awayId)` / `makeMatchStatsSide()` to start.

**MatchEvent** (elements of `events`, drives the dot-matrix animation)
| field | type | notes |
|-------|------|-------|
| `minute` | 0..90(+) | events MUST be emitted in ascending minute order |
| `type` | one of `FM.MATCH_EVENT_TYPES` | |
| `team` | `home\|away` | |
| `playerId` | string\|null | actor |
| `x` | 0..1 | pitch coord, home-attacking-up frame |
| `y` | 0..1 | pitch coord |
| `detail` | string | short caption for scoreboard ticker |

Use `FM.factory.makeMatchEvent(over)`. Required event ordering: first event `kickoff` at minute 0; a `halftime` at minute 45; `fulltime` last. Every `goal` event must correspond to a `Scorer` entry. `match.simulate` must keep `MatchResult.homeGoals/awayGoals` consistent with the count of `goal` events per side.

### 3.2 Presentation layer — `FM.pitch`
```
FM.pitch.init(canvas)
FM.pitch.play({result, events}, home, away, {speed, fast, onEnd})
FM.pitch.renderResult(result)
FM.pitch.stop()
```
`play` consumes the `events` array: in ascending `minute` order, interpolate the ball + a token per player across the canvas, flash on `goal`, shake/flash on `injury`, and update the scoreboard. Reads `FM.COLORS` for all drawing. Honors `opts.fast` (and `FM.state.settings.fastMatch`) by skipping animation and calling `onEnd(result)` immediately. `image-rendering: pixelated` is set in CSS; draw on an internal low-res buffer (e.g. 160×120 logical) scaled up for the dot-matrix look. On finish, call `opts.onEnd(result)`.

---

## 4. Numeric formulas (authoritative)

### 4.1 `ratings.computeCA(player) → 1..99`
```
w = FM.POS_WEIGHTS[player.posDetail]
sumW = Σ w[a]              (over attrs present in w)
ca   = round( Σ ( player.attrs[a] * w[a] ) / sumW )
return clamp(ca, 1, 99)
```

### 4.2 `ratings.effectiveCA(player) → number`
Starts from `ca`, then:
- form: `× (1 + player.form * FM.TUNING.FORM_RATING_SWING)`
- fitness: if `fitness < FITNESS_PENALTY_BELOW`, `× (1 − (threshold−fitness) * FITNESS_PENALTY_SCALE)`
- morale: small ± up to ±2% scaled by `(morale−50)/50`
Result clamped to `[1,99]` (may be float; round only for display).

### 4.3 `ratings.teamStrength(team, lineup, tactics) → {attack, defence, overall}`
```
base = mean(effectiveCA over the 11) using POS-aware role buckets:
  attackBase  = weighted mean of FW/AM/WG/CM effectiveCA (offensive emphasis)
  defenceBase = weighted mean of GK/CB/FB/DM/CM effectiveCA (defensive emphasis)
apply tactics:
  attack  = attackBase  * (1 + MENTALITY_ATTACK_MOD[mentality] + TEMPO_MOD[tempo])
  defence = defenceBase * (1 + MENTALITY_DEFENCE_MOD[mentality] + PRESSING_MOD[pressing])
  // tactics influence is bounded by FM.TUNING.TEAM_TACTIC_WEIGHT
overall = round((attack + defence) / 2)
```
Players out of natural position contribute `effectiveCA × tactics.roleFitness(p, slotPos)`.

### 4.4 Match outcome model (inside `match.simulate`)
Let `Ah = teamStrength(home).attack`, `Dh = defence`, similarly `Aa, Da` for away.
```
attRatioHome = (Ah + HOME_ADVANTAGE*99) / (Ah + Da)
xShotsHome   = BASE_SHOTS_PER_TEAM * (1 + (attRatioHome-0.5)*2*SHOT_STRENGTH_SCALE) * (1+TEMPO_MOD)
conv         = BASE_CONVERSION * finishingFactor * (1 - GK_SAVE_SCALE*(gkRating/99))
xGoalsHome   = onTargetShots * conv
goals        = poisson-ish(xGoals) with jitter in [MIN_GOALS_RANDOMNESS, MAX_GOALS_RANDOMNESS]
```
`onTarget = round(shots * ON_TARGET_RATE * finishingFactor)`; `corners ≈ (shots-onTarget)*CORNER_RATE` jittered; `fouls = FOUL_BASE * (0.6 + 0.2*aggression)` jittered; `possession` from strength ratio, normalized so both sides sum to 100. Player ratings: base 6.0, +/− from goals(+1.0), assists(+0.7), clean sheet for defenders/GK(+0.8), conceded penalties, MoM = highest rating.

### 4.5 Growth / aging — `training.developPlayer(p, {trained, apps})` (end of season)
```
if age < PEAK_AGE_LOW:
   gap = pa - ca
   growth = round( min(YOUTH_GROWTH_MAX, gap*0.4)
                   * (trained ? 1+TRAIN_GROWTH_SCALE : 1)
                   + (apps≥10 ? APPS_GROWTH_BONUS : 0) )
   distribute growth across the position's top-weighted attrs
elif PEAK_AGE_LOW ≤ age ≤ PEAK_AGE_HIGH:
   tiny ±1 jitter toward pa
else (age > PEAK_AGE_HIGH):
   decline = round( DECLINE_MAX * (age-PEAK_AGE_HIGH)/6 )   // worse with age
   reduce physical attrs (pace,stamina,agility,strength) first
recompute ca via ratings.computeCA; pa never increases (may drop slightly post-32)
```
Mid-season weekly training (`training.trainWeek`) nudges focus attrs by tiny amounts and recomputes `ca`.

### 4.6 Value & wage — `ratings.playerValue(p)`, `ratings.suggestedWage(p)`
```
value = VALUE_BASE * (ca/50)^VALUE_CA_EXP
        * (1 + (pa-ca)*VALUE_POTENTIAL_BONUS)
        * ageMultiplier(age)            // peaks ~1.0 at VALUE_AGE_PEAK, lower for very young/old
wage  = round( value * WAGE_FROM_VALUE )   // weekly
```
`ageMultiplier`: bell-ish curve centered at `VALUE_AGE_PEAK=25`, ≈0.6 at 18 and at 33, rising to 1.0 at peak. `transfer.askingPrice(p)` = `value × (1.1..1.4)` depending on contract years remaining and AI willingness.

---

## 5. Module public APIs (name · params · return)

### data.js (load #2)
| fn | params | returns |
|----|--------|---------|
| `newGame` | `{managerName, myTeamId?, seed?}` | GameState (also written to `FM.state`) |
| `generateLeague` | `{name, tier}` | League |
| `generateTeam` | `cfg` | Team (squad players also added to `FM.state.players`) |
| `generatePlayer` | `posDetail, {ageBias?, repBias?}` | Player |
| `randomName` | `rng` | string |
| `makeFixtures` | `teamIds, rng` | Fixture[] (double round-robin, 22 rounds) |

### ratings.js (load #3)
`computeCA(player)→1..99`, `effectiveCA(p)→num`, `teamStrength(team, lineup, tactics)→{attack,defence,overall}`, `playerValue(p)→num`, `suggestedWage(p)→num`, `squadRating(team)→1..99`.

### tactics.js (load #4)
`autoPickXI(team, formationKey)→string[11]`, `validateLineup(team, lineup)→{ok,reason?}`, `positionsFor(lineup, formationKey)→[{playerId,pos,x,y}]`, `roleFitness(p, slotPos)→0..1`.

### match.js (load #5)
`simulate(home, away, hT, aT)→{result, events}`, `quickSim(home, away, hT, aT)→MatchResult`. May call `FM.ratings.*` and `FM.tactics.autoPickXI` (runtime only).

### pitch.js (load #6)
`init(canvas)`, `play({result,events}, home, away, opts)`, `renderResult(result)`, `stop()`. Pure presentation; never mutates game state.

### season.js (load #7)
`myLeague()→League`, `fixturesForRound(lg, round)→Fixture[]`, `playRound(myResult?)→void`, `applyResult(lg, r)→void`, `recomputeTable(lg)→TableRow[]`, `advanceWeek()→void`, `endSeason()→summary`. `playRound` simulates all AI fixtures via `FM.match.quickSim`, applies results, updates stats, advances `FM.state.round`, emits `FM.EVENTS.ROUND_ADVANCED`.

### transfer.js (load #8)
`market(filter)→Player[]`, `askingPrice(p)→num`, `buy(buyerTeamId, playerId, offer)→{ok,reason?,fee?}`, `sell(sellerTeamId, playerId)→{ok,reason?,fee?}`, `runAITransfers()→NewsItem[]`, `setWindow(open)→void`. Moves players between `Team.playerIds`/`freeAgents`, adjusts `finances`, sets `player.teamId`, emits `TRANSFER_DONE`.

### training.js (load #9)
`setFocus(teamId, focus)→void`, `trainWeek(teamId)→void`, `developPlayer(p, {trained, apps})→void`, `FOCI=['balanced','attack','defence','fitness','technique','youth']`.

### events.js (load #10)
`weeklyRoll()→NewsItem[]`, `pushNews(over)→NewsItem`, `resultNews(r)→NewsItem`, `markRead(id?)→void`. `pushNews` appends to `FM.state.news` and emits `FM.EVENTS.NEWS_ADDED`.

### save.js (load #11)
`serialize()→string`, `deserialize(json)→GameState`, `save()→bool`, `load()→bool`, `hasSave()→bool`, `clear()→void`, `exportData()→string`, `importData(data)→bool`. Key: `FM.SAVE_KEY`. Must round-trip `FM.state` losslessly.

### ui.js (load #12)
`init()`, `show(name, params?)`, `refresh()`, `toast(msg, kind?)`, `renderScoreboard(data)`, `SCREENS=[...]`. Subscribes to `FM.bus` events. `init` decides title vs continue based on `FM.save.hasSave()`. `FM.boot()` (in contract.js) calls `FM.ui.init()` after all scripts load.

---

## 6. UI screens & CSS naming

### 6.1 Screens (`FM.ui.SCREENS`)
`title, newGame, hub, squad, player, tactics, fixtures, table, match, transfer, training, news, finances, history, settings`.

Each screen renders into `#screen`. Navigation via top nav (`#nav`). `ui.show(name)` swaps content and emits `FM.EVENTS.SCREEN_CHANGE`.

### 6.2 CSS class naming convention (BEM-ish, all kebab-case, prefix `fm-`)
- Layout: `fm-app`, `fm-nav`, `fm-nav__item`, `fm-nav__item--active`, `fm-screen`, `fm-panel`, `fm-panel--raised`, `fm-row`, `fm-col`, `fm-grid`.
- Components: `fm-btn`, `fm-btn--primary`, `fm-btn--danger`, `fm-btn--ghost`, `fm-card`, `fm-card--player`, `fm-stat`, `fm-stat__label`, `fm-stat__value`, `fm-badge`, `fm-badge--gold`, `fm-pill`.
- Scoreboard: `fm-scoreboard`, `fm-scoreboard__clock`, `fm-scoreboard__score`, `fm-scoreboard__team`, `fm-seg` (7-seg style digits), `fm-ticker`.
- Tables: `fm-table` (league table & squad list), `fm-table__head`, `fm-table__row`, `fm-table__row--me`, `fm-table__row--promo`, `fm-table__row--releg`, `fm-table__cell`.
- Pitch: `fm-pitch`, `fm-pitch__canvas`, `fm-pitch__hud`.
- Player card: `fm-player`, `fm-player__name`, `fm-player__pos`, `fm-attrs`, `fm-attr`, `fm-attr__bar`, `fm-attr--good` (≥75), `fm-attr--ok` (50–74), `fm-attr--low` (<50).
- Misc: `fm-toast`, `fm-toast--danger`, `fm-news`, `fm-news--unread`, `fm-money`, `fm-money--neg`, `fm-crt` (scanline overlay), `fm-pixel` (pixel-font utility), `fm-hidden`.

CSS custom properties mirror `FM.COLORS` as `--fm-bg0`, `--fm-ink`, `--fm-accent`, `--fm-pitch-dark`, etc. (see shell.html). Fonts: a monospace/pixel stack (`'Courier New', ui-monospace, monospace`) with `image-rendering: pixelated` on canvas and any sprite. A `.fm-crt::after` scanline overlay + subtle vignette delivers the CRT feel.

---

## 7. Assembly contract (how it all becomes index.html)
`shell.html` contains exactly 12 placeholder lines, each on its own line, format `<!-- MODULE:xxx -->`, in load order from `contract` to `ui`. The assemble step replaces each marker with the corresponding module's JS wrapped in a `<script>` tag. Engineers deliver one JS file per module (`modules/<name>.js`) whose top-level is the IIFE mount shown in §0.2. No module may rely on DOM existing except `ui` and `pitch` (which only touch DOM inside functions called after `FM.boot()`).

---

## 8. Definition of done (per module)
- All public functions present with exact names/arity from `contract.js`.
- No load-time cross-module calls.
- No `Math.random` where determinism is required (use seeded rng).
- Reads constants/tuning from `FM.*`, never hard-codes overlapping magic numbers.
- Produces/consumes the exact data shapes (use `FM.factory.*`).
- Throws nothing at load; fails loudly only via the `NI` stubs it replaces.
