/**
 * Core data model. See ARCHITECTURE.md §2 for the reasoning behind the
 * pixel-space on-disk format vs. the normalized runtime format.
 */
interface Point {
    x: number;
    y: number;
}
interface Bounds {
    x: number;
    y: number;
    width: number;
    height: number;
}
interface PolygonGeometry {
    type: "polygon";
    points: Point[];
}
type MaskEncoding = "png-alpha" | "rle";
interface MaskGeometry {
    type: "mask";
    encoding: MaskEncoding;
    width: number;
    height: number;
    /** URL/path to a PNG alpha mask. Mutually exclusive with `data`. */
    src?: string;
    /** Inline RLE-encoded mask data. Mutually exclusive with `src`. */
    data?: string;
}
interface BoundingBoxGeometry {
    type: "bbox";
    x: number;
    y: number;
    width: number;
    height: number;
}
type SegmentationGeometry = PolygonGeometry | MaskGeometry | BoundingBoxGeometry;
interface SegObjectContent {
    title?: string;
    subtitle?: string;
    description?: string;
    image?: string;
    video?: string;
    link?: string;
    [key: string]: unknown;
}
interface SegObject {
    id: string;
    label?: string;
    geometry: SegmentationGeometry;
    /** Pixel-space centroid. Derived on load if omitted by the producer. */
    center: Point;
    /** Pixel-space bounding box. Derived on load if omitted by the producer. */
    bounds: Bounds;
    content?: SegObjectContent;
    metadata?: Record<string, unknown>;
}
interface SegImageInfo {
    src: string;
    width: number;
    height: number;
}
interface SegmentationDocument {
    version: "1.0";
    image: SegImageInfo;
    objects: SegObject[];
}
/**
 * What producers (providers, the CLI, hand-authored JSON) are allowed to
 * supply: `center`/`bounds` are optional here and derived by
 * `loadDocument`/`normalizeDocument` if omitted. `SegObject` itself stays
 * fully required — everywhere past that boundary, both fields are guaranteed
 * present.
 */
type SegObjectInput = Omit<SegObject, "center" | "bounds"> & {
    center?: Point;
    bounds?: Bounds;
};
interface SegmentationDocumentInput {
    version: "1.0";
    image: SegImageInfo;
    objects: SegObjectInput[];
}
/** A point in [0,1] space, relative to `image.width` / `image.height`. */
interface NormalizedPoint {
    x: number;
    y: number;
}
interface NormalizedBounds {
    x: number;
    y: number;
    width: number;
    height: number;
}
interface NormalizedPolygon {
    points: NormalizedPoint[];
}
interface NormalizedSegObject {
    id: string;
    label?: string;
    /** Always a polygon at runtime — masks are contour-extracted, bboxes lifted to 4 points. */
    polygon: NormalizedPolygon;
    center: NormalizedPoint;
    bounds: NormalizedBounds;
    content?: SegObjectContent;
    metadata?: Record<string, unknown>;
    zIndex: number;
}
interface NormalizedSegmentationDocument {
    version: "1.0";
    image: SegImageInfo;
    objects: NormalizedSegObject[];
}
type InteractionState = "default" | "hover" | "selected" | "active" | "disabled";
interface EffectTokens {
    brightness?: number;
    opacity?: number;
    scale?: number;
    translateX?: number;
    translateY?: number;
    glow?: boolean | number;
    outline?: boolean;
    blur?: number;
    transition?: string;
}
type EffectMap = Partial<Record<Exclude<InteractionState, "default">, EffectTokens>>;

declare function bounds(points: Point[]): Bounds;
/** Polygon centroid (area-weighted, not vertex-average — accurate for non-uniform vertex density). */
declare function centroid(points: Point[]): Point;
declare function translate(points: Point[], dx: number, dy: number): Point[];
declare function scale(points: Point[], sx: number, sy?: number, origin?: Point): Point[];
/** Scale a polygon defined in a `fromWidth x fromHeight` space into a `toWidth x toHeight` space. */
declare function rescaleToSpace(points: Point[], fromWidth: number, fromHeight: number, toWidth: number, toHeight: number): Point[];
declare function normalize(points: Point[], imageWidth: number, imageHeight: number): Point[];
declare function denormalize(points: Point[], imageWidth: number, imageHeight: number): Point[];
/**
 * Ramer-Douglas-Peucker simplification. `tolerance` is in the same units as
 * the input points (image pixels, or normalized units if called on
 * normalized geometry).
 */
