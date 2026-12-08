<p align="center">
  <img src="./assets/god-skill-banner.jpg" alt="God Skill (神的 Skill) — Infinity Liquid Glass" width="100%" />
</p>

<p align="center">
  <img src="./assets/god-skill-avatar.jpg" alt="God Skill Avatar" width="96" height="96" style="border-radius: 22px;" />
</p>

<h1 align="center">神的 Skill · God Skill</h1>

<p align="center">
  <strong>模块化 AI 审美与视觉工程 Skill 诸神矩阵 · 独创 Infinity（Apple Liquid Glass × 极致清晰极简）设计语言</strong>
</p>

<p align="center">
  <a href="./README_EN.md"><strong>English</strong></a> ·
  <a href="#-诸神矩阵每个神的作用与用法">诸神矩阵</a> ·
  <a href="#-独创-infinity-风格与开源致敬">Infinity 美学</a> ·
  <a href="#-真实效果与交互展厅">效果展示</a> ·
  <a href="#-一键安装">一键安装</a> ·
  <a href="#-未来诸神路线图">路线图</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/License-MIT-0a0a0c?style=flat" alt="MIT License" />
  <img src="https://img.shields.io/badge/Style-Infinity%20Liquid%20Glass-1d1d1f?style=flat" alt="Infinity Liquid Glass" />
  <img src="https://img.shields.io/badge/Agents-Antigravity%20%C2%B7%20Claude%20Code%20%C2%B7%20Codex%20%C2%B7%20Cursor-2b2d33?style=flat" alt="Cross-Agent" />
  <img src="https://img.shields.io/badge/Gods%20Online-2%20Active-16a34a?style=flat" alt="2 Active Gods" />
</p>

---

## 为什么做「神的 Skill」(God Skill)？

绝大多数 AI 写出来的前端和软件界面，都有一眼假的“AI 塑料感”：紫粉彩虹渐变、导航栏塞满 `🔥🚀⚡` Emoji、大卡片里套十几个小卡片、原生丑陋 `<select>` 穿模、亮暗双主题串色，或者官网首页堆满违背物理常识的“假科幻发光球”。

我们不打算做另一个“什么风格都塞一点”的大杂烩字典，而是把不同维度做到极致的专项能力拆成一个可扩展的 **「诸神矩阵（God Skill）」**：

- **想把任何软件、网站、AI 控制台、数据终端或 App 做得极致克制、通透清爽？** → 召唤 **审美神 (`shen`)**
- **想把官网首屏做成 Apple / NVIDIA 纪录片级、往下滑 120Hz 全程动起来的 4K 实景大片？** → 召唤 **首页神 (`shouyeshen`)**
- **未来随着项目打磨，还会持续加入更多专项「神」Skill**，每个神独立目录、自带可复用代码资产与 Playwright 自动化真机审图脚本，既能按需单装，也能一键全家桶联动。

---

## 🏛 诸神矩阵：每个神的作用与用法

| 神号 | 目录 | 状态 | 专精领域与作用 | 怎么触发 / 用法 |
| :--- | :--- | :---: | :--- | :--- |
| **审美神**<br>`shen` | [`skills/shen`](./skills/shen) | **v2.1 已上线** | **跨平台 Infinity 液态玻璃审美引擎**。<br>适用于网页、桌面端软件（Electron / macOS / Windows）、移动 App、AI 工作台及专业数据终端。内置 **3 个风格旋钮 + 5 个局部微调指令 + 12 条反 AI 视觉宪法 + 双主题 CSS/TSX 原语 + 桌面/手机双端 Playwright 验收脚本**。 | 对话中说：<br>「用 **审美神 / shen / Infinity 风格** 重构这个界面」<br>局部微调：`audit` / `polish` / `quieter` / `glassify` / `mobile-fix` |
| **首页神**<br>`shouyeshen` | [`skills/shouyeshen`](./skills/shouyeshen) | **v2.0 持续进化中** | **4K 工程写实级滚动电影首页引擎**。<br>专为硬件、服务器、算力、网络、AI 与科技品牌官网首屏打造。内置 **6 点物理科学审图否决门（彻底干掉假科幻）+ 0.00ms 预绑 GPU WebGL 120Hz 滚动舞台 + 视频转 24fps WebP 打包脚本 + 桌面/手机流畅度审计脚本**。 | 对话中说：<br>「用 **首页神 / shouyeshen** 给这个产品做一个往下滑全程动起来的 4K 实景滚动电影首页」 |

