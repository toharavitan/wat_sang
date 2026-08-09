"use client";

import { useRef } from "react";
import Image from "next/image";

import {
  DURATION,
  EASING,
  STAGGER,
  createScrollAnimation,
  fadeIn,
  gsap,
  parallax,
  prefersReducedMotion,
  textReveal,
  useGSAPAnimation,
} from "@leadstrikes/motion-engine";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { hero, links, media } from "@/content/site";

/**
 * The opening move.
 *
 * Purpose:    the first impression — should feel expensive before a single
 *             word is read.
 * Motion:     headline reveals character by character behind a mask; the
 *             backdrop, a single drifting Japanese glyph, and a blossom
 *             branch behind the headline move at different parallax rates
 *             for quiet depth, not spectacle. The backdrop photo also sways
 *             a few degrees as the guest scrolls through the section —
 *             scrubbed to scroll position via `createScrollAnimation` (the
 *             engine's raw ScrollTrigger escape hatch), not autoplaying on
 *             its own. Deliberately a *sway*, not a full spin: a continuous
 *             360° rotation needs the oversized safety layer to cover a
 *             corner-to-corner sweep, and how much scale that requires
 *             depends on the viewport's own aspect ratio — comfortable on a
 *             typical phone/laptop, but a wide short browser window needs
 *             enough extra scale that the photo degenerates into an
 *             unrecognizable ingredient close-up. A small sway needs only a
 *             trivial safety margin at any aspect ratio, so `scale-[1.3]`
 *             covers it everywhere without sacrificing how legible the roll
 *             is. The gradient overlay is a little darker than a typical
 *             hero scrim for the same reason — extra safety margin, and a
 *             calmer backdrop for the blossom branch to sit against.
 * Transition: the scroll hint hands off into the pinned craft narrative.
 */
export function Hero() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    const cleanup = textReveal(".hero-title", {
      split: "chars",
      duration: DURATION.reveal,
      stagger: STAGGER.tight,
      ease: EASING.dramatic,
    });

    fadeIn(".hero-meta", {
      duration: DURATION.slow,
      delay: 0.9,
      stagger: STAGGER.base,
    });

    parallax(".hero-bg-canvas", { speed: 0.18 });
    parallax(".hero-glyph", { speed: 0.32, axis: "x" });
    parallax(".hero-sakura", { speed: 0.24 });

    if (!prefersReducedMotion()) {
      const sway = gsap.fromTo(
        ".hero-bg-canvas",
        { rotation: -6 },
        { rotation: 6, ease: "none" },
      );
      createScrollAnimation({
        trigger: scope,
        animation: sway,
        start: "top top",
        end: "bottom top",
        scrub: true,
      });
    }

    return cleanup;
  }, { scope });

  return (
    <section
      id="hero"
      ref={scope}
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-charcoal pt-24"
    >
      <PlaceholderImage
        label={hero.image}
        src={hero.src}
        priority
        aspect="aspect-auto"
        tone="charcoal"
        className="absolute inset-0"
        canvasClassName="hero-bg-canvas scale-[1.3]"
      />
      <div
        aria-hidden
        className="absolute inset-0 z-[5] bg-gradient-to-t from-charcoal via-charcoal/85 to-charcoal/55"
      />
      <span
        aria-hidden
        className="hero-glyph pointer-events-none absolute right-[8%] top-[18%] z-[6] font-jp text-[10rem] leading-none text-paper/[0.06] sm:text-[16rem]"
      >
        寿
      </span>

      {/* A branch of blossoms directly behind the headline on the left. The
          source was shot on black; the black is now real alpha (derived from
          pixel brightness, not a blend-mode trick), so it composites cleanly
          over the photo backdrop instead of leaving a tinted rectangle. A
          single-gradient mask feathers the far (bottom-right) corner as a
          safety net on top of the exact-token fix above — deliberately one
          gradient, not two composited layers, since cross-browser support
          for compositing multiple mask layers is inconsistent enough to
          risk over-clipping the branch instead of helping it. */}
      <Image
        src={media.sakura}
        alt=""
        aria-hidden
        width={880}
        height={1168}
        className="hero-sakura pointer-events-none absolute -left-[10%] top-0 z-[10] h-auto w-[85%] max-w-[640px] sm:-left-[4%] sm:top-[-4%] sm:w-[62%]"
        style={{
          maskImage: "linear-gradient(135deg, black 75%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(135deg, black 75%, transparent 100%)",
        }}
      />

      <Container width="wide" className="relative z-20">
        <p
          data-reveal
          className="hero-meta font-sans text-[0.72rem] font-medium uppercase tracking-[0.32em] text-gold"
        >
          {hero.eyebrow}
        </p>

        <h1 className="hero-title mt-8 font-display text-[length:var(--text-display)] font-medium leading-[0.96] tracking-tight text-paper">
          {hero.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>

        <div className="mt-10 flex flex-col items-start gap-8 sm:flex-row sm:items-end sm:justify-between">
          <p
            data-reveal
            className="hero-meta max-w-md font-sans text-base font-light leading-relaxed text-paper-dim text-pretty"
          >
            {hero.subtitle}
          </p>

          <span className="hero-meta">
            <Button href={links.reservation} target="_blank" rel="noopener noreferrer">
              {hero.cta}
            </Button>
          </span>
        </div>
      </Container>

      <div
        data-reveal
        className="hero-meta absolute inset-x-0 bottom-10 z-20 flex items-center justify-between px-6 sm:px-10"
      >
        <span className="font-sans text-[0.65rem] uppercase tracking-[0.3em] text-paper/40">
          {hero.coordinates}
        </span>
        <span className="hidden items-center gap-3 font-sans text-[0.65rem] uppercase tracking-[0.3em] text-paper/40 sm:flex">
          <span aria-hidden className="h-8 w-px bg-paper/25" />
          {hero.scrollHint}
        </span>
      </div>
    </section>
  );
}