declare function simplify(points: Point[], tolerance: number): Point[];
/**
 * Chaikin corner-cutting smoothing. `iterations` controls how rounded the
 * result gets; treats the polygon as closed.
 */
declare function smooth(points: Point[], iterations?: number): Point[];
/**
 * Expand (positive) or inset (negative) a closed polygon outward along each
 * vertex's local normal. A simple, dependency-free offset suitable for
 * outline/glow rendering — not a robust general polygon-offset algorithm
 * (self-intersections on sharp concave corners aren't resolved).
 */
declare function expand(points: Point[], distance: number): Point[];
declare function toSvgPath(points: Point[], close?: boolean): string;
declare function serializePoints(points: Point[]): string;
declare function deserializePoints(value: string): Point[];

/**
 * Ray-casting point-in-polygon test. O(n) in vertex count; callers that
 * need to test many points per polygon (hover-tracking, spatial index cell
 * refinement) should pre-filter with a bounding-box check first.
 */
declare function pointInPolygon(point: Point, polygon: Point[]): boolean;
declare function pointInBounds(point: Point, b: {
    x: number;
    y: number;
    width: number;
    height: number;
}): boolean;

/** Lift a bounding box into a closed 4-point polygon (clockwise from top-left). */
declare function bboxToPolygon(bbox: Pick<BoundingBoxGeometry, "x" | "y" | "width" | "height">): Point[];

interface AlphaBuffer {
    data: Uint8Array | Uint8ClampedArray;
    width: number;
    height: number;
    /** Stride in bytes between samples (4 for RGBA `ImageData`, 1 for a bare alpha buffer). */
    channels?: number;
    /** Byte offset of the alpha sample within a pixel (3 for RGBA). */
    alphaOffset?: number;
}
/**
 * Moore-neighbor boundary tracing of the largest opaque region in an alpha
 * buffer, producing a single closed polygon. This is the "mask -> polygon"
 * step referenced in ARCHITECTURE.md §2.3 — it runs once when a raster mask
 * is loaded (or in the CLI/editor when importing one), never per frame.
 *
 * Intentionally simple: one outer contour, no holes, 8-connected. Good
 * enough for hit testing and outline effects; a provider that needs exact
 * pixel coverage should keep rendering the raster mask itself for that.
 */
declare function traceContour(buf: AlphaBuffer, threshold?: number): Point[];

/** Resolve any object's geometry to a pixel-space polygon (source-image coordinates). */
declare function geometryToPolygon(object: SegObject | SegObjectInput): Point[];
/**
 * Convert a pixel-space `SegmentationDocument` into the normalized runtime
 * representation. Pure and idempotent — safe to memoize on document identity.
 */
declare function toNormalizedDocument(doc: SegmentationDocument): NormalizedSegmentationDocument;
declare function toNormalizedPoint(point: Point, imageWidth: number, imageHeight: number): NormalizedPoint;
declare function toNormalizedBounds(b: {
    x: number;
    y: number;
    width: number;
    height: number;
}, imageWidth: number, imageHeight: number): NormalizedBounds;
/** Denormalize a polygon into the rendered image's current on-screen pixel size. */
declare function toRenderedPolygon(polygon: NormalizedPoint[], renderedWidth: number, renderedHeight: number): Point[];
/** Recompute center/bounds for an object from its pixel-space geometry (used when a producer omits them). */
declare function deriveCenterAndBounds(pixelPolygon: Point[]): {
    center: Point;
    bounds: Bounds;
};

declare class SegmentationValidationError extends Error {
    readonly issues: string[];
    constructor(message: string, issues: string[]);
}
/**
 * Validate the shape of an unknown value as a `SegmentationDocument`.
 * Returns the list of problems found; empty means valid.
 */
