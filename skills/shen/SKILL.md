---
name: shen
description: >-
  「审美神」(shen) v2.1 · Infinity Style — 隶属「神的 Skill (god-skill)」的旗舰级跨平台界面审美总纲。
  融合 Apple.com、macOS Tahoe / visionOS 液态玻璃工艺与独创 Infinity 极简清晰美学，适用于 Web 应用、
  桌面端软件（Electron / macOS / Windows）、移动 App、AI 工作台及专业数据终端（Apple Stocks × TradingView 语法）。
  内置 3 个可调审美旋钮、5 个局部微调指令、12 条反 AI 套话视觉宪法（Anti-Slop Constitution）、
  防重叠 Canvas/分享卡几何法则、WWDC Fluid Interfaces 触感微交互，以及桌面+手机亮/暗双主题 Playwright 自动化视觉验收脚本。
  触发词：神、审美神、用神、神标准、按神来做、Infinity 风格、苹果液态玻璃、Apple Liquid Glass、UI 旗舰重构。
---

# 审美神 (shen) v2.1 · Infinity Liquid Glass 跨平台旗舰级界面审美标准

> **隶属「神的 Skill (god-skill)」家族**：  
> - 做**任何软件、网站、AI 控制台、专业数据终端或移动端界面**的统一高级审美 → 调用 **审美神 (`shen`)**；  
> - 做**4K 工程写实纪录片级滚动电影官网首页** → 联动调用 **首页神 (`shouyeshen`)**。

当用户提到「**神**」「**审美神**」「用 Infinity 风格」「按苹果液态玻璃重构」「做高级感 UI」时，严格按本 Skill 的 **调参旋钮 + 轻微调指令 + 6 阶段工作流 + 12 条视觉宪法** 执行。

目标只有一个：**把任何网页、桌面客户端、AI 产品、SaaS 或专业数据终端，一次性做到 Apple.com + macOS Tahoe / visionOS + Infinity 级别的极致克制、通透呼吸感、高信息密度不凌乱、交互丝滑与零视觉噪音。**

---

## Infinity 风格可调旋钮与轻量微调指令（v2.1 新增）

### 三个可选风格旋钮（防止千站一面，默认 `2 / 2 / 2`）
- **`GLASS_DEPTH`（液态玻璃通透度 1–3）**：`1` 极简微雾面（适合超长文本/文档/强信息后台） · `2` 标准 Infinity 液态玻璃（悬浮 Dock、下拉菜单、Spotlight 与抽屉使用双层折射高光） · `3` 空间感强化（visionOS 级多层光学折射与 3D 光学玻璃静物）
- **`DENSITY`（信息密度 1–3）**：`1` 苹果发布会宽留白（官网/品牌页） · `2` 标准呼吸感（AI 产品/SaaS/桌面软件） · `3` 专业高密度发丝线终端（行情/监控/量化/BI）
- **`MOTION`（动效克制度 1–3）**：`1` 静谧极速（仅 95ms 按压触感与柔和过渡） · `2` 标准 Fluid Interfaces（弹簧曲线 + 柔和显隐） · `3` 强编排动效（搭配 `shouyeshen` 或 GPU-only 滚动入场）

### 五个局部轻量微调指令（无需全站推倒重做即可单点调用）
- **`audit`**：只跑自动化检测 + 亮/暗双端审图，输出 P0–P3 视觉缺陷清单，不改代码；
- **`polish`**：终审抛光（统一字重字距、等宽数字、1px 发丝线、按钮按压 95ms 反馈与边界态）；
- **`quieter`**：降噪做减法（剥离多余渐变、Emoji、套娃卡片阴影、无意义彩色标签）；
- **`glassify`**：只把顶部导航、悬浮菜单、模态框与侧栏升级为 Infinity 液态玻璃规范，保留主体平面清晰度；
- **`mobile-fix`**：专门修复 `390×844` 手机端横向溢出、触摸区 `<44px` 与胶囊导航折行错位。

