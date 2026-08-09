"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import {
  DURATION,
  EASING,
  gsap,
  getLenis,
  prefersReducedMotion,
  useGSAPAnimation,
  useLenisScroll,
  usePageScrollProgress,
  useScrollTo,
} from "@leadstrikes/motion-engine";

import { sushiScrollbar } from "@/content/site";

const TILT_MAX = 7;
const TILT_IDLE_MS = 140;

/**
 * The sushi *is* the scrollbar — not a decoration next to one. A single
 * piece rides a near-invisible track at a position that always equals
 * global scroll progress, and its own artwork swaps between the 6 sprites
 * derived from the nigiri segmentation document as the guest passes each
 * page landmark, so the piece itself carries "which chapter am I in."
 *
 * Movement: `usePageScrollProgress` reports progress through a ref/callback
 * (never React state per frame — this is the engine's own scroll source of
 * truth, not a second scroll system). The callback only feeds two
 * `gsap.quickTo` setters (position, velocity-tilt), which is what gives the
 * piece its physical, settling follow rather than a 1:1 snap. Chapter
 * membership is the one thing that *does* go through React state, because
 * it changes rarely (a handful of times per full scroll, not every frame).
 *
 * Interaction: dragging or clicking the track calls the same `useScrollTo`
 * (Lenis-backed) hook every nav link on the site already uses — there is no
 * parallel scroll implementation, just another caller of the existing one.
 */
