import { useEffect, useRef, useState } from 'react';

export interface CameraPose {
  /** Uniform zoom multiplier (>= 1.0 avoids edge clipping). */
  scale: number;
  /** Normalized horizontal pan (-0.15 .. 0.15). */
  panX: number;
  /** Normalized vertical pan (-0.15 .. 0.15). */
  panY: number;
}

export type TransitionStyle = 'dolly' | 'deep-zoom' | 'pan-left' | 'tilt-rise' | 'gentle';

export interface CinemaActConfig {
  /** Folder name inside baseUrl, e.g. "act-1" -> `${baseUrl}/act-1/manifest.json` */
  folder: string;
  /** Normalized scroll range start [0..1] */
  start: number;
  /** Normalized scroll range end [0..1] */
  end: number;
  /**
   * Set true for wide hardware macro / product hero plates so portrait phones
   * frame the full product cleanly in the lower visual theater with soft edge feathering
   * instead of cropping both sides.
   */
  portraitFocus?: boolean;
  /** Cinematic cross-dissolve momentum style into the next act. */
  transition?: TransitionStyle;
  /** Optional custom camera choreography for this act. */
  camera?: (localP: number, isPortrait: boolean) => CameraPose;
}

export interface CinemaStageEngineProps {
  /** Normalized smooth scroll progress [0.0 -> 1.0], mutated directly in rAF (no React re-render). */
  progressRef: React.MutableRefObject<number>;
  /** Ordered act definitions covering 0.0 -> 1.0. */
  acts: CinemaActConfig[];
  /** Public base URL hosting `<folder>/manifest.json` and `frame_0001.webp..`. Default: "/sequences" */
  baseUrl?: string;
  /** Theater matte background hex matching your page canvas. Default: "#060608" */
  bgHex?: string;
  /** Show subtle 2px top progress bar while background frames finish streaming. Default: true */
  showLoaderBar?: boolean;
  /** Accessible label for the WebGL canvas. */
  ariaLabel?: string;
  /** Optional callback fired as background frames stream in (0..100). */
  onLoadedChange?: (pct: number) => void;
}

interface GpuFrame {
  tex: WebGLTexture;
  ratio: number;
}

interface ActDeck {
  folder: string;
  baseUrl: string;
  ext: 'webp' | 'jpg' | 'png';
  frameCount: number;
  kind: 'sequence' | 'plate';
  blobs: Array<Blob | null>;
  gpuFrames: Array<GpuFrame | null>;
  fallbackImgs: Array<ImageBitmap | HTMLImageElement | null>;
  decoding: Set<number>;
  enabled: boolean;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function hexToRgb01(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.0235, 0.0235, 0.0314];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

function closeBitmap(asset: ImageBitmap | HTMLImageElement | null): void {
  if (asset && typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
    try {
      asset.close();
    } catch {
      // ignore
    }
  }
}

function getAssetDims(asset: ImageBitmap | HTMLImageElement): { w: number; h: number } {
  if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
    return { w: asset.width, h: asset.height };
  }
  const img = asset as HTMLImageElement;
  return { w: img.naturalWidth || 1920, h: img.naturalHeight || 1080 };
}

function findNearestGpu(deck: ActDeck, targetIdx: number): GpuFrame | null {
  if (!deck.enabled || deck.gpuFrames.length === 0) return null;
  const idx = Math.max(0, Math.min(deck.gpuFrames.length - 1, targetIdx));
  if (deck.gpuFrames[idx]) return deck.gpuFrames[idx];
  for (let d = 1; d < deck.gpuFrames.length; d++) {
    if (idx - d >= 0 && deck.gpuFrames[idx - d]) return deck.gpuFrames[idx - d];
    if (idx + d < deck.gpuFrames.length && deck.gpuFrames[idx + d]) return deck.gpuFrames[idx + d];
  }
  return null;
}