declare function validateDocument(value: unknown): string[];
/**
 * Parse + normalize a raw (possibly hand-authored) `SegmentationDocument`:
 * validates it, and fills in `center`/`bounds` for any object that omitted
 * them. Throws `SegmentationValidationError` on structural problems.
 */
declare function loadDocument(raw: unknown): SegmentationDocument;
/** Round-trip a document through validation + derived-field filling; canonical form for `seg-engine normalize`. */
declare function normalizeDocument(raw: unknown): SegmentationDocument;
/** Runtime-ready, normalized-coordinate export — what `seg-engine export` writes and what `SegImage` consumes. */
declare function exportNormalizedDocument(raw: unknown): NormalizedSegmentationDocument;
declare function serializeDocument(doc: SegmentationDocument): string;

/**
 * Uniform spatial hash over normalized [0,1] space. Opt-in fast path for
 * scenes with many objects (see ARCHITECTURE.md §4.2) — pre-filters
 * candidates before the O(n) polygon test so a pointer move doesn't test
 * every object on the page.
 */
declare class SpatialHash {
    private readonly cellSize;
    private readonly cells;
    private readonly objectsById;
    constructor(objects: NormalizedSegObject[], cellSize?: number);
    private insert;
    private candidatesAt;
    /** Topmost object (highest zIndex) whose polygon contains `point`, or null. */
    queryPoint(point: NormalizedPoint): NormalizedSegObject | null;
}

type ImageInput = {
    kind: "path";
    path: string;
} | {
    kind: "url";
    url: string;
} | {
    kind: "buffer";
    buffer: Uint8Array;
    mimeType?: string;
};
interface SegmentationOptions {
    /** Free-form hint for providers that support text/label prompting (e.g. a future SAM provider). */
    prompt?: string;
    /** Provider-specific options, passed through untouched. */
    [key: string]: unknown;
}
interface DetectedObject {
    geometry: SegmentationGeometry;
    label?: string;
    /** Confidence score in [0,1], if the provider produces one. */
    score?: number;
}
interface SegmentationResult {
    objects: DetectedObject[];
}
/**
 * Providers are swappable segmentation backends. See ARCHITECTURE.md §3 —
 * the engine never hard-codes a specific model; `manual` and `bbox` ship
 * today, future providers (SAM, SAM2, cloud APIs) implement this same
 * interface and register under a name.
 */
interface SegmentationProvider {
    readonly name: string;
    segment(image: ImageInput, options?: SegmentationOptions): Promise<SegmentationResult>;
}

interface ManualProviderOptions extends SegmentationOptions {
    objects: Array<Pick<SegObject, "geometry" | "label">>;
}
/**
 * Identity provider for hand-authored or editor-produced segmentation.
 * Running "manual" segmentation and "loading a document you already made"
 * are the same code path — this just validates and passes geometry through,
 * so the CLI/registry never special-cases "no AI provider" as a distinct flow.
 */
declare class ManualProvider implements SegmentationProvider {
    readonly name = "manual";
    segment(_image: ImageInput, options?: SegmentationOptions): Promise<SegmentationResult>;
}

interface BboxRegion {
    x: number;
    y: number;
    width: number;
    height: number;
    label?: string;
}
interface BboxProviderOptions extends SegmentationOptions {
    regions: BboxRegion[];
}
/**
 * Fallback provider: lifts developer- or editor-supplied rectangles into
 * bounding-box geometry. No image analysis happens here — it exists so a
 * project can ship with rectangles today and swap `provider: "bbox"` for
 * `provider: "sam"` later without touching the CLI, data model, or runtime.
 */
declare class BboxProvider implements SegmentationProvider {
    readonly name = "bbox";
    segment(_image: ImageInput, options?: SegmentationOptions): Promise<SegmentationResult>;
}

declare function registerProvider(provider: SegmentationProvider): void;
declare function getProvider(name: string): SegmentationProvider;
declare function listProviders(): string[];

