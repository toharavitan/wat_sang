"use client";

import { useRef } from "react";

import { gsap, imageReveal, imageZoom, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { signature } from "@/content/site";

/**
 * The proof, in dishes — an editorial cascade, not a card grid.
 *
 * Purpose:    make the kitchen's range legible without ever feeling like a
 *             menu app — four pieces staged like a magazine spread.
 * Motion:     each frame opens with the signature clip-path wipe on its own
 *             scroll trigger (no batching — the stagger between them is the
 *             point), each carrying a slow independent zoom.
 * Transition: settles into the experience section's rationale.
 */
export function Signature() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".signature-heading", { direction: "up", scroll: true });

    const items = gsap.utils.toArray<HTMLElement>(".signature-item");
    items.forEach((item, i) => {
      const frame = item.querySelector<HTMLElement>(".signature-frame");
      if (frame) {
        imageReveal(frame, { direction: i % 2 === 0 ? "bottom" : "left", scroll: true });
        const canvas = frame.querySelector<HTMLElement>(".media-canvas");
        if (canvas) imageZoom(canvas, { from: 1, to: 1.13 });
      }
      const caption = item.querySelector<HTMLElement>(".signature-caption");
      if (caption) reveal(caption, { direction: "up", delay: 0.15, scroll: true });
    });
  }, { scope });

  return (
    <section id="creations" ref={scope} className="relative border-t border-paper/10 bg-charcoal py-32 sm:py-40">
      <Container width="wide">
        <div className="signature-heading max-w-xl">
          <Eyebrow>{signature.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {signature.headline}
          </h2>
          <p className="mt-6 font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
            {signature.body}
          </p>
        </div>

        {/* Asymmetric cascade: two loose pairs, each item offset from its neighbour. */}
        <div className="mt-24 grid grid-cols-1 gap-x-8 gap-y-20 lg:grid-cols-12">
          {signature.items.map((item, i) => (
            <article
              key={item.index}
              className={`signature-item relative ${
                i === 0
                  ? "lg:col-span-7"
                  : i === 1
                    ? "lg:col-span-5 lg:col-start-8 lg:mt-28"
                    : i === 2
                      ? "lg:col-span-5 lg:mt-8"
                      : "lg:col-span-6 lg:col-start-7 lg:mt-32"
              }`}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -left-2 -top-10 z-0 select-none font-display leading-none text-transparent sm:-top-14"
                style={{
                  fontSize: "clamp(3rem, 6vw, 4.5rem)",
                  WebkitTextStroke: "1px color-mix(in srgb, var(--color-paper) 16%, transparent)",
                }}
              >
                {item.index}
              </span>

              <div className="signature-frame relative z-10">
                <PlaceholderImage
                  label={item.image}
                  src={item.src}
                  aspect={i === 0 ? "aspect-[4/5]" : i === 3 ? "aspect-[5/4]" : "aspect-square"}
                  tone="panel"
                />
              </div>

              <div className={`signature-caption relative z-10 mt-6 max-w-xs ${i % 2 === 1 ? "lg:ml-auto lg:text-right" : ""}`}>
                <h3 className="font-display text-2xl font-medium text-paper">{item.name}</h3>
                <p className="mt-2 font-sans text-sm font-light leading-relaxed text-paper-dim text-pretty">
                  {item.note}
                </p>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
