"use client";

import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

import { DURATION, EASING, gsap, reveal, useGSAPAnimation } from "@leadstrikes/motion-engine";
import { loadDocument } from "seg_engine";
import { SegImage } from "seg_engine/react";
import type { NormalizedSegObject } from "seg_engine";

import { Container } from "@/components/ui/Container";
import { PlaceholderImage } from "@/components/ui/PlaceholderImage";
import { Eyebrow } from "@/components/ui/Typography";
import { nigiriShowcase } from "@/content/site";
import nigiriSegRaw from "@/content/nigiri-row.seg.json";

const nigiriSeg = loadDocument(nigiriSegRaw);

/**
 * The board, made interactive.
 *
 * Purpose:    let a guest linger over the six pieces the way they would at
 *             the counter — a private, quiet moment of attention per piece.
 * Motion:     the glow on each nigiri is `seg_engine`'s own mechanism (a
 *             clip-path-scoped brightness/blur duplicate of this exact
 *             photograph, plus a soft white drop-shadow on its polygon outline
 *             — never a separate asset, never a rectangle, never touching the
 *             original `<img>`). The popup card is a genuinely separate DOM
 *             node, positioned well clear of the piece it describes (see
 *             `NigiriPopup`), and pops in/out via `@leadstrikes/motion-engine`
 *             directly (`gsap`/`DURATION`/`EASING`) rather than `seg_engine`'s
 *             `useSegHoverEmphasis` adapter, since that adapter only covers
 *             scale/brightness and this needs opacity + a settle-in offset too.
 * Transition: settles into the difference/experience section beneath it.
 */
export function NigiriShowcase() {
  const scope = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useGSAPAnimation(() => {
    reveal(".nigiri-heading", { direction: "up", scroll: true });
    reveal(".nigiri-board", { direction: "up", scroll: true });
  }, { scope });

  return (
    <section ref={scope} className="relative border-t border-paper/10 bg-charcoal py-32 sm:py-40">
      <Container width="wide">
        <div className="nigiri-heading max-w-xl">
          <Eyebrow jp="板前">{nigiriShowcase.eyebrow}</Eyebrow>
          <h2 className="mt-6 font-display text-[length:var(--text-headline)] font-medium leading-[1.05] text-paper text-balance">
            {nigiriShowcase.headline}
          </h2>
          <p className="mt-6 max-w-md font-sans text-base font-light leading-relaxed text-paper-dim text-pretty">
            {nigiriShowcase.body}
          </p>
        </div>

        <div ref={boardRef} className="nigiri-board relative mt-16" style={{ zIndex: 0 }}>
          <SegImage
            src={nigiriShowcase.image}
            alt="Six nigiri, side by side"
            segmentation={nigiriSeg}
            effects={{
              // Strong, clearly visible: bright lift, heavy glow, crisp
              // outline. Tune here only; the geometry and hit-testing never
              // need to change alongside it. `selected` mirrors `hover`
              // exactly so a tap on touch devices reads identically to a
              // mouse hover on desktop — same glow, same popup.
              hover: { brightness: 1.6, glow: 1, outline: true, transition: "220ms ease-out" },
              selected: { brightness: 1.6, glow: 1, outline: true, transition: "220ms ease-out" },
            }}
            // Touch devices have no hover state, so `selection: "story"`
            // (tap toggles selection, tapping the same piece again clears
            // it) is the mobile equivalent of desktop's mouse hover — this
            // is what makes the interaction exist at all on a phone rather
            // than degrading to a static photo.
            interaction={{ hover: "highlight", selection: "story" }}
            style={{ overflow: "visible" }}
          >
            {({ hovered, selected }) => (
              <NigiriPopup object={hovered ?? selected} containerRef={boardRef} />
            )}
          </SegImage>
        </div>
      </Container>
    </section>
  );
}

/**
 * Pops the card in/out via a single `gsap.to` per state change — the same
 * "one tween, driven by a `seg_engine` boolean" pattern `useSegHoverEmphasis`
 * uses, just with a token set it doesn't cover (opacity + a settle-down
 * offset, not only scale/brightness), so this reaches for `gsap` directly per
 * the engine's own escape-hatch convention instead of stretching the adapter.
 */
