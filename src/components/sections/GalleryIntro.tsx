"use client";

import { useRef } from "react";

import { parallax, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Typography";
import { gallery } from "@/content/site";

/**
 * The gallery's own quiet opening — no hero video, just a headline and a
 * single drifting glyph, so the photography that follows does the talking.
 */
export function GalleryIntro() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".gallery-intro-copy", { direction: "up", stagger: 0.08 });
    parallax(".gallery-intro-glyph", { speed: 0.3, axis: "x" });
  }, { scope });

  return (
    <section ref={scope} className="relative overflow-hidden bg-charcoal pt-40 pb-20">
      <span
        aria-hidden
        className="gallery-intro-glyph pointer-events-none absolute -right-10 top-8 font-jp text-[12rem] leading-none text-paper/[0.05] sm:text-[18rem]"
      >
        画
      </span>

      <Container width="wide" className="relative">
        <Eyebrow className="gallery-intro-copy" jp={gallery.jp}>
          {gallery.eyebrow}
        </Eyebrow>
        <h1 className="gallery-intro-copy mt-6 max-w-3xl font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
          {gallery.headline}
        </h1>
        <p className="gallery-intro-copy mt-6 max-w-md font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
          {gallery.body}
        </p>
      </Container>
    </section>
  );
}
