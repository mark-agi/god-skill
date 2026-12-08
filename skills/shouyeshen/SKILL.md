---
name: shouyeshen
description: >-
  首页神（ShouyeShen）v2.0 — 苹果纪录片级、严格遵循物理真实与工程科学性的 4K 实景滚动电影首页打造 Skill。
  当用户提到「首页神」「用首页神」「做一个往下滑全程动起来的官网首页」「苹果官网级滚动动画首页」「真实硬件/产品动态演化首页」
  （例如真实服务器配件开箱→工程师无尘装机→真实芯片与液冷微距→真实机房上电满载运行，或任何硬件/网络/AI/SaaS 的写实滚动电影首页），
  或需要把静态页升级为桌面 120Hz + 手机端零卡顿、绝无假科幻 AI 拼凑感的实景交互首页时，必须读取并严格按本 Skill 执行。
---

# 首页神（ShouyeShen）v2.0 · 工程写实级 4K 实景滚动电影首页总纲

将任何硬件、服务器、算力机房、网络基础设施、智能设备或 AI 平台的官网首页，打造成 **Apple / NVIDIA 纪录片级、经得起一线硬件工程师挑刺的真实物理画面、往下滑全程丝滑演进、桌面与手机双端 0 卡顿** 的交互式滚动电影首页。

---

## 六条不可违背的核心红线（v2.0 工程写实升级版）

1. **物理真实与工程科学第一（反假科幻铁律，v2.0 最高红线）**：
   - **严禁任何反物理、反科学、外行瞎拼的 AI 假科幻画面**：严禁悬浮发光棱镜/球体、严禁创战纪发光磁轨传送带、严禁浮空玻璃冰块充当散热、严禁机柜玻璃门上贴巨型紫色霓虹 U 形管、严禁悬空机械爪乱塞对不准 PCIe 插槽的假显卡、严禁凭空射出的激光束或全息波纹！
   - **每一帧都必须是真实世界里客观存在、合乎工程原理的实景**：真实 ESD 防静电工台、戴防静电手套的工程师与扭矩起子、真实双路主板与 16/24 条 DIMM 内存槽、真实对齐 PCIe x16 插槽的显卡、真实带 HBM 显存与贴片电容的硅片封装 + 带 G1/4" 接口与密封圈的铜水冷头、真实 42U 冲孔网门机柜与理线整齐的 OM4/OS2 光纤跳线、真实 400G QSFP-DD 交换机与实拍工作室桌面！
2. **真实资产锚定优先（Real-Asset-First）**：
   - 开工前**必须先扫描项目仓库与客户公开产品图**（如真实服务器棚拍图、实验室实拍图、机房实拍图、真实产品 CAD/外观图），优先以真实产品为视觉锚点做图生视频或真实棚拍融合，杜绝凭空瞎编不存在的假外形。
3. **6 点物理科学审图否决门（Mandatory Realism Gate）**：
   - 每一张生成关键帧和每一段视频的第 60 帧，打包前必须通过「重力接触 / 接口与力学对齐 / 零假科幻黑名单 / 真实光源逻辑 / 工业标准比例 / 零乱码」**6 项硬审查**；任何 1 项不科学立即打回重做，严禁凑合上线！
4. **混合资产黄金配比，严控总包 `≤ 28–32 MB`**：
   - 2–4 幕核心实景动作采用 **121 帧 24fps `1920×1080` WebP 序列**，其余幕采用 **真 4K UHD `3840×2160` WebP 实景底片**配合 GPU 电影推拉运镜，兼顾发丝级金属/PCB 细节与首屏 `< 1s` 秒开。
5. **0.00ms 预绑 GPU WebGL，彻底消灭滚动卡顿**：
   - 严禁直接拖动 `<video>.currentTime`，严禁低于 24fps 抽帧，严禁滚动时调用 `gl.texImage2D` 或 React `setState`，**严禁在实时 WebGL Canvas 上方叠任何 `backdrop-filter: blur(...)`**，严禁使用丑陋的白色横拉遮罩切幕。
6. **奢华慢滑节奏 + 手机端竖屏防裁切 + 真机双端亲眼审图**：
   - 桌面 `240vh/幕`、手机 `185vh/幕` + 自适应惯性阻尼；宽幅硬件微距幕开启 `portraitFocus: true` + Mobile VRAM LRU `≤ 56`；未跑完 `cinema-visual-audit.mjs` 并逐张肉眼审图，严禁交付。

---

## 执行工作流（5 阶段闭环）

### Phase 0：扫描真实业务与真实产品资产（禁止闭门造车）
1. 先读目标网站的真实代码、产品线与参数，列出**真实物理载体**（例：服务器卖的是双路多卡 4U 液冷机箱、桌面静音 AI 主机、42U 机房；API 网关跑的是东京/广州机房的 100G/400G 光交换机、边缘节点集群与真实开发者桌面）。
2. 检查本地仓库是否有**客户/品牌公开的真实产品图或实拍图**（严守隐私红线：绝不未经审核调用个人/家庭隐私照片）。记录真实机箱形态、面板灯带风格、接口布局，作为后续全部镜头的物理依据。