> **如何配合使用？**  
> 做完整品牌官网或软件生态时，推荐 **双神联动**：先用 **首页神 (`shouyeshen`)** 打爆第一眼视觉震撼与滚动电影叙事，滚动到转化区及进入应用内部后，无缝衔接 **审美神 (`shen`)** 的 Infinity 液态玻璃系统，实现从首屏到核心工作台 100% 统一的高级质感。

---

## ✨ 独创 Infinity 风格与开源致敬

### 什么是我们的 **Infinity** 风格？
Infinity 是我们在多个真实生产级 AI / 金融 / 算力软件中打磨出来的独创前端审美体系，核心只有一句话：

> **「液态玻璃只给悬浮操控层，内容画布保持极致纯净清晰。」**

- **彻底双主题共生**：雪花石膏 Light（`#F5F5F7 / #FFFFFF`）与深空黑曜石 Dark（`#060608 / #111115`）像素级对等，绝不串色；
- **悬浮液态玻璃胶囊 Dock**：顶部单行 `border-radius: 999px` 液态玻璃折射边（`backdrop-filter: blur(28px) saturate(185%)` + `inset 0 1px 0` 高光内描边）；
- **黑白灰字重主导，彩色只服务真实语义**：`SF Pro Display + PingFang SC` 光学字距与 `tabular-nums` 等宽数字，消灭一切无意义装饰色彩与 Emoji；
- **高密度而不凌乱的建筑发丝线**：拒绝套娃卡片阴影，用统一圆角大画布 + `1px` 发丝线 Bento 矩阵承接高密度数据；
- **WWDC Fluid Interfaces 触感**：按下 `95ms scale(0.97)`、弹出仅动 `transform / opacity`，标配 `prefers-reduced-motion`；
- **三个可调旋钮（防止千站一面）**：`GLASS_DEPTH (1-3)` · `DENSITY (1-3)` · `MOTION (1-3)`。

