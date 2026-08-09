"use client";

import { useRef } from "react";

import { STAGGER, batchReveal, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { ICONS } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/Typography";
import { experience } from "@/content/site";

/**
 * The rationale — an index, not an icon grid.
 *
 * Purpose:    answer "why here" plainly, without illustration or spectacle —
 *             four facts, read in sequence rather than scanned as tiles.
 * Motion:     one batched reveal down the list; each row's icon warms on
 *             hover — the only interaction this section needs.
 * Transition: leads into the chef's story, which puts a face to the claims.
 */
export function Experience() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".experience-heading", { direction: "up", scroll: true });
    batchReveal(".experience-item", { direction: "up", stagger: STAGGER.base });
  }, { scope });

  return (
    <section ref={scope} className="relative border-t border-paper/10 bg-charcoal-soft py-32 sm:py-40">
      <Container width="wide">
        <div className="experience-heading max-w-xl">
          <Eyebrow jp="真髄">{experience.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {experience.headline}
          </h2>
        </div>

        <div className="mt-16 border-t border-paper/10">
          {experience.items.map((item, i) => {
            const Icon = ICONS[item.icon as keyof typeof ICONS];
            return (
              <div
                key={item.name}
                className={`experience-item group grid grid-cols-1 gap-4 border-b border-paper/10 py-9 sm:grid-cols-12 sm:items-baseline sm:gap-8 ${
                  i % 2 === 1 ? "sm:pl-14" : ""
                }`}
              >
                <div className="flex items-center gap-4 sm:col-span-5">
                  <Icon className="h-6 w-6 shrink-0 text-paper/50 transition-colors duration-500 group-hover:text-paper" />
                  <h3 className="font-display text-2xl font-medium text-paper sm:text-3xl">{item.name}</h3>
                </div>

                <p className="font-sans text-sm font-light leading-relaxed text-paper-dim text-pretty sm:col-span-5 sm:col-start-7">
                  {item.description}
                </p>

                <span className="hidden font-display text-xs tracking-[0.2em] text-paper/25 sm:col-span-1 sm:col-start-12 sm:text-right">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
