"use client";

import { useRef } from "react";

import { STAGGER, batchReveal, imageReveal, imageZoom, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";

import { Container } from "@/components/ui/Container";
import { MenuViewerButton } from "@/components/ui/MenuViewerButton";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { links, menuPreview } from "@/content/site";

/**
 * The invitation, not the inventory.
 *
 * Purpose:    enough structure to orient a first-time guest, not enough to
 *             replace the conversation with the chef.
 * Motion:     the category list reveals row by row; the companion photograph
 *             opens with the signature wipe and carries a slow zoom of its
 *             own — the two halves move independently.
 * Transition: the CTA pair is the only exit from this section — toward the
 *             menu itself.
 */
export function MenuPreview() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".menu-heading", { direction: "up", scroll: true });
    batchReveal(".menu-row", { direction: "up", stagger: STAGGER.base });
    imageReveal(".menu-frame", { direction: "bottom", scroll: true });
    imageZoom(".menu-canvas", { from: 1, to: 1.12 });
  }, { scope });

  return (
    <section id="menu" ref={scope} className="relative border-t border-paper/10 bg-charcoal-soft py-32 sm:py-40">
      <Container width="wide">
        <div className="menu-heading max-w-xl">
          <Eyebrow jp="お品書き">{menuPreview.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {menuPreview.headline}
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="border-t border-paper/10 lg:col-span-7">
            {menuPreview.categories.map((category) => (
              <div key={category.index} className="menu-row group border-b border-paper/10 py-8">
                <div className="flex items-baseline gap-6">
                  <span className="font-display text-sm text-paper/30">{category.index}</span>
                  <h3 className="font-display text-2xl font-medium text-paper sm:text-3xl">{category.name}</h3>
                </div>
                <p className="mt-3 max-w-md pl-[2.75rem] font-sans text-sm font-light leading-relaxed text-paper-dim text-pretty">
                  {category.description}
                </p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <div className="menu-frame">
              <PlaceholderImage
                label={menuPreview.image}
                src={menuPreview.src}
                aspect="aspect-[4/5]"
                tone="wood"
                canvasClassName="menu-canvas"
              />
            </div>

            <div className="mt-8 flex flex-wrap gap-4">
              <MenuViewerButton href={links.menu} label={menuPreview.cta} />
              <MenuViewerButton href={links.drinkMenu} label={menuPreview.drinkCta} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