---

## Phase 0：环境自适应能力挂载（跨 Agent 通用）

本 Skill 可在 **Antigravity / Claude Code / Codex / Cursor / Windsurf** 独立运行；若宿主环境同时装有以下可选能力，自动联动增益：

1. **反 AI 模板审美门禁**：内置于 Phase 1 宪法；若本地存在 `design-taste-frontend` / `frontend-design` / `web-design-guidelines`，可叠加校验。
2. **GPU 丝滑动效规范**：严格只动 `transform / opacity`（绝不动画 `width / height / top / left / box-shadow` 触发重排）；若项目使用 GSAP，遵守 `gsap-performance` 规范并支持 `prefers-reduced-motion`。
3. **视觉前置出图工具**：全站新建或大改时，调用图像生成能力（如 `image-generator`）批量产出亮/暗双主题设计书与无字 3D 光学玻璃静物图。
4. **自动化真机双主题验收工具**：运行本 Skill 自带的 `scripts/shen-visual-audit.mjs`（基于 Playwright + 真实 Chrome），自动截亮/暗双主题高清图 + 扫描 DOM 视觉污染项，再用看图工具逐张亲眼审校。

---

## Phase 1：十二条不可违背的「神」级视觉宪法（Anti-Slop Constitution）

### 1. 先改信息架构，严禁只刷 CSS 皮肤
- 绝不在凌乱的旧 DOM 上只换白底和圆角。必须重新规划主次视觉重心、双栏/居中骨架与渐进披露层级，让 80% 核心价值一眼直达。

### 2. 彻底的双主题共生：雪花石膏 Light + 深空黑曜石 Dark
- **Light Mode（Apple Alabaster）**：画布 `#F5F5F7`，主面板 `#FFFFFF`，次面板 `#F5F5F7`，主字 `#0A0A0C / #1D1D1F`，次字 `#6E6E73`，1px 发丝线 `rgba(0,0,0,0.075)`。
- **Dark Mode（Apple Obsidian）**：画布 `#060608`，主面板 `#111115`，次面板 `#18181D`，主字 `#FFFFFF / #F5F5F7`，次字 `#98989F`，1px 发丝线 `rgba(255,255,255,0.09)`。
- **严禁串色**：Light Mode 绝不残留大块黑底控制台；Dark Mode 绝不残留刺眼纯白卡片或白底白字。

### 3. 顶部单行悬浮液态玻璃胶囊 Dock（Floating Pill Dock）
- 全站主导航收拢进一根居顶悬浮的 `border-radius: 999px` 液态玻璃胶囊（`backdrop-filter: blur(28px) saturate(185%)` + 1px 顶部高光内描边 `inset 0 1px 0`）：左极简几何徽章、中 5–7 个胶囊 Tab、右轻量化工具按钮（语言/主题/账号）。

### 4. 黑白灰字重层级为主，彩色严格只服务真实业务语义
- 字体栈：`-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'PingFang SC', sans-serif`。
- 光学排版比例表：
  | 层级 | 字号 | 字重 | 字距 (`letter-spacing`) | 行高 | 数字特性 |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | Hero Display | `36–56px` | `700–760` | `-0.035em ~ -0.04em` | `1.05` | `tabular-nums` |
  | Section Title | `20–26px` | `700–750` | `-0.025em ~ -0.03em` | `1.2` | `tabular-nums` |
  | KPI Metric | `18–24px` | `680–720` | `-0.025em` | `1.15` | `tabular-nums` |
  | Body / 中文正文 | `13.5–15px` | `450–500` | `-0.01em` | `1.5–1.6` | `tabular-nums` |
  | Hairline Label | `11–12px` | `550–600` | `+0.01em` | `1.3` | — |
- 彩色只留给**真实语义**（涨绿 `#16A34A / #30D158`、跌红 `#DC2626 / #FF453A`、实时在线绿点、多标的对比曲线）；主 CTA 永远使用高反差纯黑（Light）/ 纯白（Dark）胶囊。

