"use client";

import { useRef } from "react";

import { imageReveal, reveal, textReveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { chefStory } from "@/content/site";

/**
 * The face behind the counter.
 *
 * Purpose:    magazine-style profile that turns technique into a person —
 *             trust built through a story, not a credentials list.
 * Motion:     the portrait — small, rounded, softly glowing — opens with the
 *             signature clip-path wipe alongside the copy, not behind it.
 * Transition: hands off into the restaurant's physical atmosphere.
 */
export function ChefStory() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".chef-heading", { direction: "up", scroll: true });

    const cleanup = textReveal(".chef-quote", {
      split: "lines",
      scroll: true,
    });

    imageReveal(".chef-frame", { direction: "bottom", scroll: true });
    reveal(".chef-copy", { direction: "up", scroll: true });

    return cleanup;
  }, { scope });

  return (
    <section ref={scope} className="relative border-t border-paper/10 bg-charcoal py-32 sm:py-40">
      <Container width="wide">
        <div className="chef-heading max-w-2xl">
          <Eyebrow jp="料理長">{chefStory.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {chefStory.headline}
          </h2>
        </div>

        <div className="mt-16 flex flex-col items-start gap-10 sm:mt-20 sm:flex-row sm:items-center sm:gap-14 lg:gap-20">
          <div className="chef-frame glow-pulse w-40 shrink-0 overflow-hidden rounded-[1.5rem] sm:w-48 lg:w-56">
            <PlaceholderImage
              label={chefStory.image}
              src={chefStory.src}
              aspect="aspect-square"
              tone="wood"
              className="rounded-[1.5rem]"
            />
          </div>

          <div className="chef-copy max-w-xl">
            <blockquote className="chef-quote border-l border-paper/25 pl-6 font-display text-2xl font-medium italic leading-snug text-paper">
              {chefStory.quote}
            </blockquote>

            <p className="mt-8 max-w-lg font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
              {chefStory.body}
            </p>

            <p className="mt-6 font-sans text-[0.72rem] font-medium uppercase tracking-[0.24em] text-paper/50">
              {chefStory.name} — {chefStory.title}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
