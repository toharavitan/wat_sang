import { RefObject } from 'react';
import { MotionDirection } from '@leadstrikes/motion-engine';

interface UseSegRevealOptions {
    /** Direction the target travels in as it reveals. Default `"up"`. */
    direction?: MotionDirection;
    /** Travel distance in pixels. Defaults to the engine's `DISTANCE.sm`. */
    distance?: number;
}
/**
 * Drives a target's mount/dismiss motion off a `seg_engine` interaction
 * boolean (typically `!!selected` from `SegImage`'s `onObjectSelect`/
 * `onObjectDeselect` callbacks, or `useSegObject(id).isSelected`).
 *
 * This is the adapter half of ARCHITECTURE.md §5/§6: `seg_engine` decides
 * *whether* a story panel should be visible (selection state) and *where*
 * it sits (`object.center`/`bounds`, applied by the caller via CSS); this
 * hook only translates that boolean into calls against the real
 * `@leadstrikes/motion-engine` primitives (`reveal`, `fadeOut`) — it does
 * not implement a tween, easing curve, or scheduler of its own.
 *
 * The target element should stay mounted across `active` toggles (control
 * visibility with this hook, not a React conditional render) so there is a
 * real exit animation instead of the node disappearing instantly.
 *
 * @example
 * ```tsx
 * const panelRef = useRef<HTMLDivElement>(null);
 * useSegReveal(panelRef, selected !== null);
 * ```
 */
declare function useSegReveal(target: RefObject<Element | null>, active: boolean, options?: UseSegRevealOptions): void;

interface UseSegHoverEmphasisOptions {
    /** Target scale while hovered. Default `1.05`. */
    scale?: number;
    /** Target CSS `filter: brightness()` while hovered. Default `1.1`. */
    brightness?: number;
}
/**
 * Drives a small hover "lift" (scale + brightness) off `seg_engine`'s hover
 * boolean (`useSegObject(id).isHovered`, or `!!hovered` from `SegImage`).
 *
 * `@leadstrikes/motion-engine` ships primitives for scroll-triggered reveals
 * and image treatments, not a discrete hover on/off toggle — the README
 * documents exactly this case ("a site needing something bespoke uses
 * [`gsap`] directly") and re-exports `gsap` for it. This hook is that: one
 * `gsap.to` call per state change, built from the shared `DURATION`/`EASING`
 * tokens so it still reads as the same motion language as everything the
 * primitives produce, wrapped in `useGSAPAnimation` for revert-on-unmount.
 *
 * `seg_engine`'s own `effects` prop (CSS custom properties + `clip-path`,
 * see docs/hover-effects.md) remains the zero-dependency default for hover
 * feedback on the mask itself — reach for this hook only when a *separate*
 * DOM node (a label, a card, a non-`SegImage` element) needs to react to the
 * same hover state.
 *
 * @example
 * ```tsx
 * const labelRef = useRef<HTMLDivElement>(null);
 * useSegHoverEmphasis(labelRef, hovered !== null);
 * ```
 */
declare function useSegHoverEmphasis(target: RefObject<Element | null>, hovered: boolean, options?: UseSegHoverEmphasisOptions): void;

export { type UseSegHoverEmphasisOptions, type UseSegRevealOptions, useSegHoverEmphasis, useSegReveal };