### 5. 零视觉污染黑名单（反 AI 廉价感红线）
| AI 廉价套话（严禁） | 「神」级苹果替代方案（必须） |
| :--- | :--- |
| 导航/按钮/表格里堆砌 `🔥🚀⚡📋📘💬✨` Emoji | 极简文字或 `1.75px` 细线单色 SVG 图标 |
| 无语义的黄色/琥珀色边框、金色 VIP 横幅、紫粉彩虹渐变 | 黑白灰字重 + 1px 发丝线 + 拉丝银/钛金微反光 |
| 原生浏览器 `<select>` 丑陋黑框或穿模下拉菜单 | 复用 `references/ApplePillDropdown.tsx` 悬浮液态玻璃菜单 |
| 套娃卡片（大卡片里再塞 12 个带阴影的小卡片） | 单一纯色大画布 + 内部 `1px` 发丝线网格分隔 |
| 在密集数据表格上滥用 `backdrop-filter` 糊成一团 | 毛玻璃只给**悬浮层**（Dock、下拉菜单、Spotlight 面板、弹窗、浮标） |
| 空搜索框（点了什么都没有，让用户硬猜代码） | Spotlight 搜索框聚焦即弹出实时资产/高频命令推荐 |

### 6. 数据密集型专业终端语法（Apple Stocks × TradingView 融合规范，v2.0 新增）
做行情、金融、监控、BI、后台分析面板时，**绝不靠“删字段”假装简约**，而是用苹果建筑感矩阵承接高密度数据（详见 `references/data-terminal-patterns.css`）：
- **建筑感发丝线 Bento 矩阵（Hairline Quote Bento）**：统一圆角 `28px` 大卡内，用 `6列 / 4列` 发丝线分割每个指标；单元格强制**三层垂直结构**：顶部静音标签（`11.5px`）→ 中间加粗主数字（`19px tabular-nums`）→ 底部对比副信息（如 `今开` 下配 `昨收`、`TTM 营收` 下配 `同比 +xx%`、`PE` 下配 `历史分位`）。
- **可视化量化微进度条**：所有区间型数据（如 52 周高低区间、历史 PE 估值分位、预算消耗率）必须配 **1 条极细单色轨道 + 中枢刻度线 + 实心定位圆点**，把干瘪数字转化为一眼直觉。
- **Spotlight 全局大搜索框**：高度 `46–48px`、`border-radius: 999px`、带 `/` 快捷键提示；聚焦零输入时立刻渲染多列实时推荐面板，支持一键直达详情或快捷操作。
- **专业图表工具栏降噪**：周期（分钟级/日/周/月）、形态（K线/面积/折线/美国线/基准线）、画线（水平/趋势）、坐标（Log/%）、多标的对比统一收进单色胶囊分组，严禁五颜六色工具按钮。

### 7. 渐进披露，绝不阉割核心专业能力
- 80% 高频操作摆在视觉重心；多选筛选用黑白反差胶囊芯片（Light 选中纯黑底白字，Dark 选中纯白底黑字）；长尾高级参数收进可折叠抽屉；档位切换下方配 2 行大白话实时说明。

### 8. 双主题无字 3D 光学液态玻璃静物美学
- Hero 主视觉、Bento 能力格、AI 悬浮球必须成对生成 **Light（雪花石膏摄影棚磨砂玻璃 + 铣削银铝）** 与 **Dark（黑曜石烟熏玻璃 + 拉丝深空钛金）**，画面内 **零嵌入文字**，用 CSS `[data-theme='light']` 交叉淡入切换（模板见 `references/image-prompts.md`）。

