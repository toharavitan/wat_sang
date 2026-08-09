"use client";

import { useRef } from "react";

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
import { hero, links } from "@/content/site";

/**
 * The opening move.
 *
 * Purpose:    the first impression — should feel expensive before a single
 *             word is read.
 * Motion:     headline reveals character by character behind a mask; the
 *             backdrop and a single drifting Japanese glyph move at
 *             different parallax rates for quiet depth, not spectacle. The
 *             backdrop photo also turns a full 360° as the guest scrolls
 *             through the section — scrubbed to scroll position via
 *             `createScrollAnimation` (the engine's raw ScrollTrigger escape
 *             hatch), not autoplaying on its own. It's pre-scaled well past
 *             its frame (`scale-[1.8]`, set in CSS so there's no load-in
 *             jump) so the rotation never exposes a corner — same charcoal
 *             either way even if it did, since the photo's own background
 *             is near-black.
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

    if (!prefersReducedMotion()) {
      const spin = gsap.to(".hero-bg-canvas", { rotation: 360, ease: "none" });
      createScrollAnimation({
        trigger: scope,
        animation: spin,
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
        canvasClassName="hero-bg-canvas scale-[1.8]"
      />
      <div
        aria-hidden
        className="absolute inset-0 z-[5] bg-gradient-to-t from-charcoal via-charcoal/75 to-charcoal/35"
      />
      <span
        aria-hidden
        className="hero-glyph pointer-events-none absolute right-[8%] top-[18%] z-[6] font-jp text-[10rem] leading-none text-paper/[0.06] sm:text-[16rem]"
      >
        寿
      </span>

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