### Phase 1：锁定 6–8 幕「工程纪录片」分镜（Storyboard Lock）
按真实物理因果顺序编排 6–8 幕（如：真实仓储开箱与质检台 → 工程师无尘防静电装机 → 真实芯片封装与液冷微距 → 真实机房上电满载运行与克制状态灯效 → 真实桌面到 42U 规模交付实景 → 克制建筑终幕 → 下方转化区）。
- **详细物理写实规则、假科幻黑名单、硬件/网络/软件三大行业写实 Prompt 模板与 6 点科学审图清单**，开工前**必须**阅读 **[references/storyboard-and-prompts.md](references/storyboard-and-prompts.md)**。

### Phase 2：生成/锚定写实素材 → 6 点科学审图 → 标准帧包打包
1. **严格按写实摄影机语法出图/出视频**（真实镜头如 Sony Venice / ARRI Alexa 35 / Leica SL3 + 真实物理光源 + 真实标准工业件，画面内**零文字/零乱码**）。
2. **逐张亲眼跑 6 点物理科学审图门**：逐张打开每幕关键帧与视频中间帧检查——只要出现浮空硬件、假科幻发光轨道、对不准槽位的显卡、不合逻辑的水管/芯片或廉价网吧 RGB，**立刻驳回重写 Prompt 重生成**，绝不留到前端！
3. **使用内置打包脚本一键压制与体检**：
   ```bash
   # 动态幕：实拍或写实视频 -> 121 帧 24fps 1080p WebP（低帧源可追加 --interpolate）
   bash scripts/media-to-cinema-pack.sh sequence <input.mp4> <project>/public/sequences/act-1 24 1920 80

   # 静帧幕：高清写实图 -> 4K UHD 3840x2160 WebP 底片
   bash scripts/media-to-cinema-pack.sh plate <input.jpg> <project>/public/sequences/act-3 3840 88

   # 全包体检（帧连续性与总包 <= 32 MB 预算）
   bash scripts/media-to-cinema-pack.sh inspect <project>/public/sequences
   ```

### Phase 3：接入内置 0.00ms GPU WebGL 电影引擎（Drop-In）
将本 Skill 内置的三个无硬编码生产模板直接拷贝至目标 React + TypeScript 前端项目：
- **[assets/CinemaStageEngine.tsx](assets/CinemaStageEngine.tsx)**：0.00ms 预绑 GPU WebGL 内核（Wave-0 首幕秒开流 + 空闲门控上传 + 桌面/手机 VRAM LRU + 镜头动量叠化 Shader + 手机 `portraitFocus` 防裁切 + 2D 兜底 + `prefers-reduced-motion`）。
- **[assets/ScrollytellingStage.tsx](assets/ScrollytellingStage.tsx)**：Zero-React-Re-Render 120Hz 滚动跑道与 Direct-DOM 文案幕控制（零 `getBoundingClientRect`、自适应惯性阻尼、零文字 `scale()`）。
- **[assets/cinema-tokens.css](assets/cinema-tokens.css)**：Apple Keynote 排版字重/字距、拉丝银 `.keynote-silver`、零 GPU 回读卡顿的 `.cinema-pill-dock` 与 `.cinema-glass`。

完整 11 条防卡顿工程红线与 Nginx/CDN 缓存配置，详见 **[references/performance-and-transitions.md](references/performance-and-transitions.md)**。

### Phase 4：电影终幕无缝衔接高转化业务区
电影滚动到 `p = 1.0` 后无缝过渡到真实业务转化区（代码接入 / 机型选配 / 预约 / 钱包一键下单），不强迫登录即可浏览，不跳碎多页；若项目需全站 Apple Liquid Glass 视觉统一，可联动 `shen` Skill。

### Phase 5：桌面 + 手机双端真机审计与亲眼审图（交付门禁）
```bash
node scripts/cinema-visual-audit.mjs <预览或线上 URL> <输出截图目录> --stops 6
```
必须同时满足：
1. 脚本输出 `SHOUYESHEN_AUDIT_PASSED`（0 报错、桌面/手机 `0px` 溢出、`backdrop-filter` 覆盖 Canvas = `0`、滚动 `rAF` 帧间隔平稳）。
2. 逐张打开导出的 Desktop (`1440×900`) 与 Mobile (`390×844`) 2× Retina 截图亲眼确认：**物理真实经得起懂行的人看、画面暗部与白字对比清晰、手机端无裁切无换行孤字**。

---

## 随包资源索引

| 路径 | 用途 |
| :--- | :--- |
| `assets/CinemaStageEngine.tsx` | 开箱即用的 0.00ms 预绑 GPU WebGL 电影渲染引擎（React + TS） |
| `assets/ScrollytellingStage.tsx` | 开箱即用的 Zero-Re-Render 120Hz 滚动跑道与文案幕控制器 |
| `assets/cinema-tokens.css` | Keynote 标题与零 GPU 回读卡顿的深空玻璃样式 Token |
| `scripts/media-to-cinema-pack.sh` | 视频抽 24fps WebP 序列 / 图片压 4K 底片 / 全包体检脚本 |
| `scripts/cinema-visual-audit.mjs` | Playwright 桌面 + 手机双端截屏、防模糊卡顿检测与 rAF 流畅度审计脚本 |
| `references/storyboard-and-prompts.md` | **v2.0 工程写实宪法、假科幻黑名单、6 点物理科学审图门与写实纪录片 Prompt 模板** |
| `references/performance-and-transitions.md` | 11 条防卡顿工程红线、手机防 OOM 与 Nginx/CDN 缓存配置 |