interface InteractionCallbacks {
    onHover?: (object: NormalizedSegObject) => void;
    onLeave?: (object: NormalizedSegObject) => void;
    onSelect?: (object: NormalizedSegObject) => void;
    onDeselect?: (object: NormalizedSegObject) => void;
}
interface InteractionEngineOptions {
    /** Use the spatial hash to pre-filter candidates before polygon testing. Default: off (native SVG hit testing is used by the React layer instead). */
    useSpatialIndex?: boolean;
    callbacks?: InteractionCallbacks;
}
type Listener = () => void;
/**
 * Framework-agnostic state machine for hover/selected/disabled state, kept
 * outside React so per-object subscribers (via `useSyncExternalStore`) only
 * re-render the object that actually changed. See ARCHITECTURE.md §4.3.
 */
declare class InteractionEngine {
    private document;
    private readonly options;
    private hoveredId;
    private selectedId;
    private readonly disabledIds;
    private readonly objectsById;
    private readonly listeners;
    private readonly objectListeners;
    private spatialIndex;
    private readonly callbacks;
    constructor(document: NormalizedSegmentationDocument, options?: InteractionEngineOptions);
    private indexDocument;
    setDocument(document: NormalizedSegmentationDocument): void;
    getObject(id: string): NormalizedSegObject | undefined;
    /** Topmost object at a normalized point, or null. Falls back to a plain O(n) scan when the spatial index is disabled. */
    getObjectAtPoint(point: NormalizedPoint): NormalizedSegObject | null;
    getState(id: string): InteractionState;
    getHoveredId(): string | null;
    getSelectedId(): string | null;
    setHovered(id: string | null): void;
    /** Selecting the already-selected object deselects it (toggle), matching common hotspot UX. */
    setSelected(id: string | null): void;
    toggleSelected(id: string): void;
    setDisabled(ids: string[]): void;
    subscribe(listener: Listener): () => void;
    /** Subscribe to changes for a single object's state only — the scoped path used by `useSegObject`. */
    subscribeObject(id: string, listener: Listener): () => void;
    private notifyAll;
    private notifyObject;
}

declare const DEFAULT_TRANSITION = "150ms ease-out";
declare const DEFAULT_EFFECTS: EffectMap;
/** Resolve the effect tokens for a given state, falling back to engine defaults, then to none. */
declare function resolveEffect(state: InteractionState, overrides?: EffectMap): EffectTokens | undefined;
/**
 * Convert resolved effect tokens into CSS custom properties. The consumer
 * (SegObjectLayer) applies these to the object's `<g>`/`<path>` only, and
 * relies on `clip-path` scoped to the same polygon so glow/brightness never
 * bleed into neighboring objects (see ARCHITECTURE.md §4.3).
 */
declare function effectToCssVars(effect: EffectTokens | undefined): Record<string, string>;

export { type AlphaBuffer, BboxProvider, type BboxProviderOptions, type BboxRegion, type BoundingBoxGeometry, type Bounds, DEFAULT_EFFECTS, DEFAULT_TRANSITION, type DetectedObject, type EffectMap, type EffectTokens, type ImageInput, type InteractionCallbacks, InteractionEngine, type InteractionEngineOptions, type InteractionState, ManualProvider, type ManualProviderOptions, type MaskEncoding, type MaskGeometry, type NormalizedBounds, type NormalizedPoint, type NormalizedPolygon, type NormalizedSegObject, type NormalizedSegmentationDocument, type Point, type PolygonGeometry, type SegImageInfo, type SegObject, type SegObjectContent, type SegObjectInput, type SegmentationDocument, type SegmentationDocumentInput, type SegmentationGeometry, type SegmentationOptions, type SegmentationProvider, type SegmentationResult, SegmentationValidationError, SpatialHash, bboxToPolygon, bounds, centroid, denormalize, deriveCenterAndBounds, deserializePoints, effectToCssVars, expand, exportNormalizedDocument, geometryToPolygon, getProvider, listProviders, loadDocument, normalize, normalizeDocument, pointInBounds, pointInPolygon, registerProvider, rescaleToSpace, resolveEffect, scale, serializeDocument, serializePoints, simplify, smooth, toNormalizedBounds, toNormalizedDocument, toNormalizedPoint, toRenderedPolygon, toSvgPath, traceContour, translate, validateDocument };