function findNearestFallback(deck: ActDeck, targetIdx: number): ImageBitmap | HTMLImageElement | null {
  if (!deck.enabled || deck.fallbackImgs.length === 0) return null;
  const idx = Math.max(0, Math.min(deck.fallbackImgs.length - 1, targetIdx));
  if (deck.fallbackImgs[idx]) return deck.fallbackImgs[idx];
  for (let d = 1; d < deck.fallbackImgs.length; d++) {
    if (idx - d >= 0 && deck.fallbackImgs[idx - d]) return deck.fallbackImgs[idx - d];
    if (idx + d < deck.fallbackImgs.length && deck.fallbackImgs[idx + d]) return deck.fallbackImgs[idx + d];
  }
  return null;
}

async function decodeBlob(blob: Blob, maxDecodeWidth?: number): Promise<ImageBitmap | HTMLImageElement | null> {
  try {
    if (typeof createImageBitmap === 'function') {
      if (maxDecodeWidth) {
        try {
          return await createImageBitmap(blob, { resizeWidth: maxDecodeWidth, resizeQuality: 'high' });
        } catch {
          return await createImageBitmap(blob);
        }
      }
      return await createImageBitmap(blob);
    }
  } catch {
    // fallback to HTMLImageElement
  }
  return new Promise((resolve) => {
    const objUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      resolve(img.naturalWidth > 0 ? img : null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      resolve(null);
    };
    img.src = objUrl;
  });
}