export function SushiScrollbar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLButtonElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [markerTops, setMarkerTops] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  const activeIndexRef = useRef(0);
  const offsetsRef = useRef<number[]>([]);
  const reducedMotionRef = useRef(false);
  const yToRef = useRef<((value: number) => void) | null>(null);
  const tiltToRef = useRef<((value: number) => void) | null>(null);
  const tiltIdleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollTo = useScrollTo();

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const trackHeight = track.clientHeight;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const landmarks = sushiScrollbar.map((chapter) => document.getElementById(chapter.landmark));
    const allFound = landmarks.every(Boolean);

    // Landmark ids only exist on the home page. Elsewhere (e.g. /gallery)
    // the indicator still works as a plain progress bar via an even split,
    // rather than silently collapsing every chapter to offset 0.
    const offsets = allFound
      ? landmarks.map((el) => el!.offsetTop)
      : sushiScrollbar.map((_, i) => (i / sushiScrollbar.length) * maxScroll);

    offsetsRef.current = offsets;
    setMarkerTops(offsets.map((offset) => (offset / maxScroll) * trackHeight));
  }, []);

  // One-time setup: quickTo setters for the physical follow + tilt, plus the
  // initial landmark measurement. Runs once — this is engine wiring, not a
  // per-frame effect.
  useGSAPAnimation(() => {
    reducedMotionRef.current = prefersReducedMotion();
    if (thumbRef.current) {
      yToRef.current = reducedMotionRef.current
        ? (value: number) => gsap.set(thumbRef.current, { y: value })
        : gsap.quickTo(thumbRef.current, "y", { duration: 0.45, ease: "power3" });

      tiltToRef.current = reducedMotionRef.current
        ? null
        : gsap.quickTo(thumbRef.current, "rotation", { duration: 0.3, ease: "power2" });
    }

    measure();
    setReady(true);

    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, { scope: trackRef });

  // Global scroll progress → thumb position + active chapter. Arrives via a
  // ref-backed callback (not React state), matching the engine's own
  // "report through a ref" contract for scroll progress.
  usePageScrollProgress((progress) => {
    const track = trackRef.current;
    if (!track) return;

    yToRef.current?.(progress * track.clientHeight);

    const scrollY = window.scrollY;
    const lead = window.innerHeight * 0.3;
    const offsets = offsetsRef.current;
    let index = 0;
    for (let i = offsets.length - 1; i >= 0; i -= 1) {
      if (scrollY >= offsets[i] - lead) {
        index = i;
        break;
      }
    }

    if (index !== activeIndexRef.current) {
      activeIndexRef.current = index;
      setActiveIndex(index);
    }
  });

  // Velocity-driven tilt: a whisper of lean under fast scroll, settling back
  // to level shortly after motion stops. `useLenisScroll` only fires while
  // Lenis is actively animating, so an idle timer (not a second rAF loop)
  // resets the tilt once those callbacks stop arriving.
  useLenisScroll(
    useCallback((lenis) => {
      if (!tiltToRef.current) return;
      const tilt = gsap.utils.clamp(-TILT_MAX, TILT_MAX, lenis.velocity * 0.6);
      tiltToRef.current(tilt);

      if (tiltIdleTimer.current) clearTimeout(tiltIdleTimer.current);
      tiltIdleTimer.current = setTimeout(() => tiltToRef.current?.(0), TILT_IDLE_MS);
    }, []),
  );

  useEffect(() => {
    return () => {
      if (tiltIdleTimer.current) clearTimeout(tiltIdleTimer.current);
    };
  }, []);

  // A quiet settle-in whenever the active chapter changes, not a hard swap —
  // the sprite itself already changed via the `src` below by the time this
  // runs, so this is purely the "arriving" motion.
  useGSAPAnimation(
    () => {
      if (!imgRef.current) return;
      gsap.fromTo(
        imgRef.current,
        { opacity: 0.35, scale: 0.9 },
        { opacity: 1, scale: 1, duration: DURATION.fast, ease: EASING.soft },
      );
    },
    { scope: imgRef, dependencies: [activeIndex] },
  );

  const progressFromClientY = useCallback((clientY: number) => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    return gsap.utils.clamp(0, 1, (clientY - rect.top) / rect.height);
  }, []);

  const jumpTo = useCallback(
    (progress: number, immediate: boolean) => {
      const lenis = getLenis();
      const maxScroll = lenis?.limit ?? document.documentElement.scrollHeight - window.innerHeight;
      scrollTo(progress * maxScroll, { immediate });
    },
    [scrollTo],
  );

  // Drag state lives in a ref, and the window listeners are attached exactly
  // once for the component's lifetime — not per pointerdown. A dynamically
  // added/removed listener pair that only tears down on "pointerup" leaks if
  // that event is ever replaced by "pointercancel" (touch scroll-gesture
  // takeover, multi-touch, etc.), and a leaked `pointermove` listener would
  // hijack scroll on every subsequent mouse/touch movement anywhere on the
  // page — this is deliberately built so there is nothing to leak.
  const draggingRef = useRef(false);

  useEffect(() => {
    function onMove(event: PointerEvent) {
      if (!draggingRef.current) return;
      jumpTo(progressFromClientY(event.clientY), true);
    }
    function endDrag() {
      draggingRef.current = false;
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [jumpTo, progressFromClientY]);

  function onThumbPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    draggingRef.current = true;
    thumbRef.current?.setPointerCapture(event.pointerId);
  }

  function onTrackClick(event: React.MouseEvent<HTMLDivElement>) {
    jumpTo(progressFromClientY(event.clientY), false);
  }

  function onTrackKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = window.innerHeight * 0.5;
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault();
      scrollTo(window.scrollY + step);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault();
      scrollTo(window.scrollY - step);
    } else if (event.key === "Home") {
      event.preventDefault();
      scrollTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      scrollTo(document.documentElement.scrollHeight);
    }
  }

  const active = sushiScrollbar[activeIndex];

  return (
    <div
      aria-hidden={false}
      className="pointer-events-none fixed right-2 top-1/2 z-30 -translate-y-1/2 sm:right-5 lg:right-9"
    >
      <div
        ref={trackRef}
        onClick={onTrackClick}
        onKeyDown={onTrackKeyDown}
        tabIndex={0}
        role="slider"
        aria-label="Scroll position"
        aria-valuemin={0}
        aria-valuemax={sushiScrollbar.length - 1}
        aria-valuenow={activeIndex}
        aria-valuetext={active.label}
        className={`pointer-events-auto relative h-[50vh] w-6 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 sm:h-[58vh] sm:w-8 lg:h-[68vh] ${
          ready ? "" : "opacity-0"
        } transition-opacity duration-500`}
      >
        <span
          aria-hidden
          className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-paper/10"
        />

        {/* Chapter markers — fixed, dim, subtle. Hidden below `lg` so the
            compact mobile-adjacent layout only shows the single active piece. */}
        {markerTops.map((top, i) =>
          i === activeIndex ? null : (
            <span
              key={sushiScrollbar[i].landmark}
              aria-hidden
              className="absolute left-1/2 hidden h-3 w-3 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full opacity-35 grayscale lg:block"
              style={{ top }}
            >
              <Image src={sushiScrollbar[i].sprite} alt="" fill className="object-cover" sizes="12px" />
            </span>
          ),
        )}

        <div className="absolute left-1/2 top-0 -translate-x-1/2">
          <button
            ref={thumbRef}
            type="button"
            onPointerDown={onThumbPointerDown}
            onClick={(event) => event.stopPropagation()}
            aria-label={`Currently at ${active.label} — drag to scroll`}
            className="touch-none relative flex h-9 w-9 cursor-grab items-center justify-center rounded-full active:cursor-grabbing sm:h-12 sm:w-12 lg:h-14 lg:w-14"
            style={{ filter: "drop-shadow(0 0 10px color-mix(in srgb, var(--color-gold) 45%, transparent))" }}
          >
            <Image
              ref={imgRef}
              src={active.sprite}
              alt={`${active.title} — ${active.label} section`}
              width={112}
              height={112}
              className="h-full w-full object-contain"
              priority
            />
          </button>
        </div>
      </div>
    </div>
  );
}
