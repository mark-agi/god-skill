# 首页神（ShouyeShen）120Hz 零卡顿工程规范与踩坑避雷手册

## 目录
1. [11 条零卡顿 & 零丑转场工程铁律（血泪实测总结）](#1-11-条零卡顿--零丑转场工程铁律血泪实测总结)
2. [滚动速度与 Runway 高度黄金公式](#2-滚动速度与-runway-高度黄金公式)
3. [WebGL 预绑纹理引擎工作原理（0.00ms 渲染闭环）](#3-webgl-预绑纹理引擎工作原理000ms-渲染闭环)
4. [手机竖屏防裁切与 VRAM 防崩溃方案](#4-手机竖屏防裁切与-vram-防崩溃方案)
5. [跨区公网秒开与 Nginx / CDN 不可变缓存配置](#5-跨区公网秒开与-nginx--cdn-不可变缓存配置)

---

## 1. 11 条零卡顿 & 零丑转场工程铁律（血泪实测总结）

下面每一条都是实战中踩过真坑、被用户直接指出“很卡/太丑”后彻底攻克的硬规则，**一条都不能违背**：

| # | 绝对禁止（必卡/必丑） | 「首页神」唯一正解 |
| :--- | :--- | :--- |
| **1** | 直接绑定 `<video>.currentTime = progress * duration` | 抽帧为 **121 帧 24fps WebP 序列 + 4K UHD 底片**，彻底摆脱浏览器视频关键帧寻址卡死与 Safari 静音拦截 |
| **2** | 省帧只抽 20–30 帧（5–6fps） | 核心动态幕必须 **≥ 24fps（5 秒 = 121 帧）**，鼠标轻轻动一点点也能丝滑逐帧前进，告别“一帧一帧地卡” |
| **3** | 滚动时实时调用 `gl.texImage2D` 或解码图片 | 每帧只上传 **1 次** 为独立 `WebGLTexture`，立即 `bm.close()` 释放 CPU 内存；滚动时 **0 次 `texImage2D`**，只做 `0.00ms` 的 `gl.bindTexture + gl.drawArrays` |
| **4** | 后台加载纹理与前台滚动抢 GPU 线程 | 启用 **空闲门控上传预算**（`budget = isMoving ? 1 : 4`）：滚动中几乎不传后台新纹理，停下瞬间高速补齐 |
| **5** | 8 幕并发乱序下载导致首屏前 5 秒卡顿 | **Wave-0 首幕优先交错流**（先下 Act 1 `step 4 → step 2 → step 1`，1 秒内满帧），用户跳到后面某幕时 `takeNextJob()` 动态提权 |
| **6** | 在滚动监听中调用 React `setState(progress)` | **Zero-React-Re-Render**：滚动进度只写入 `progressRef.current`，文案幕通过 `beatRefs` 直接操作 DOM `style.opacity` 与 `translate3d` |
| **7** | 每帧调用 `getBoundingClientRect()` 读取滚动位置 | 仅在初始化与 `resize` 时缓存 `offsetTop / offsetHeight`，rAF 中只读 `window.scrollY`，零强制同步回流 |
| **8** | 在实时 60fps WebGL Canvas 上叠加 `backdrop-filter: blur(...)` | **顶级隐形性能杀手！** 浏览器会被迫每帧对整块 WebGL 画面执行 GPU 回读模糊。Canvas 上方悬浮导航与卡片一律用**高质感半透哑光底 + 1px 顶部高光内描边**（`.cinema-pill-dock` / `.cinema-glass`） |
| **9** | 对叠加在电影上的大标题做 `transform: scale(...)` 动画 | 缩放文字会触发浏览器字形反复重光栅化闪烁。只动 `opacity` + `translate3d(0, y, 0)`，不可见幕立即设 `visibility: hidden` 移出合成树 |
| **10** | 切幕用白色框横拉、生硬闪白或瞬间硬切 | 全程在 WebGL Fragment Shader 内执行 **`uBlend` 叠化 + 镜头同向推拉动量 + `uDim` 轻微暗场呼吸**，自然如院线电影 |
| **11** | Runway 太短（如 `500vh`），鼠标轻轻一划跳过两幕 | 桌面端每幕给足 **`220–260vh`**（8 幕 ≈ `1920–1960vh`），手机端每幕 **`170–190vh`**（8 幕 ≈ `1440–1480vh`），配合自适应惯性阻尼让用户慢慢看清每个细节 |

---

## 2. 滚动速度与 Runway 高度黄金公式

用户反馈“随便动一下就跳到下一页，字和动态都没看清”的根本原因是**每幕对应的像素滚程太短**。

- **桌面端标准**：`desktopRunwayVh = actCount × 240`（例如 6 幕 = `1440vh`，8 幕 = `1920vh`）
- **移动端标准**：`mobileRunwayVh = actCount × 185`（例如 6 幕 = `1110vh`，8 幕 = `1480vh`）
- **自适应惯性阻尼（`ScrollytellingStage.tsx` 内置）**：
  - 精细慢滑（`|target - smoothP| <= 0.06`）：`smoothP += diff * 0.14` → 滚轮每一格像丝绸一样匀速滑过 2–3 帧，绝不突兀跳变。
  - 快速猛拉（`|target - smoothP| > 0.06`）：`smoothP += diff * 0.28` → 跟手不滞后。
  - 误差收敛阈值：`< 0.00012` 时精确锁定 `target`，停止后 rAF 签名 `sig` 命中即跳过 `drawArrays`，静止 GPU 占用归零！

---

## 3. WebGL 预绑纹理引擎工作原理（0.00ms 渲染闭环）

`assets/CinemaStageEngine.tsx` 采用四级流水线解耦网络、解码、显存与渲染：
1. **Fetch Pool（并发 10 Desktop / 6 Mobile）**：按 `Wave 0 (Act 1 交错满帧) → Wave 1 (所有 4K 底片与幕边界锚点) → Wave 2/3 (其余动态幕偶/奇帧)` 下载为 `Blob` 存入内存。
2. **Off-Main-Thread Decode Queue（最大并发 2）**：只对当前幕滑动窗口（Desktop `±60` 帧，Mobile `±14` 帧）及下一幕首帧调用 `createImageBitmap(blob)` 异步解码，绝不阻塞主线程。
3. **Idle-Gated GPU Upload Queue**：在 rAF 回调中判断 `isMoving`，仅在空闲时批量（4 帧/次）或当前帧缺失时单帧（1 帧/次）调用 `uploadGpuTexture()` 并立刻 `bm.close()`。
4. **Zero-Stall Render Pass**：每帧直接把当前帧 `gf0.tex` 绑到 `TEXTURE0`、过渡目标帧 `gf1.tex` 绑到 `TEXTURE1`，由极简双纹理 Shader 一次 `gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)` 完成 4K/Retina 输出。

---

## 4. 手机竖屏防裁切与 VRAM 防崩溃方案

移动端（iOS Safari / 微信内置浏览器）最容易出现两大事故：**页面闪退白屏（显存爆了）** 与 **横屏产品图两边被切烂**。`CinemaStageEngine.tsx` 已内置双重护盾：
1. **VRAM 保护**：
   - `MAX_GPU_TEX = 56`（桌面 `160`），配合 LRU 淘汰器只保留当前幕窗口 + 所有 4K 底片 + 幕首尾锚点。
   - 手机端对 4K `plate` 解码自动加 `resizeWidth: 1920`，Canvas 背板分辨率上限锁定 `maxBackingW = 1290`（`dpr <= 2.5`），既保持 iPhone Retina 锐利度，又把显存牢牢压在安全线内。
   - 容器高度使用 **`h-[100dvh]`**（非 `100vh`），防止 iOS Safari 底部地址栏伸缩引起画面跳动。
   - 下方转化区使用 CSS Grid 包裹 `<pre>` 代码块或宽表格时，子项务必加 **`min-w-0`**，防止手机 `390px` 网格撑宽裁切。
2. **竖屏视觉剧院模式（`portraitFocus: true`）**：
   - 对横向构图的旗舰硬件特写幕设置 `portraitFocus: true`。
   - 当检测到 `uRes.y > uRes.x` 时，Shader 自动将 16:9 产品完整放置在竖屏下半视觉区（`offY = 0.67`），并在上下边缘用 `smoothstep` 柔化融进 `#060608` 深空底色——**上方留给巨型 Keynote 标题，下方完整展示硬件全貌，零裁切！**

---

## 5. 跨区公网秒开与 Nginx / CDN 不可变缓存配置

帧序列一旦打包部署，文件名带版本号目录（如 `/sequences_v1/`），务必配置永久强缓存，避免用户二次访问重复拉取：

```nginx
# 源站或静态目录直接开启 30 天 immutable 缓存
location ^~ /sequences/ {
    alias /var/www/your-site/dist/sequences/;
    expires 30d;
    add_header Cache-Control "public, max-age=2592000, immutable" always;
}

# 若站点走跨区反代（例如国内节点代理海外源站），务必挂本地 SSD proxy_cache
# proxy_cache_path /var/cache/nginx/cinema_seq levels=1:2 keys_zone=cinema_seq:10m max_size=512m inactive=30d use_temp_path=off;
location ^~ /cloud/sequences/ {
    proxy_pass https://origin.example.com/sequences/;
    proxy_cache cinema_seq;
    proxy_cache_valid 200 30d;
    add_header X-Cache-Status $upstream_cache_status always;
    expires 30d;
    add_header Cache-Control "public, max-age=2592000, immutable" always;
}
```