### 灵感来源与开源致敬
我们坦诚记录并致敬启发了 **God Skill** 的杰出作品与工程思想：
- **视觉与交互标杆**：致敬 **Apple.com**、**macOS Tahoe / visionOS Liquid Glass**、**WWDC Fluid Interfaces** 与 **Apple Stocks × TradingView** 的专业信息密度美学；
- **Agent Skill 工程方法论**：在研究与对比了社区顶尖开源项目——[`pbakaus/impeccable`](https://github.com/pbakaus/impeccable)（局部微调指令与反 AI 审计）、[`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill)（实机浏览器验收门禁与反模板纪律）、[`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)（可调参数旋钮与多栈适配）及 [`anthropics/skills`](https://github.com/anthropics/skills)（`frontend-design` 创意克制原则）后，吸收了它们的工程优点，聚焦打磨出面向 **Infinity 液态玻璃审美 + 4K 实景滚动电影** 的垂直深度方案。

---

## 🖥 真机实战效果示范（双神真实线上案例）

### 1. 审美神 (`shen` · Infinity Style) — [MyFinanceAGI](https://myfinanceagi.com) 亮 / 暗双主题真机实拍
完整展示雪花石膏 Light (`#F5F5F7`) × 深空黑曜石 Dark (`#060608`) 双主题共生、顶部单行悬浮液态玻璃胶囊 Dock、成对无字 3D 光学玻璃雕塑与悬浮遥测胶囊：

| Apple Alabaster Light · 亮色模式 | Apple Obsidian Dark · 暗色模式 |
| :---: | :---: |
| [![MyFinanceAGI Light Mode](./assets/showcase-shen-light.webp)](https://myfinanceagi.com) | [![MyFinanceAGI Dark Mode](./assets/showcase-shen-dark.webp)](https://myfinanceagi.com) |

👉 点击上图或访问 **[https://myfinanceagi.com](https://myfinanceagi.com)** 亲身体验真机双主题切换与高密度发丝线终端。

---

### 2. 首页神 (`shouyeshen` · 4K 实景滚动电影) — [CosmicAGI.asia](https://cosmicagi.asia) 滚动动画实录
全程零假科幻、0.00ms 预绑 GPU WebGL 120Hz 丝滑滚动演进，点开即可亲自往下滑体验全链路实景大片：

<p align="center">
  <a href="https://cosmicagi.asia">
    <img src="./assets/showcase-shouyeshen-demo.webp" alt="ShouyeShen 4K Scroll-Cinema Demo — CosmicAGI.asia" width="100%" />
  </a>
</p>

| Act 01 · 质检启程实景 | Act 03 · 42U 恒温冷通道 | Act 08 · 真机算力矩阵 |
| :---: | :---: | :---: |
| [![CosmicAGI Act 01](./assets/showcase-shouyeshen-act1.webp)](https://cosmicagi.asia) | [![CosmicAGI Act 03](./assets/showcase-shouyeshen-act3.webp)](https://cosmicagi.asia) | [![CosmicAGI Act 08](./assets/showcase-shouyeshen-act8.webp)](https://cosmicagi.asia) |

👉 点击上图或访问 **[https://cosmicagi.asia](https://cosmicagi.asia)** 体验完整 4K 滚动电影首页。

---

### 3. 本地零依赖交互式组件展厅
仓库同时附带 [`showcase/infinity-lab.html`](./showcase/infinity-lab.html)，克隆后用浏览器双击即可离线把玩 `GLASS_DEPTH` / `DENSITY` 旋钮、自定义液态玻璃下拉框与 1px 发丝线 Bento 骨架。

---

## 📦 仓库结构

```text
god-skill/
├── README.md                                    # 中文主文档（神的 Skill）
├── README_EN.md                                 # English README
├── install.sh                                   # 跨 Agent 一键安装脚本（支持全装或 --only 单装）
├── assets/
│   ├── god-skill-avatar.jpg                     # 品牌专属头像（Infinity 光学液态玻璃球）
│   ├── god-skill-banner.jpg                     # 视觉主横幅
│   ├── showcase-shen-light.webp                 # 审美神真机示范：MyFinanceAGI 亮色首页
│   ├── showcase-shen-dark.webp                  # 审美神真机示范：MyFinanceAGI 暗色首页
│   ├── showcase-shouyeshen-demo.webp            # 首页神动效示范：CosmicAGI.asia 滚动电影动画
│   └── showcase-shouyeshen-act{1,3,8}.webp      # 首页神多幕高清静帧示范
├── showcase/
│   └── infinity-lab.html                        # 零依赖 Infinity 交互框架展厅（双击即玩）
└── skills/
    ├── shen/                                    # 【审美神】跨平台 Infinity Liquid Glass 审美引擎
    │   ├── SKILL.md
    │   ├── agents/openai.yaml
    │   ├── references/
    │   │   ├── tokens-and-components.css        # 亮/暗双主题 Token、Dock、下拉框、钛金卡、Tahoe 侧栏
    │   │   ├── data-terminal-patterns.css       # Spotlight 搜索、12 格发丝线矩阵、区间分位轨、图表胶囊
    │   │   ├── ApplePillDropdown.tsx            # 零穿模液态玻璃下拉组件（React/TSX）
    │   │   ├── image-prompts.md                 # 苹果摄影棚双主题 UI 概念稿 & 无字 3D 静物出图模板
    │   │   └── share-card-geometry.md           # Canvas / 2x PNG 分享卡防重叠几何铁律
    │   └── scripts/
    │       └── shen-visual-audit.mjs            # Playwright 桌面+手机×亮/暗双主题自动审图巡检脚本
    └── shouyeshen/                              # 【首页神】4K 工程写实级滚动电影首页引擎
        ├── SKILL.md
        ├── agents/openai.yaml
        ├── assets/
        │   ├── CinemaStageEngine.tsx            # 0.00ms 预绑 GPU WebGL 120Hz 电影渲染内核
        │   ├── ScrollytellingStage.tsx          # Zero-Re-Render 滚动跑道与文案幕控制器
        │   └── cinema-tokens.css                # Keynote 排版与零 GPU 回读卡顿玻璃 Token
        ├── references/
        │   ├── storyboard-and-prompts.md        # 工程写实宪法、假科幻黑名单与 6 点科学审图门
        │   └── performance-and-transitions.md   # 11 条防卡顿工程红线与 CDN/Nginx 配置
        └── scripts/
            ├── media-to-cinema-pack.sh          # 视频抽 24fps WebP 序列 / 图片压 4K 底片 / 全包体检
            └── cinema-visual-audit.mjs          # 桌面+手机双端截屏、防模糊卡顿与 rAF 流畅度审计
```

---

## ⚡ 一键安装

兼容 **Antigravity、Claude Code、Codex、Cursor、OpenCode** 等支持标准 `SKILL.md` 的 AI Coding Agent。

### 方式一：标准 Skills CLI 一行安装（推荐）
```bash
npx skills add mark-agi/god-skill
```

### 方式二：Git Clone + 自动同步脚本
```bash
git clone https://github.com/mark-agi/god-skill.git
cd god-skill

# 安装全部神（审美神 + 首页神）
bash install.sh

# 或按需只安装某一个神
bash install.sh --only shen
bash install.sh --only shouyeshen
```

### 单独运行真机自动化视觉审计
```bash
# 审美神：桌面 + 手机 × 亮/暗双主题 2x Retina 巡检
node ~/.agents/skills/shen/scripts/shen-visual-audit.mjs \
  --url "https://your-app.com" \
  --mobile "390x844" \
  --out "./shen-audit"

# 首页神：桌面 + 手机 滚动电影帧率与防模糊卡顿巡检
node ~/.agents/skills/shouyeshen/scripts/cinema-visual-audit.mjs \
  "https://your-site.com" "./cinema-audit" --stops 6
```

---

## 🗺 未来诸神路线图

**God Skill（神的 Skill）** 是一个长期进化的开源诸神家族。随着我们自身产品打磨，后续会以 **“每成熟一个、经过真机验证一个、才正式开源一个”** 的节奏陆续加入更多专项神：

- [x] **审美神 (`shen`)** — Infinity 液态玻璃跨平台审美与双端双主题视觉验收（持续迭代至 v3.0 光学升级与组件多栈包）
- [x] **首页神 (`shouyeshen`)** — 4K 工程写实纪录片级 120Hz 滚动电影首页（正在深度优化与补全公开示例帧包）
- [ ] **动效神（Planning）** — WWDC Fluid Interfaces 弹簧微交互与 120Hz GPU 编排专项 Skill
- [ ] **文案神（Planning）** — Apple 发布会级产品叙事、中英双语去 AI 味文案与转化结构专项 Skill
- [ ] **图标与视觉资产神（Planning）** — 统一 1.75px 细线 SVG 图标库与无字 3D 光学玻璃资产工作流

---

## 📄 License

[MIT License](./LICENSE) · Crafted with obsession by **Mark ([mark-agi](https://github.com/mark-agi)) & CosmicAGI**

如果这套「神的 Skill」让你的产品界面瞬间高级了几个档次，欢迎点一颗 **Star ⭐** 支持我们把整个诸神家族做完！
