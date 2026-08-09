"use client";

import Image from "next/image";

import { useReducedMotion } from "@leadstrikes/motion-engine";

interface PlaceholderImageProps {
  /** Descriptive label swapped for real photography later — no layout change. */
  label: string;
  /** Tailwind aspect-ratio class. Fixed now so replacing the image is a no-op. */
  aspect?: string;
  tone?: "panel" | "wood" | "charcoal";
  className?: string;
  /** Extra class on the animated inner layer, for GSAP selector targeting. */
  canvasClassName?: string;
  /** Real photo path (e.g. from `/client-content`). Renders in place of the placeholder texture. */
  src?: string;
  /** Real video path. Takes priority over `src`; `src` (or a still frame) is used as its poster. */
  videoSrc?: string;
  /** Image priority for above-the-fold photos (hero). */
  priority?: boolean;
  /**
   * Extra classes on the `<Image>` itself — e.g. `scale-150 object-[50%_15%]`
   * to punch in past the normal cover-fit crop when the source photo is
   * framed wider than the space it needs to fill here.
   */
  imageClassName?: string;
}

const TONES = {
  panel: "bg-panel",
  wood: "bg-wood",
  // Exact token match to `bg-charcoal`, not a near-miss shade — this tone
  // is used where a frame sits directly against a `bg-charcoal` section
  // (the hero), so any gap between photo and fallback must be truly
  // invisible, not just close.
  charcoal: "bg-charcoal",
} as const;

/**
 * Frame + inner canvas so motion primitives that expect a clipping frame
 * (`imageReveal`, `imageZoom`, `scaleImage`, `parallax`) can target the canvas
 * whether it holds placeholder texture, a real photo, or a looping video.
 */
export function PlaceholderImage({
  label,
  aspect = "aspect-[4/5]",
  tone = "panel",
  className = "",
  canvasClassName = "",
  src,
  videoSrc,
  priority = false,
  imageClassName = "",
}: PlaceholderImageProps) {
  const reducedMotion = useReducedMotion();
  const alt = label.replace(/^\[|\]$/g, "");
  // `relative` and `absolute` are both Tailwind position utilities, so mixing
  // them in one class string doesn't resolve by source order — Tailwind's
  // fixed utility ordering picks a winner regardless of which one we (or a
  // caller) wrote last, and it isn't necessarily `absolute`. Callers like the
  // hero pass `absolute inset-0` to make this a full-bleed backdrop; drop the
  // default `relative` in that case so the caller's positioning always wins.
  const position = /\b(absolute|fixed|sticky)\b/.test(className) ? "" : "relative";

  return (
    <div className={`placeholder-frame ${position} w-full overflow-hidden ${aspect} ${TONES[tone]} ${className}`}>
      {videoSrc ? (
        <div className={`media-canvas absolute inset-0 ${canvasClassName}`}>
          {/* Reduced motion: never autoplay — the poster frame stands in as a still. */}
          <video
            className="h-full w-full object-cover"
            src={videoSrc}
            poster={src}
            autoPlay={!reducedMotion}
            loop
            muted
            playsInline
            aria-label={alt}
          />
        </div>
      ) : src ? (
        <div className={`media-canvas absolute inset-0 ${canvasClassName}`}>
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-cover ${imageClassName}`}
          />
        </div>
      ) : (
        <>
          <div aria-hidden className={`media-canvas placeholder-canvas absolute inset-0 ${canvasClassName}`} />
          <span className="absolute left-5 bottom-5 z-20 font-sans text-[0.62rem] font-medium uppercase tracking-[0.2em] text-paper/50">
            {label}
          </span>
        </>
      )}
    </div>
  );
}
