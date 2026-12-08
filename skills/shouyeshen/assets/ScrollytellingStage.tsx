import { useEffect, useRef, type ReactNode } from 'react';
import { CinemaStageEngine, type CinemaActConfig } from './CinemaStageEngine';

export interface CinemaBeatItem {
  /** Normalized scroll range start [0..1] */
  start: number;
  /** Normalized scroll range end [0..1] */
  end: number;
  /** Render the Beat's typography/CTA content (pure JSX, no per-frame React state). */
  content: ReactNode;
}

export interface ScrollytellingStageProps {
  /** Section DOM id, e.g. "journey" */
  id?: string;
  /** Visual acts passed to CinemaStageEngine */
  acts: CinemaActConfig[];
  /** Narrative typography beats (can match acts 1:1 or split a long act into sub-beats) */
  beats: CinemaBeatItem[];
  /** Public base URL for sequences/plates. Default: "/sequences" */
  baseUrl?: string;
  /** Matte theater background hex. Default: "#060608" */
  bgHex?: string;
  /** Desktop runway height in vh (~220-260vh per act for unhurried luxury scrub). Default: acts.length * 240 */
  desktopRunwayVh?: number;
  /** Mobile runway height in vh (~170-190vh per act). Default: acts.length * 185 */
  mobileRunwayVh?: number;
  /** Bottom scroll hint rendered on Act 1 and smoothly faded out once user starts scrolling. */
  scrollCue?: ReactNode;
  /** Optional external ref to the scroll runway section element. */
  runwayRef?: React.RefObject<HTMLElement>;
  /** Accessible label for the cinema section. */
  ariaLabel?: string;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / Math.max(0.0001, b - a));
  return t * t * (3 - 2 * t);
}

/**
 * ShouyeShen (首页神) — Zero-React-Re-Render 120Hz Direct-DOM Scroll Cinema Controller.
 * - Reads cached layout bounds + window.scrollY (ZERO getBoundingClientRect per frame).
 * - Applies adaptive inertial damping (smoothP) shared by WebGL stage + Direct-DOM beat overlays.
 * - Uses GPU-composited opacity + translate3d ONLY (NO text scale(), NO backdrop-filter over canvas).
 */
export function ScrollytellingStage({
  id = 'journey',
  acts,
  beats,
  baseUrl = '/sequences',
  bgHex = '#060608',
  desktopRunwayVh,
  mobileRunwayVh,
  scrollCue,
  runwayRef: externalRef,
  ariaLabel = 'Interactive 4K Scroll Cinema',
}: ScrollytellingStageProps) {
  const internalRef = useRef<HTMLElement>(null);
  const runwayRef = externalRef || internalRef;
  const progressRef = useRef<number>(0);
  const beatRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const beatsRef = useRef(beats);
  beatsRef.current = beats;

  const dVh = desktopRunwayVh ?? Math.max(1200, acts.length * 240);
  const mVh = mobileRunwayVh ?? Math.max(960, acts.length * 185);

  useEffect(() => {
    let rafId = 0;
    let smoothP = 0;
    let lastAppliedP = -1;
    let initialized = false;
    let cachedTop = 0;
    let cachedScrollable = 1;

    const measure = () => {
      const el = runwayRef.current;
      if (!el) return;
      const isDesktop = window.innerWidth >= 640;
      el.style.height = `${isDesktop ? dVh : mVh}vh`;
      cachedTop = el.offsetTop;
      cachedScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && runwayRef.current) {
      ro = new ResizeObserver(measure);
      ro.observe(runwayRef.current);
    }

    const applyBeatsToDom = (p: number) => {
      const list = beatsRef.current;
      for (let i = 0; i < list.length; i++) {
        const el = beatRefs.current[i];
        if (!el) continue;
        const { start, end } = list[i];
        const isFirst = i === 0;
        const isLast = i === list.length - 1;
        const span = Math.max(0.001, end - start);
        const enterEnd = start + span * 0.15;
        const exitStart = end - span * 0.15;

        const enter = isFirst ? 1 : smoothstep(start, enterEnd, p);
        const exit = isLast ? 0 : smoothstep(exitStart, end, p);
        const opacity = clamp01(enter * (1 - exit));

        if (opacity <= 0.004) {
          if (el.style.visibility !== 'hidden') {
            el.style.opacity = '0';
            el.style.visibility = 'hidden';
            el.style.pointerEvents = 'none';
          }
          continue;
        }

        if (el.style.visibility !== 'visible') el.style.visibility = 'visible';
        const local = clamp01((p - start) / span);
        const y = isFirst
          ? -local * 34
          : (1 - enter) * 42 - exit * 42 + (0.5 - local) * 14;

        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        el.style.pointerEvents = opacity > 0.38 ? 'auto' : 'none';
      }

      const cue = scrollCueRef.current;
      if (cue) {
        const cueOp = clamp01(1 - p / 0.045);
        cue.style.opacity = cueOp.toFixed(3);
        cue.style.visibility = cueOp <= 0.01 ? 'hidden' : 'visible';
      }
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      const target = clamp01((window.scrollY - cachedTop) / cachedScrollable);

      if (!initialized) {
        smoothP = target;
        initialized = true;
      } else {
        const diff = target - smoothP;
        // Weighted adaptive damping: silk-smooth on micro wheel ticks, responsive on fast flicks
        smoothP += Math.abs(diff) > 0.06 ? diff * 0.28 : diff * 0.14;
        if (Math.abs(target - smoothP) < 0.00012) smoothP = target;
      }

      progressRef.current = smoothP;
      if (Math.abs(smoothP - lastAppliedP) >= 0.00025 || lastAppliedP < 0) {
        lastAppliedP = smoothP;
        applyBeatsToDom(smoothP);
      }
    };

    tick();
    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [runwayRef, dVh, mVh]);

  return (
    <section
      id={id}
      ref={runwayRef}
      style={{ height: `${mVh}vh`, backgroundColor: bgHex }}
      className="relative w-full"
      aria-label={ariaLabel}
    >
      <div
        style={{ backgroundColor: bgHex }}
        className="sticky top-0 h-[100dvh] w-full overflow-hidden"
      >
        <CinemaStageEngine
          progressRef={progressRef}
          acts={acts}
          baseUrl={baseUrl}
          bgHex={bgHex}
          ariaLabel={ariaLabel}
        />

        {/* Static Apple theatrical vignette — guarantees high text contrast over bright frames */}
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'radial-gradient(ellipse at 50% 48%, rgba(6,6,8,0.14) 0%, rgba(6,6,8,0.54) 72%, rgba(6,6,8,0.84) 100%)',
          }}
        />

        {beats.map((beat, idx) => (
          <div
            key={`${beat.start}-${beat.end}-${idx}`}
            ref={(el) => {
              beatRefs.current[idx] = el;
            }}
            style={idx === 0 ? undefined : { opacity: 0, visibility: 'hidden' }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pb-12 pt-16 text-center will-change-[transform,opacity] sm:px-6"
          >
            {beat.content}
          </div>
        ))}

        {scrollCue && (
          <div
            ref={scrollCueRef}
            className="pointer-events-none absolute bottom-7 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap sm:bottom-10"
          >
            {scrollCue}
          </div>
        )}
      </div>
    </section>
  );
}
