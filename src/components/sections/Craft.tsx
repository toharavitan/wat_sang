"use client";

import { useRef } from "react";

import { gsap, imageReveal, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { craft } from "@/content/site";

/**
 * The philosophy.
 *
 * Purpose:    establish craftsmanship and restraint before any dish is shown
 *             — the case for why this counter deserves attention.
 * Motion:     each block's photograph opens with a clip-path wipe, alternating
 *             edge per row, while the copy beside it rises independently.
 * Transition: settles into the signature creations grid below.
 */
export function Craft() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".craft-heading", { direction: "up", scroll: true });

    const blocks = gsap.utils.toArray<HTMLElement>(".craft-block");
    blocks.forEach((block, i) => {
      const frame = block.querySelector<HTMLElement>(".craft-frame");
      if (frame) {
        imageReveal(frame, {
          direction: i % 2 === 0 ? "bottom" : "top",
          scroll: true,
        });
      }

      const copy = block.querySelector<HTMLElement>(".craft-copy");
      if (copy) reveal(copy, { direction: "up", scroll: true });
    });
  }, { scope });

  return (
    <section id="craft" ref={scope} className="relative bg-charcoal py-32">
      <Container width="wide">
        <div className="craft-heading max-w-2xl">
          <Eyebrow jp="芸術">{craft.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {craft.headline}
          </h2>
        </div>

        <div className="mt-20 flex flex-col gap-24">
          {craft.blocks.map((block, i) => (
            <div
              key={block.index}
              className={`craft-block grid grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-20 ${
                i % 2 === 1 ? "md:[direction:rtl]" : ""
              }`}
            >
              <div className="craft-frame">
                <PlaceholderImage
                  label={block.image}
                  src={block.poster ?? block.src}
                  videoSrc={block.video}
                  aspect={block.aspect}
                  tone="wood"
                />
              </div>

              <div className="craft-copy md:[direction:ltr]">
                <span className="font-jp text-3xl text-gold-dim">{block.jp}</span>
                <h3 className="mt-4 font-display text-[length:var(--text-title)] font-medium text-paper">
                  {block.title}
                </h3>
                <p className="mt-5 max-w-md font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
                  {block.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