### 9. 防重叠 Canvas / 分享卡片几何铁律（v2.0 新增，详见 `references/share-card-geometry.md`）
凡是生成 HTML5 Canvas / SVG / PNG 传播卡片、海报或导出图：
- **严禁同行无保护左右碰撞**：同一水平线上禁止无测量放置两段动态文本；必须用 `ctx.measureText()` 预留安全间距，或改为干净的上下分层排版。
- **严禁粗暴截断与冗余省略号**：标题绝不出现截断半句（宁可自适应缩小字号或双行居中）；卡片内禁止塞入必定出现 `...` 省略号的废话摘要框。
- **数据曲线必须诚实反映真实涨跌**：严禁写死装饰性“永远向上”的假折线；必须基于真实序列绘制上涨绿/下跌红走势与真实极值。

### 10. 苹果发布会级文案克制与诚实实证
- 每屏核心文案控制在 60–80 字以内，删掉所有大段自我吹嘘废话。
- 成果证明采用 **Apple Keynote 2×3 巨型数字矩阵 + 极简单色曲线 + 可折叠审计明细**。

### 11. WWDC Fluid Interfaces 物理触感与 GPU 动效纪律
- 按下瞬间：`95ms` `scale(0.97)` `cubic-bezier(0.2, 0.8, 0.2, 1)`。
- 弹出/切页：`160–280ms` `cubic-bezier(0.22, 1, 0.36, 1)`，仅限 `transform` 与 `opacity`。
- 始终包含 `@media (prefers-reduced-motion: reduce)` 降级保护。

### 12. 真机像素级闭环验证（未亲眼审图，严禁交付）
- 任何视觉改动必须同时通过「自动化 DOM 污染扫描」+「亮/暗双主题 2× Retina 真机截图肉眼审校」才算完成。

---

## Phase 2：视觉设计书门禁（全站新建 / 大重构必做）

当执行全新网站或全站架构重构时（局部模块精修可跳过全套出图，直接走 Phase 3–5）：
1. 调用图像生成工具，参考 `references/image-prompts.md` 批量产出核心页面的 **Light / Dark 双主题 UI 概念稿** + **成对 3D 无字液态玻璃静物资产**。
2. 汇编为清晰的设计书呈现给用户，明确减法策略与骨架布局。
3. 用户拍板后再写代码，并将确认资产固化至 `public/art/*-light.jpg` 与 `*-dark.jpg`。

---

## Phase 3：九大旗舰页面骨架蓝图

| 页面类型 | 「神」级标准架构 | 关键细节要求 |
| :--- | :--- | :--- |
| **1. 首页（Landing）** | 居中 3D 光学主视觉 + 极简大标题 + 3 枚悬浮遥测胶囊 → 2×2 双主题 Bento → 2×3 Keynote 巨字矩阵 | 首屏零废话；底部只留 6 个硬核数字 + 折叠审计详情。 |
| **2. 行情门户 & 自选单页** | 顶部模式分段 + **Spotlight 大搜索（聚焦即推荐实时资产）** → 4 格发丝线指数条 → **50/50 像素齐平双栏**（左榜单 / 右分钟级图表 + 6 格盘口速览条） | 右侧单页直接看到今开/市值/PE/52周位置与分钟级切换，无需盲点跳转。 |
| **3. 专业全宽资产详情** | 顶栏返回 + Spotlight 切换 → 统一 Hero 卡（大号价格 + 52周位置条 + **12 格发丝线数据矩阵**）→ 专业交互图表（多形态/画线/对比/全屏）→ 发丝线 F10 与 PE 分位带 | 零 Emoji 按钮；密集数据优雅分层；图面工具全部单色胶囊化。 |
| **4. 信息流 / 机构持仓** | 顶部分段切换 → 左侧架构感卡片网格 / 时间轴 + 右侧吸顶液态玻璃详情抽屉 | 顶部巨字核心指标 + 极细单色权重条，支持即时过滤与一键下钻。 |
| **5. AI 对话 / 创作台** | 居中 3D 光学球体 + 极简标题 + 2×2 灵感胶囊 + 大圆角液态玻璃输入框 | 工具栏统一 `ApplePillDropdown` + 银白开关；互斥模式自动隐藏无关项。 |
| **6. 策略 / 量化工作台** | 左右双栏：左配置（黑白多选胶囊 + 档位 + 2 行白话说明 + 折叠高级抽屉）；右诊断（SVG 圆环 + 3 维逻辑 + 优劣势双栏） | 保留全部专业多选能力，用渐进披露保持界面宁静。 |
| **7. 产出工厂 / 协同舞台** | 空闲呼吸钛金环 → 任务启动激活多光标协同舞台（支持进度条回放）；下方左归档/右产出等高齐平 | 无任务时不放假动画；列表高度严格对齐。 |
| **8. 个人中心 / 钱包 / API** | 顶部唯一拉丝钛金 Apple Wallet 卡 → 下方 4 分段（资产 / 自选 / API & MCP / 账单） | 严禁重复余额卡；开发者面板零 Emoji + 等宽一键复制。 |
| **9. 悬浮助手 & 后台** | visionOS 可放大悬浮毛玻璃抽屉 + 2× Retina 液态玻璃分享卡；后台采用 macOS Tahoe 吸顶毛玻璃侧栏 | 前后台 100% 共享同一套 Token，杜绝后台变回丑陋表格模板。 |