function usePopupPop(target: RefObject<HTMLDivElement | null>, active: boolean) {
  useGSAPAnimation(
    () => {
      if (!target.current) return;
      gsap.to(target.current, {
        opacity: active ? 1 : 0,
        scale: active ? 1 : 0.92,
        y: active ? 0 : 14,
        duration: active ? DURATION.base : DURATION.fast,
        ease: active ? EASING.premium : EASING.soft,
      });
    },
    { scope: target, dependencies: [active] },
  );
}

/**
 * Position comes from `seg_engine` (`object.center`/`object.bounds`, stable
 * in normalized [0,1] space regardless of viewport width) and lives on the
 * *outer* node only — a fixed offset well above the piece's own top edge, so
 * the card can never sit over the nigiri it describes. The *inner* node is
 * `usePopupPop`'s exclusive target: GSAP owns its transform (scale/y) and
 * opacity, so the two never fight over the same CSS property. The card is
 * generic over `object.id`; nothing here is hardcoded per-nigiri beyond the
 * image lookup table in content/site.ts.
 *
 * The outer node also owns a small horizontal correction (`edgeOffset`),
 * measured against the board's own bounds, so a piece near the left/right
 * edge of the photo never renders its card partially outside the board —
 * this matters more on a phone than a mouse, where a piece close to the
 * frame edge is the common case rather than a corner one.
 */
function NigiriPopup({
  object,
  containerRef,
}: {
  object: NormalizedSegObject | null;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  usePopupPop(innerRef, object !== null);

  // Direct DOM write via a CSS variable, not React state — this is a pure
  // measurement correction (matching the imperative style `usePopupPop`
  // already uses for GSAP), not UI state, so it never needs to trigger a
  // React re-render.
  useLayoutEffect(() => {
    const card = outerRef.current;
    const board = containerRef.current;
    if (!card) return;
    if (!object || !board) {
      card.style.setProperty("--edge-offset", "0px");
      return;
    }

    const margin = 12;
    const cardRect = card.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();

    let offset = 0;
    if (cardRect.left < boardRect.left + margin) {
      offset = boardRect.left + margin - cardRect.left;
    } else if (cardRect.right > boardRect.right - margin) {
      offset = boardRect.right - margin - cardRect.right;
    }
    card.style.setProperty("--edge-offset", `${offset}px`);
  }, [object, containerRef]);

  const src = object ? nigiriShowcase.popupImages[object.id] : undefined;
  const title = object?.content?.title;
  const subtitle = object?.content?.subtitle;

  return (
    <div
      ref={outerRef}
      aria-hidden
      className="pointer-events-none absolute z-10"
      style={{
        // Bounding-box midpoint, not the polygon centroid (`object.center`) —
        // the centroid skews toward whichever side of a piece has more
        // visual mass (e.g. a topping piled on one edge), which reads as the
        // popup sitting off-center from the piece it describes.
        left: `${((object?.bounds.x ?? 0) + (object?.bounds.width ?? 0) / 2) * 100}%`,
        top: `${(object?.bounds.y ?? 0) * 100}%`,
        transform: "translate(calc(-50% + var(--edge-offset, 0px)), calc(-100% - 90px))",
      }}
    >
      <div
        ref={innerRef}
        className="w-72 origin-bottom overflow-hidden rounded-xl border border-paper/15 bg-charcoal opacity-0 shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
      >
        <PlaceholderImage
          label={title ? `[${title} Nigiri]` : "[Nigiri]"}
          src={src}
          aspect="aspect-[4/3]"
          tone="panel"
          imageClassName="object-bottom"
        />
        <div className="px-4 py-2.5">
          <p className="font-display text-xl font-medium leading-tight text-paper">{title}</p>
          <p className="mt-1 font-sans text-xs font-medium uppercase tracking-[0.16em] text-paper/60">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
