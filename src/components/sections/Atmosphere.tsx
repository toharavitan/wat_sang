"use client";

import { useRef } from "react";

import { TransitionLink, gsap, parallax, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { atmosphere } from "@/content/site";

/**
 * The room, felt — a collage, not a gallery grid.
 *
 * Purpose:    let the space itself sell the evening — depth and stillness
 *             rather than a literal walkthrough.
 * Motion:     on desktop the four frames overlap at different depths and
 *             drift at different parallax rates, so the composition reads
 *             as layered space rather than a flat wall of photos. Below the
 *             breakpoint where overlap gets cramped, the same four frames
 *             fall back to a simple stack.
 * Transition: settles into the menu preview, ready to make a choice.
 */
export function Atmosphere() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".atmosphere-heading", { direction: "up", scroll: true });

    const frames = gsap.utils.toArray<HTMLElement>(".atmosphere-frame");
    frames.forEach((frame, i) => {
      reveal(frame, { direction: "up", delay: i * 0.06, scroll: true });
      const canvas = frame.querySelector<HTMLElement>(".media-canvas");
      const speed = Number(frame.dataset.speed ?? 0.2);
      if (canvas) parallax(canvas, { speed });
    });
  }, { scope });

  const [interior, guests, details, cocktail] = atmosphere.images;

  return (
    <section id="atmosphere" ref={scope} className="relative border-t border-paper/10 bg-charcoal py-32 sm:py-40">
      <Container width="wide">
        <div className="atmosphere-heading max-w-2xl">
          <Eyebrow jp="空間">{atmosphere.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {atmosphere.headline}
          </h2>
          <p className="mt-6 font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
            {atmosphere.body}
          </p>
          <TransitionLink
            href="/gallery"
            className="group mt-6 inline-flex items-center gap-3 font-sans text-[0.72rem] font-medium uppercase tracking-[0.26em] text-paper transition-colors duration-300 hover:text-paper-dim"
          >
            {atmosphere.cta}
            <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </TransitionLink>
        </div>

        {/* Mobile / tablet: a simple stack — overlap only reads at width. */}
        <div className="mt-16 flex flex-col gap-6 lg:hidden">
          {atmosphere.images.map((image) => (
            <div key={image.label} data-speed={image.speed} className="atmosphere-frame overflow-hidden">
              <PlaceholderImage label={image.label} src={image.src} aspect={image.aspect} tone="panel" />
            </div>
          ))}
        </div>

        {/* Desktop: overlapping collage at four depths. */}
        <div className="relative mt-24 hidden lg:block" style={{ aspectRatio: "16 / 9" }}>
          <div
            data-speed={interior.speed}
            className="atmosphere-frame absolute left-0 top-0 z-0 w-[60%] overflow-hidden"
          >
            <PlaceholderImage label={interior.label} src={interior.src} aspect="aspect-[4/3]" tone="panel" />
          </div>

          <div
            data-speed={guests.speed}
            className="atmosphere-frame absolute right-0 top-[6%] z-10 w-[36%] overflow-hidden shadow-[0_0_0_10px_var(--color-charcoal)]"
          >
            <PlaceholderImage label={guests.label} src={guests.src} aspect="aspect-[3/4]" tone="panel" />
          </div>

          <div
            data-speed={details.speed}
            className="atmosphere-frame absolute bottom-0 left-[16%] z-20 w-[26%] overflow-hidden shadow-[0_0_0_10px_var(--color-charcoal)]"
          >
            <PlaceholderImage label={details.label} src={details.src} aspect="aspect-square" tone="panel" />
          </div>

          <div
            data-speed={cocktail.speed}
            className="atmosphere-frame absolute bottom-[-6%] right-[8%] z-10 w-[24%] overflow-hidden shadow-[0_0_0_10px_var(--color-charcoal)]"
          >
            <PlaceholderImage label={cocktail.label} src={cocktail.src} aspect="aspect-[3/4]" tone="panel" />
          </div>
        </div>
      </Container>
    </section>
  );
}
