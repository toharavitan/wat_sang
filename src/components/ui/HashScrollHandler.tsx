"use client";

import { useEffect } from "react";

import { useScrollTo } from "@leadstrikes/motion-engine";

/**
 * Finishes the scroll for links like `/#craft` that arrive from another
 * route (e.g. the nav's "Craft" link, clicked from `/gallery`). The page
 * transition resets scroll position on mount, so this waits a beat before
 * handing off to Lenis.
 */
export function HashScrollHandler() {
  const scrollTo = useScrollTo();

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;

    const id = window.setTimeout(() => scrollTo(hash), 150);
    return () => window.clearTimeout(id);
  }, [scrollTo]);

  return null;
}
