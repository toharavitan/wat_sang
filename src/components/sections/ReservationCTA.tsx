"use client";

import { useRef } from "react";

import { DURATION, EASING, STAGGER, imageReveal, imageZoom, textReveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Button } from "@/components/ui/Button";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { links, reservation } from "@/content/site";

/**
 * The conversion moment — a clean split, not a text-over-image hero.
 *
 * Purpose:    the single ask on the page, made only once the case has been
 *             built — deliberately the plainest composition on the site, so
 *             it reads as a full stop rather than another cinematic beat.
 * Motion:     the photograph opens with the signature wipe and carries a
 *             slow zoom; the headline on the other half splits by word.
 * Transition: none — this is the destination the scroll built toward.
 */
export function ReservationCTA() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    const cleanup = textReveal(".reservation-headline", {
      split: "words",
      duration: DURATION.slow,
      stagger: STAGGER.base,
      ease: EASING.dramatic,
      scroll: true,
    });

    imageReveal(".reservation-frame", { direction: "left", scroll: true });
    imageZoom(".reservation-canvas", { from: 1, to: 1.1 });

    return cleanup;
  }, { scope });

  return (
    <section id="reservation" ref={scope} className="relative border-t border-paper/10 bg-charcoal">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="reservation-frame relative aspect-[4/5] lg:aspect-auto lg:min-h-[80vh]">
          <PlaceholderImage
            label={reservation.image}
            src={reservation.src}
            aspect="aspect-auto"
            tone="wood"
            className="absolute inset-0 h-full"
            canvasClassName="reservation-canvas"
          />
        </div>

        <div className="flex items-center px-6 py-20 sm:px-10 lg:px-16 lg:py-0">
          <div className="max-w-md">
            <Eyebrow jp="ご予約">{reservation.eyebrow}</Eyebrow>

            <h2 className="reservation-headline mt-8 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
              {reservation.headline}
            </h2>

            <p data-reveal className="mt-6 font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
              {reservation.body}
            </p>

            <div data-reveal className="mt-10">
              <Button href={links.reservation} target="_blank" rel="noopener noreferrer">
                {reservation.action}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