---

## Phase 4：工程落地与内置可复用资产

直接复用本 Skill 目录下的生产级资产，避免重复造轮子：
- `references/tokens-and-components.css` — Light/Dark 根 Token、Floating Pill Dock、自定义下拉框、多选胶囊、Keynote 矩阵、拉丝钛金卡、Tahoe 侧栏。
- `references/data-terminal-patterns.css` — **v2.0 新增**：Spotlight 实时推荐搜索、12 格发丝线数据矩阵、52 周/估值分位进度条、专业图表工具栏胶囊。
- `references/ApplePillDropdown.tsx` — 零穿模悬浮毛玻璃下拉菜单组件（彻底取代原生 `<select>`）。
- `references/image-prompts.md` — 苹果摄影棚 Light/Dark UI 概念稿与无字 3D 静物出图公式。
- `references/share-card-geometry.md` — **v2.0 新增**：Canvas / PNG 分享卡防重叠、防截断与真实曲线几何规范。
- `scripts/shen-visual-audit.mjs` — **v2.0 新增**：一键 Playwright 亮/暗双主题 2× 高清截屏 + Anti-Slop 自动化 DOM 体检脚本。

---

## Phase 5：强制真机双主题视觉验收门禁（不审图不准报完成）

1. **零错误构建与测试**：TypeScript `0 error`、生产构建通过、核心测试全绿；若已部署线上，必须回读线上入口验证最新资源 hash 已生效。
2. **运行自动化真机验收脚本**（或等效 Playwright 流程）：
   ```bash
   node scripts/shen-visual-audit.mjs \
     --url "https://your-site.com" \
     --out "./shen-audit" \
     --viewport "1440x960"
   ```
   自动检查并断言：
   - `pageerror === 0`、`console.error === 0`
   - `brokenImages === 0`、`horizontalOverflow === false`
   - `nativeSelectCount === 0`（除非明确豁免）
   - `uiEmojiLeaks === 0`（按钮/标题/表头零花哨 Emoji）
   - Light Mode 与 Dark Mode 实际渲染背景亮度正确翻转（杜绝串色）
3. **亲眼逐张审图清单（必须用看图/读文件工具检查每一张 PNG）**：
   - [ ] Light Mode 是否通透纯白、无残留黑块或过淡看不清的灰字？
   - [ ] Dark Mode 是否深邃黑曜石、无刺眼白纸块或白底白字？
   - [ ] 密集数据矩阵的 1px 发丝线、数字对齐、52 周/分位进度条是否清爽有呼吸感？
   - [ ] 悬浮下拉框 / Spotlight 推荐面板 / 分享卡片是否零遮挡、零重叠、零莫名省略号？
   - 发现任意 1 处瑕疵立即修复 → 重构 → 重截对比确认，直到 10/10 完美过关再交付。
