# FM · RETRO 16-BIT FOOTBALL MANAGER

一个复古 16-bit 风格的足球经理网页游戏。纯前端、单文件、零依赖——打开浏览器即玩。

## 🎮 在线试玩

**<https://buallen.github.io/fm-game/>**

## 特性

- **复古 16-bit 视觉**：像素风 UI、经典记分牌、文字解说比赛引擎
- **双语显示**：球员名、地名、俱乐部名中英双语
- **消息驱动**：新闻里的每个名字都可点击，直达对应球员/球队模块
- **完整经理玩法**：战术、训练、青训、球探、转会、赛季循环
- **七大联赛数据库**：英超、西甲、意甲、德甲、法甲、荷甲 + 国家队
- **本地存档**：进度保存在浏览器 localStorage，无需服务器

## 直接运行

`index.html` 是完全自包含的单文件（所有 JS/CSS 已 inline），无需构建、无需联网：

```bash
open index.html        # macOS
```

## 工程结构（开发用）

游戏由 `build/` 下的模块化源码组装而成：

```
build/
  shell.html          # HTML 外壳 + CSS + <!-- MODULE:xxx --> 占位标记
  contract.js         # FM 全局命名空间与核心契约
  modules/            # 各功能模块（match / tactics / transfer / ui ...）
  db/                 # 各联赛球队球员数据库
  assemble.py         # 确定性组装脚本：按固定顺序把模块 inline 进 shell → index.html
```

重新构建：

```bash
python3 build/assemble.py        # 产出根目录 index.html
```
