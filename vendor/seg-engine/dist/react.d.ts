import * as react from 'react';
import { SegmentationDocument, NormalizedSegmentationDocument, EffectMap, NormalizedSegObject, InteractionEngine, NormalizedPoint, InteractionState } from 'seg_engine';

type PreviewMode = "interactive" | "outline" | "overlay" | "hitAreas" | "mask";
interface SegObjectLayerProps {
    /** Visualization mode — see ARCHITECTURE.md §6. Default: "interactive" (invisible hit areas + effects only). */
    mode?: PreviewMode;
    onPointerObject?: (id: string | null, event: React.PointerEvent<SVGSVGElement>) => void;
    onTapObject?: (id: string | null, event: React.PointerEvent<SVGSVGElement>) => void;
}
declare function SegObjectLayer({ mode, onPointerObject, onTapObject }: SegObjectLayerProps): react.JSX.Element;

interface SegImageInteractionConfig {
    /** Preset naming, kept intentionally loose — the engine renders whatever `effects` resolves to. */
    hover?: "highlight" | "none";
    selection?: "story" | "highlight" | "none";
}
interface SegImageProps {
    src: string;
    alt?: string;
    /** Pixel-space document, normalized document, or raw parsed JSON — all accepted. */
    segmentation: SegmentationDocument | NormalizedSegmentationDocument;
    effects?: EffectMap;
    interaction?: SegImageInteractionConfig;
    mode?: PreviewMode;
    className?: string;
    style?: React.CSSProperties;
    useSpatialIndex?: boolean;
    onObjectHover?: (object: NormalizedSegObject) => void;
    onObjectLeave?: (object: NormalizedSegObject) => void;
    onObjectSelect?: (object: NormalizedSegObject) => void;
    onObjectDeselect?: (object: NormalizedSegObject) => void;
    /** Render prop for story UI — receives the live hovered/selected objects. Positioning comes from object.center/bounds. */
    children?: (state: {
        hovered: NormalizedSegObject | null;
        selected: NormalizedSegObject | null;
    }) => React.ReactNode;
}
declare function SegImage({ src, alt, segmentation, effects, interaction, mode, className, style, useSpatialIndex, onObjectHover, onObjectLeave, onObjectSelect, onObjectDeselect, children, }: SegImageProps): react.JSX.Element;

interface SegImageContextValue {
    engine: InteractionEngine;
    document: NormalizedSegmentationDocument;
    effects?: EffectMap;
}
declare const SegImageContext: react.Context<SegImageContextValue | null>;
declare function useSegImageContext(): SegImageContextValue;

interface UseSegmentationResult {
    document: NormalizedSegmentationDocument;
    objects: NormalizedSegObject[];
    getObjectAtPoint: (point: NormalizedPoint) => NormalizedSegObject | null;
    getObjectById: (id: string) => NormalizedSegObject | undefined;
}
/** Parse + normalize a raw `SegmentationDocument` once, memoized on identity. */
declare function useSegmentation(raw: SegmentationDocument): UseSegmentationResult;

interface UseSegObjectResult {
    state: InteractionState;
    isHovered: boolean;
    isSelected: boolean;
    isDisabled: boolean;
    select: () => void;
    deselect: () => void;
    toggle: () => void;
}
/** Subscribes to a single object's interaction state without re-rendering on sibling changes. Must be used inside a `<SegImage>`. */
declare function useSegObject(id: string): UseSegObjectResult;

interface UseSegInteractionResult {
    hovered: NormalizedSegObject | null;
    selected: NormalizedSegObject | null;
    clearSelection: () => void;
}
/**
 * Reads the live hovered/selected objects off the nearest `<SegImage>`
 * context — for building custom story UI outside `SegImage`'s own
 * `children` render prop.
 */
declare function useSegInteraction(): UseSegInteractionResult;

export { type PreviewMode, SegImage, SegImageContext, type SegImageContextValue, type SegImageInteractionConfig, type SegImageProps, SegObjectLayer, type SegObjectLayerProps, type UseSegInteractionResult, type UseSegObjectResult, type UseSegmentationResult, useSegImageContext, useSegInteraction, useSegObject, useSegmentation };
