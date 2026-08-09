"use client";

import { useRef } from "react";

import { STAGGER, batchReveal, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Typography";
import { testimonials } from "@/content/site";

const QUOTE_TEXT_SIZE: Record<string, string> = {
  lg: "text-2xl sm:text-3xl lg:text-4xl",
  md: "text-xl sm:text-2xl",
  sm: "text-lg sm:text-xl",
};

const POSITION: Record<number, string> = {
  0: "lg:col-span-7",
  1: "lg:col-span-4 lg:col-start-9 lg:mt-24 lg:text-right",
  2: "lg:col-span-6 lg:col-start-4 lg:mt-16",
};

/**
 * Editorial trust, not star ratings — a loose collage of quotes at three
 * different scales rather than three equal cards.
 *
 * Purpose:    borrow credibility from people who noticed the same restraint
 *             the site has been building toward — no five-star widgets.
 * Motion:     one batched reveal across the collage; each quote is set in
 *             its own type scale as its own small piece of print.
 * Transition: leads directly into the reservation call to action.
 */
export function Testimonials() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".testimonials-heading", { direction: "up", scroll: true });
    batchReveal(".testimonial-card", { direction: "up", stagger: STAGGER.base });
  }, { scope });

  return (
    <section ref={scope} className="relative overflow-hidden border-t border-paper/10 bg-charcoal py-32 sm:py-40">
      <Container width="wide">
        <Eyebrow className="testimonials-heading mb-16" jp="声">
          {testimonials.eyebrow}
        </Eyebrow>

        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-8">
          {testimonials.items.map((item, i) => (
            <figure key={item.author} className={`testimonial-card ${POSITION[i] ?? ""}`}>
              <span aria-hidden className="font-display text-5xl leading-none text-paper/15">
                “
              </span>
              <blockquote
                className={`mt-4 font-display font-medium leading-snug text-paper text-pretty ${QUOTE_TEXT_SIZE[item.size]}`}
              >
                {item.quote}
              </blockquote>
              <figcaption className="mt-6 font-sans text-[0.7rem] font-medium uppercase tracking-[0.22em] text-paper/50">
                {item.author} — {item.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