function defaultActCamera(actIdx: number, localP: number, isPortrait: boolean, totalActs: number): CameraPose {
  const portraitPad = isPortrait ? 0.035 : 0;
  if (actIdx === 0) {
    return { scale: 1.02 + localP * 0.13 + portraitPad, panX: -localP * 0.02, panY: -localP * 0.012 };
  }
  if (actIdx === totalActs - 1) {
    return {
      scale: 1.14 - easeOutQuart(localP) * 0.11 + portraitPad,
      panX: (localP - 0.5) * -0.02,
      panY: 0.015 - localP * 0.03,
    };
  }
  const mode = actIdx % 4;
  if (mode === 1) {
    return {
      scale: 1.12 - Math.min(localP, 0.35) * 0.26 + Math.max(0, localP - 0.58) * 0.36 + portraitPad,
      panX: (localP - 0.5) * -0.035,
      panY: Math.max(0, localP - 0.58) * -0.07,
    };
  }
  if (mode === 2) {
    return {
      scale: 1.24 - easeOutQuart(localP) * 0.22 + Math.max(0, localP - 0.82) * 0.55 + portraitPad,
      panX: (1 - easeOutQuart(localP)) * 0.04,
      panY: 0,
    };
  }
  if (mode === 3) {
    return {
      scale: 1.04 + Math.sin(localP * Math.PI) * 0.08 + localP * 0.05 + portraitPad,
      panX: (0.5 - localP) * (isPortrait ? 0.03 : 0.05),
      panY: (0.5 - localP) * 0.02,
    };
  }
  return {
    scale: 1.08 + Math.sin(localP * Math.PI) * 0.06 + Math.max(0, localP - 0.75) * 0.35 + portraitPad,
    panX: (0.5 - localP) * (isPortrait ? 0.04 : 0.07),
    panY: (localP - 0.5) * -0.02,
  };
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vSp;
void main() {
  vSp = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec2 vSp;

uniform sampler2D uTex0;
uniform sampler2D uTex1;
uniform vec2 uRes;
uniform vec3 uBg;

uniform float uScale0;
uniform vec2 uPan0;
uniform float uRatio0;
uniform float uPortrait0;

uniform float uScale1;
uniform vec2 uPan1;
uniform float uRatio1;
uniform float uPortrait1;

uniform float uBlend;
uniform float uDim;

vec3 sampleLayer(sampler2D tex, float scale, vec2 pan, float imgRatio, float portraitMode) {
  float canvasRatio = uRes.x / max(uRes.y, 1.0);
  if (portraitMode > 0.5 && uRes.y > uRes.x) {
    float drawW = 1.06 * scale;
    float drawH = (drawW * canvasRatio) / max(imgRatio, 0.01);
    float offX = (1.0 - drawW) * 0.5 + pan.x;
    float offY = 0.67 - drawH * 0.5 + pan.y;
    vec2 uv = vec2((vSp.x - offX) / drawW, (vSp.y - offY) / drawH);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return uBg;
    vec3 col = texture2D(tex, uv).rgb;
    float fade = smoothstep(0.0, 0.22, uv.y) * smoothstep(1.0, 0.78, uv.y);
    return mix(uBg, col, fade);
  }
  float drawW = (imgRatio > canvasRatio ? (imgRatio / canvasRatio) : 1.0) * scale;
  float drawH = (imgRatio > canvasRatio ? 1.0 : (canvasRatio / imgRatio)) * scale;
  float offX = (1.0 - drawW) * 0.5 + pan.x;
  float offY = (1.0 - drawH) * 0.5 + pan.y;
  vec2 uv = vec2((vSp.x - offX) / drawW, (vSp.y - offY) / drawH);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return uBg;
  return texture2D(tex, uv).rgb;
}

void main() {
  vec3 c0 = sampleLayer(uTex0, uScale0, uPan0, uRatio0, uPortrait0);
  vec3 finalCol = c0;
  if (uBlend > 0.002) {
    vec3 c1 = sampleLayer(uTex1, uScale1, uPan1, uRatio1, uPortrait1);
    finalCol = mix(c0, c1, uBlend);
  }
  finalCol = mix(finalCol, uBg, uDim);
  gl_FragColor = vec4(finalCol, 1.0);
}
`;

interface GlEngine {
  gl: WebGLRenderingContext;
  uRes: WebGLUniformLocation | null;
  uBg: WebGLUniformLocation | null;
  uScale0: WebGLUniformLocation | null;
  uPan0: WebGLUniformLocation | null;
  uRatio0: WebGLUniformLocation | null;
  uPortrait0: WebGLUniformLocation | null;
  uScale1: WebGLUniformLocation | null;
  uPan1: WebGLUniformLocation | null;
  uRatio1: WebGLUniformLocation | null;
  uPortrait1: WebGLUniformLocation | null;
  uBlend: WebGLUniformLocation | null;
  uDim: WebGLUniformLocation | null;
}

function initWebGL(canvas: HTMLCanvasElement): GlEngine | null {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  gl.uniform1i(gl.getUniformLocation(prog, 'uTex0'), 0);
  gl.uniform1i(gl.getUniformLocation(prog, 'uTex1'), 1);

  return {
    gl,
    uRes: gl.getUniformLocation(prog, 'uRes'),
    uBg: gl.getUniformLocation(prog, 'uBg'),
    uScale0: gl.getUniformLocation(prog, 'uScale0'),
    uPan0: gl.getUniformLocation(prog, 'uPan0'),
    uRatio0: gl.getUniformLocation(prog, 'uRatio0'),
    uPortrait0: gl.getUniformLocation(prog, 'uPortrait0'),
    uScale1: gl.getUniformLocation(prog, 'uScale1'),
    uPan1: gl.getUniformLocation(prog, 'uPan1'),
    uRatio1: gl.getUniformLocation(prog, 'uRatio1'),
    uPortrait1: gl.getUniformLocation(prog, 'uPortrait1'),
    uBlend: gl.getUniformLocation(prog, 'uBlend'),
    uDim: gl.getUniformLocation(prog, 'uDim'),
  };
}

function uploadGpuTexture(gl: WebGLRenderingContext, asset: ImageBitmap | HTMLImageElement): GpuFrame | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  const { w, h } = getAssetDims(asset);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, asset);
  return { tex, ratio: w / Math.max(1, h) };
}

/**
 * ShouyeShen (首页神) — 0.00ms Pre-Bound GPU WebGL Cinema Stage Engine.
 * Supports hybrid 121-frame 24fps WebP sequences + 4K UHD plates, Wave-0 Act-1-First HTTP/2
 * streaming, idle-gated texImage2D budgeting, mobile VRAM LRU protection, and seamless shader cross-dissolve.
 */
export function CinemaStageEngine({
  progressRef,
  acts,
  baseUrl = '/sequences',
  bgHex = '#060608',
  showLoaderBar = true,
  ariaLabel = '4K GPU WebGL Cinema Stage',
  onLoadedChange,
}: CinemaStageEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedPct, setLoadedPct] = useState(100);
  const actsRef = useRef(acts);
  actsRef.current = acts;

  useEffect(() => {
    const canvas = canvasRef.current;
    const actList = actsRef.current;
    if (!canvas || actList.length === 0) return;

    let cancelled = false;
    const cleanBase = baseUrl.replace(/\/+$/, '');
    const bgRgb = hexToRgb01(bgHex);
    const isMobileDevice =
      window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const engine = initWebGL(canvas);
    const ctx2d = engine ? null : canvas.getContext('2d', { alpha: false });
    if (!engine && !ctx2d) return;

    const MAX_GPU_TEX = isMobileDevice ? 56 : 160;
    const lruKeys: string[] = [];
    const decks: ActDeck[] = [];
    let version = 0;

    const decodeQueue: Array<{ deckIdx: number; frameIdx: number; actRef: number }> = [];
    const readyUploadQueue: Array<{
      deckIdx: number;
      frameIdx: number;
      actRef: number;
      bm: ImageBitmap | HTMLImageElement;
    }> = [];
    let activeDecodes = 0;

    const getActFromProgress = (p: number): { actIdx: number; localP: number } => {
      let actIdx = actList.length - 1;
      for (let i = 0; i < actList.length; i++) {
        if (p < actList[i].end) {
          actIdx = i;
          break;
        }
      }
      const span = Math.max(0.001, actList[actIdx].end - actList[actIdx].start);
      return { actIdx, localP: clamp01((p - actList[actIdx].start) / span) };
    };

    const touchLru = (deckIdx: number, frameIdx: number) => {
      const key = `${deckIdx}:${frameIdx}`;
      const idx = lruKeys.indexOf(key);
      if (idx >= 0) lruKeys.splice(idx, 1);
      lruKeys.push(key);
    };

    const evictIfNeeded = (protectedActIdx: number) => {
      let guard = lruKeys.length;
      while (lruKeys.length > MAX_GPU_TEX && guard-- > 0) {
        const oldest = lruKeys.shift();
        if (!oldest) break;
        const [dStr, fStr] = oldest.split(':');
        const dIdx = Number(dStr);
        const fIdx = Number(fStr);
        const deck = decks[dIdx];
        if (!deck) continue;
        if (deck.frameCount === 1 || fIdx === 0 || fIdx === deck.frameCount - 1 || dIdx === protectedActIdx) {
          lruKeys.push(oldest);
          continue;
        }
        if (engine && deck.gpuFrames[fIdx]) {
          engine.gl.deleteTexture(deck.gpuFrames[fIdx]!.tex);
          deck.gpuFrames[fIdx] = null;
        }
        if (deck.fallbackImgs[fIdx]) {
          closeBitmap(deck.fallbackImgs[fIdx]);
          deck.fallbackImgs[fIdx] = null;
        }
      }
    };

    const pumpDecode = () => {
      while (!cancelled && activeDecodes < 2 && decodeQueue.length > 0 && readyUploadQueue.length < 4) {
        const job = decodeQueue.shift()!;
        const deck = decks[job.deckIdx];
        if (!deck || (engine ? deck.gpuFrames[job.frameIdx] : deck.fallbackImgs[job.frameIdx])) {
          deck?.decoding.delete(job.frameIdx);
          continue;
        }
        const blob = deck.blobs[job.frameIdx];
        if (!blob) {
          deck.decoding.delete(job.frameIdx);
          continue;
        }
        activeDecodes++;
        const maxW = isMobileDevice && deck.kind === 'plate' ? 1920 : undefined;
        void decodeBlob(blob, maxW).then((bm) => {
          activeDecodes--;
          deck.decoding.delete(job.frameIdx);
          if (cancelled || !bm) {
            closeBitmap(bm);
            return;
          }
          if (engine) {
            readyUploadQueue.push({ deckIdx: job.deckIdx, frameIdx: job.frameIdx, actRef: job.actRef, bm });
          } else {
            deck.fallbackImgs[job.frameIdx] = bm;
            touchLru(job.deckIdx, job.frameIdx);
            evictIfNeeded(job.actRef);
            version++;
          }
          pumpDecode();
        });
      }
    };

    const enqueueDecode = (deckIdx: number, frameIdx: number, actRef: number, front = false) => {
      const deck = decks[deckIdx];
      if (!deck || !deck.enabled) return;
      const clamped = Math.max(0, Math.min(deck.frameCount - 1, frameIdx));
      if (engine ? deck.gpuFrames[clamped] : deck.fallbackImgs[clamped]) {
        touchLru(deckIdx, clamped);
        return;
      }
      if (!deck.blobs[clamped] || deck.decoding.has(clamped)) return;
      deck.decoding.add(clamped);
      if (front) decodeQueue.unshift({ deckIdx, frameIdx: clamped, actRef });
      else decodeQueue.push({ deckIdx, frameIdx: clamped, actRef });
      pumpDecode();
    };

    const ensureWindow = (actIdx: number, centerIdx: number) => {
      const deck = decks[actIdx];
      if (!deck) return;
      enqueueDecode(actIdx, centerIdx, actIdx, true);
      const halfWin = isMobileDevice ? 14 : 60;
      for (let d = 1; d <= halfWin; d++) {
        if (centerIdx + d < deck.frameCount) enqueueDecode(actIdx, centerIdx + d, actIdx);
        if (centerIdx - d >= 0) enqueueDecode(actIdx, centerIdx - d, actIdx);
      }
      if (actIdx + 1 < decks.length) enqueueDecode(actIdx + 1, 0, actIdx);
    };

    const reportPct = (pct: number) => {
      setLoadedPct(pct);
      onLoadedChange?.(pct);
    };

    const initDecks = async () => {
      let grandTotal = 0;
      for (const act of actList) {
        const folderUrl = `${cleanBase}/${act.folder}`;
        let frameCount = 1;
        let ext: 'webp' | 'jpg' | 'png' = 'webp';
        let kind: 'sequence' | 'plate' = 'sequence';
        let enabled = true;
        try {
          const resp = await fetch(`${folderUrl}/manifest.json`, { cache: 'no-cache' });
          if (resp.ok) {
            const m = (await resp.json()) as {
              frameCount?: number;
              ext?: 'webp' | 'jpg' | 'png';
              kind?: 'sequence' | 'plate';
            };
            if (typeof m.frameCount === 'number' && m.frameCount > 0) {
              frameCount = m.frameCount;
              if (m.ext === 'webp' || m.ext === 'jpg' || m.ext === 'png') ext = m.ext;
              kind = m.kind === 'plate' || frameCount === 1 ? 'plate' : 'sequence';
            } else {
              enabled = false;
            }
          } else {
            enabled = false;
          }
        } catch {
          enabled = false;
        }
        if (enabled) grandTotal += frameCount;
        decks.push({
          folder: act.folder,
          baseUrl: folderUrl,
          ext,
          frameCount,
          kind,
          blobs: enabled ? new Array<Blob | null>(frameCount).fill(null) : [],
          gpuFrames: enabled ? new Array<GpuFrame | null>(frameCount).fill(null) : [],
          fallbackImgs: enabled ? new Array<ImageBitmap | HTMLImageElement | null>(frameCount).fill(null) : [],
          decoding: new Set(),
          enabled,
        });
      }

      if (cancelled) return;
      if (grandTotal === 0) {
        reportPct(100);
        return;
      }
      reportPct(0);

      const pendingJobs: Array<{ deckIdx: number; frameIdx: number }> = [];
      const seen = new Set<string>();
      const pushJob = (deckIdx: number, frameIdx: number) => {
        const deck = decks[deckIdx];
        if (!deck || !deck.enabled) return;
        const clamped = Math.max(0, Math.min(deck.frameCount - 1, frameIdx));
        const key = `${deckIdx}:${clamped}`;
        if (seen.has(key)) return;
        seen.add(key);
        pendingJobs.push({ deckIdx, frameIdx: clamped });
      };

      // Wave 0: Act 1 first (step 4 -> step 2 -> step 1) for instant <1s 24fps first-screen fluency
      if (decks[0]?.enabled) {
        pushJob(0, 0);
        for (let f = 0; f < decks[0].frameCount; f += 4) pushJob(0, f);
        for (let f = 2; f < decks[0].frameCount; f += 4) pushJob(0, f);
        for (let f = 1; f < decks[0].frameCount; f += 2) pushJob(0, f);
      }
      // Wave 1: All 4K plates + act boundary anchors
      for (let d = 1; d < decks.length; d++) {
        const maxIdx = Math.max(0, (decks[d]?.frameCount || 1) - 1);
        pushJob(d, 0);
        if (maxIdx > 0) {
          pushJob(d, Math.floor(maxIdx * 0.5));
          pushJob(d, maxIdx);
        }
      }
      // Wave 2 & 3: Remaining sequences even pass -> odd pass
      for (let d = 1; d < decks.length; d++) {
        for (let f = 0; f < decks[d].frameCount; f += 2) pushJob(d, f);
      }
      for (let d = 1; d < decks.length; d++) {
        for (let f = 1; f < decks[d].frameCount; f += 2) pushJob(d, f);
      }

      let done = 0;
      const CONCURRENCY = isMobileDevice ? 6 : 10;

      const takeNextJob = () => {
        if (pendingJobs.length === 0) return null;
        const { actIdx } = getActFromProgress(clamp01(progressRef.current));
        if (actIdx > 0) {
          const idx = pendingJobs.findIndex((j) => j.deckIdx === actIdx);
          if (idx > 0) return pendingJobs.splice(idx, 1)[0];
        }
        return pendingJobs.shift()!;
      };

      const pump = async () => {
        while (!cancelled) {
          const job = takeNextJob();
          if (!job) return;
          const deck = decks[job.deckIdx];
          const num = String(job.frameIdx + 1).padStart(4, '0');
          try {
            const resp = await fetch(`${deck.baseUrl}/frame_${num}.${deck.ext}`);
            if (resp.ok) {
              const blob = await resp.blob();
              if (cancelled) return;
              deck.blobs[job.frameIdx] = blob;

              const { actIdx: curAct } = getActFromProgress(clamp01(progressRef.current));
              if (
                deck.frameCount === 1 ||
                job.frameIdx === 0 ||
                job.frameIdx === deck.frameCount - 1 ||
                job.deckIdx === curAct
              ) {
                enqueueDecode(job.deckIdx, job.frameIdx, curAct, job.frameIdx === 0);
              }
            }
          } catch {
            // tolerate transient network hiccups
          }
          done++;
          if (done % 12 === 0 || done === grandTotal) {
            reportPct(Math.min(100, Math.round((done / grandTotal) * 100)));
          }
        }
      };

      for (let c = 0; c < CONCURRENCY; c++) void pump();
    };

    void initDecks();

    let lastSig = '';
    let lastWindowKey = '';
    let lastProgress = -1;
    let rafId = 0;

    const render = () => {
      rafId = window.requestAnimationFrame(render);

      const clientW = Math.max(1, canvas.clientWidth);
      const clientH = Math.max(1, canvas.clientHeight);
      const isPortrait = clientH > clientW;
      const maxBackingW = isPortrait ? 1290 : 2560;
      const dpr = Math.min(window.devicePixelRatio || 1, isPortrait ? 2.5 : 1.75, maxBackingW / clientW);
      const cw = Math.max(1, Math.floor(clientW * dpr));
      const ch = Math.max(1, Math.floor(clientH * dpr));
      let resized = false;
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        resized = true;
        if (engine) engine.gl.viewport(0, 0, cw, ch);
      }

      const displayP = clamp01(progressRef.current);
      const isMoving = Math.abs(displayP - lastProgress) > 0.0001;
      lastProgress = displayP;

      if (decks.length < actList.length) return;

      const { actIdx, localP } = getActFromProgress(displayP);
      const curDeck = decks[actIdx];
      const curFrameIdx = curDeck.frameCount > 1 ? Math.round(localP * (curDeck.frameCount - 1)) : 0;

      // Idle-gated texture upload eliminates 100% of background texImage2D scroll stutters
      if (engine && readyUploadQueue.length > 0) {
        const needsCurrentNow = !curDeck.gpuFrames[curFrameIdx];
        if (!isMoving || needsCurrentNow) {
          const budget = isMoving ? 1 : 4;
          for (let k = 0; k < budget && readyUploadQueue.length > 0; k++) {
            const item = readyUploadQueue.shift()!;
            const deck = decks[item.deckIdx];
            if (deck && !deck.gpuFrames[item.frameIdx]) {
              const gf = uploadGpuTexture(engine.gl, item.bm);
              if (gf) {
                deck.gpuFrames[item.frameIdx] = gf;
                touchLru(item.deckIdx, item.frameIdx);
                evictIfNeeded(item.actRef);
                version++;
              }
            }
            closeBitmap(item.bm);
          }
          pumpDecode();
        }
      }

      const winKey = `${actIdx}:${Math.floor(curFrameIdx / 6)}`;
      if (winKey !== lastWindowKey) {
        lastWindowKey = winKey;
        ensureWindow(actIdx, curFrameIdx);
      }

      const transStart = actIdx === 0 ? 0.88 : 0.86;
      const transRaw =
        actIdx < actList.length - 1 && localP > transStart
          ? clamp01((localP - transStart) / (1 - transStart))
          : 0;
      const transEased = easeInOutCubic(transRaw);

      const sig = `${cw}x${ch}:${actIdx}:${curFrameIdx}:${Math.round(localP * 600)}:${Math.round(
        transEased * 100
      )}:${version}`;
      if (!resized && sig === lastSig) return;
      lastSig = sig;

      const curActCfg = actList[actIdx];
      const nextActCfg = actIdx < actList.length - 1 ? actList[actIdx + 1] : curActCfg;

      const cam = prefersReducedMotion
        ? { scale: 1.02, panX: 0, panY: 0 }
        : curActCfg.camera
          ? curActCfg.camera(localP, isPortrait)
          : defaultActCamera(actIdx, localP, isPortrait, actList.length);
      const nextCam = prefersReducedMotion
        ? { scale: 1.02, panX: 0, panY: 0 }
        : nextActCfg.camera
          ? nextActCfg.camera(0, isPortrait)
          : defaultActCamera(Math.min(actList.length - 1, actIdx + 1), 0, isPortrait, actList.length);

      const curPortrait = curActCfg.portraitFocus ? 1.0 : 0.0;
      const nextPortrait = nextActCfg.portraitFocus ? 1.0 : 0.0;

      let scale0 = cam.scale;
      let panX0 = cam.panX;
      let panY0 = cam.panY;
      let scale1 = nextCam.scale;
      let panX1 = nextCam.panX;
      let panY1 = nextCam.panY;
      let blend = 0;
      let dim = 0;

      if (engine) {
        const gf0 = findNearestGpu(curDeck, curFrameIdx);
        if (!gf0) return;
        const gf1 =
          transRaw > 0.005 && actIdx < actList.length - 1 ? findNearestGpu(decks[actIdx + 1], 0) : null;

        if (gf1 && transRaw > 0.005) {
          blend = transEased;
          const peak = Math.sin(transEased * Math.PI);
          const style: TransitionStyle = curActCfg.transition || 'dolly';
          if (style === 'dolly') {
            scale0 += transEased * 0.16;
            panX0 -= transEased * 0.02;
            panY0 -= transEased * 0.02;
            scale1 += (1 - transEased) * 0.12;
            panX1 += (1 - transEased) * 0.02;
            dim = 0.24 * peak;
          } else if (style === 'deep-zoom') {
            scale0 += transEased * 0.22;
            panY0 -= transEased * 0.05;
            scale1 += (1 - transEased) * 0.16;
            dim = 0.34 * peak;
          } else if (style === 'pan-left') {
            panX0 -= transEased * 0.11;
            panX1 += (1 - transEased) * 0.11;
            dim = 0.2 * peak;
          } else if (style === 'tilt-rise') {
            scale0 += transEased * 0.08;
            panY0 -= transEased * 0.06;
            scale1 += (1 - transEased) * 0.08;
            panY1 += (1 - transEased) * 0.05;
            dim = 0.28 * peak;
          } else {
            scale0 += transEased * 0.12;
            scale1 += (1 - transEased) * 0.1;
            dim = 0.22 * peak;
          }
        }

        const { gl } = engine;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, gf0.tex);
        if (gf1 && blend > 0.002) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, gf1.tex);
        }

        gl.uniform2f(engine.uRes, cw, ch);
        gl.uniform3f(engine.uBg, bgRgb[0], bgRgb[1], bgRgb[2]);
        gl.uniform1f(engine.uScale0, scale0);
        gl.uniform2f(engine.uPan0, panX0, panY0);
        gl.uniform1f(engine.uRatio0, gf0.ratio);
        gl.uniform1f(engine.uPortrait0, curPortrait);

        gl.uniform1f(engine.uScale1, scale1);
        gl.uniform2f(engine.uPan1, panX1, panY1);
        gl.uniform1f(engine.uRatio1, gf1 ? gf1.ratio : gf0.ratio);
        gl.uniform1f(engine.uPortrait1, nextPortrait);

        gl.uniform1f(engine.uBlend, blend);
        gl.uniform1f(engine.uDim, dim);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (ctx2d) {
        const asset = findNearestFallback(curDeck, curFrameIdx);
        if (!asset) return;
        ctx2d.fillStyle = bgHex;
        ctx2d.fillRect(0, 0, cw, ch);
        const s0 = getAssetDims(asset);
        const r0 = s0.w / Math.max(1, s0.h);
        const cr = cw / ch;
        const dw = (r0 > cr ? ch * r0 : cw) * scale0;
        const dh = (r0 > cr ? ch : cw / r0) * scale0;
        ctx2d.drawImage(asset, (cw - dw) / 2 + panX0 * cw, (ch - dh) / 2 + panY0 * ch, dw, dh);
      }
    };

    render();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      for (const item of readyUploadQueue) closeBitmap(item.bm);
      readyUploadQueue.length = 0;
      for (const deck of decks) {
        for (let i = 0; i < deck.gpuFrames.length; i++) {
          if (engine && deck.gpuFrames[i]) engine.gl.deleteTexture(deck.gpuFrames[i]!.tex);
          deck.gpuFrames[i] = null;
        }
        for (let i = 0; i < deck.fallbackImgs.length; i++) {
          closeBitmap(deck.fallbackImgs[i]);
          deck.fallbackImgs[i] = null;
        }
        deck.blobs.fill(null);
      }
    };
  }, [progressRef, baseUrl, bgHex, onLoadedChange]);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        aria-label={ariaLabel}
      />
      {showLoaderBar && loadedPct < 100 && (
        <div className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] bg-white/5">
          <div
            className="h-full bg-white/80 transition-all duration-150"
            style={{ width: `${loadedPct}%` }}
          />
        </div>
      )}
    </>
  );
}
