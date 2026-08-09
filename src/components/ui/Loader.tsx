"use client";

import { useRef, useState } from "react";

import { DURATION, EASING, gsap, prefersReducedMotion, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { SiteLogo } from "./SiteLogo";

/**
 * Opening sequence, not a spinner: the real mark settles in, a single
 * hairline fills left to right, then the whole overlay dissolves into the
 * hero. Skipped outright under reduced motion.
 */
export function Loader() {
  const scope = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useGSAPAnimation(() => {
    if (prefersReducedMotion()) {
      setVisible(false);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => setVisible(false),
    });

    tl.fromTo(
      ".loader-mark",
      { opacity: 0, scale: 1.15 },
      { opacity: 1, scale: 1, duration: DURATION.slow, ease: EASING.premium },
    )
      .fromTo(
        ".loader-progress",
        { scaleX: 0 },
        { scaleX: 1, duration: DURATION.slow, ease: EASING.none },
        "-=0.6",
      )
      .to(scope.current, { autoAlpha: 0, duration: DURATION.base, ease: EASING.soft }, "+=0.25");
  }, { scope });

  if (!visible) return null;

  return (
    <div
      ref={scope}
      aria-hidden
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-8 bg-charcoal"
    >
      <div className="loader-mark">
        <SiteLogo className="h-12 w-32 sm:h-14 sm:w-40" />
      </div>
      <span className="relative h-px w-40 overflow-hidden bg-paper/15">
        <span
          className="loader-progress absolute inset-y-0 left-0 w-full origin-left bg-paper"
          style={{ transform: "scaleX(0)" }}
        />
      </span>
    </div>
  );
}
