"use client";

import { useMemo, useRef, useState } from "react";

import { STAGGER, gsap, imageZoom, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { gallery } from "@/content/site";

type Category = (typeof gallery.categories)[number];

/**
 * The gallery proper.
 *
 * Purpose:    let a visitor browse the room, the plate, and the counter at
 *             their own pace — depth over a single hero image.
 * Motion:     switching a tab re-triggers a tight staggered entrance on the
 *             filtered set (immediate, not scroll-linked — the click itself
 *             is the cue); each frame carries a slow independent zoom.
 * Transition: none — this page is the destination.
 */
export function GalleryGrid() {
  const scope = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<Category>("All");

  const items = useMemo(
    () =>
      active === "All"
        ? gallery.images
        : gallery.images.filter((image) => image.category === active),
    [active],
  );

  useGSAPAnimation(
    () => {
      reveal(".gallery-frame", { direction: "up", stagger: STAGGER.tight });

      const canvases = gsap.utils.toArray<HTMLElement>(".gallery-canvas");
      canvases.forEach((canvas) => imageZoom(canvas, { from: 1, to: 1.12 }));
    },
    { scope, dependencies: [active] },
  );

  return (
    <section className="relative border-t border-paper/10 bg-charcoal pb-32">
      <Container width="wide">
        <div className="flex flex-wrap gap-x-8 gap-y-3 border-b border-paper/10 pb-6">
          {gallery.categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActive(category)}
              aria-pressed={active === category}
              className={`-my-2 cursor-pointer border-b py-2 font-sans text-[0.72rem] font-medium uppercase tracking-[0.22em] transition-colors duration-300 ${
                active === category ? "border-paper text-paper" : "border-transparent text-paper/50 hover:text-paper"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* True masonry via CSS columns — each frame keeps its own aspect
            ratio and flows into the shortest column, unlike a fixed grid. */}
        <div ref={scope} className="mt-12 columns-2 gap-4 sm:columns-3 sm:gap-6 lg:columns-4">
          {items.map((image) => (
            <div key={image.label} className="gallery-frame group mb-4 break-inside-avoid overflow-hidden sm:mb-6">
              <PlaceholderImage
                label={image.label}
                src={image.src}
                aspect={image.aspect}
                tone="panel"
                canvasClassName="gallery-canvas transition-transform duration-500"
                className="transition-transform duration-500 group-hover:-translate-y-1"
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
