"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/core/index.ts
var core_exports = {};
__export(core_exports, {
  BboxProvider: () => BboxProvider,
  DEFAULT_EFFECTS: () => DEFAULT_EFFECTS,
  DEFAULT_TRANSITION: () => DEFAULT_TRANSITION,
  InteractionEngine: () => InteractionEngine,
  ManualProvider: () => ManualProvider,
  SegmentationValidationError: () => SegmentationValidationError,
  SpatialHash: () => SpatialHash,
  bboxToPolygon: () => bboxToPolygon,
  bounds: () => bounds,
  centroid: () => centroid,
  denormalize: () => denormalize,
  deriveCenterAndBounds: () => deriveCenterAndBounds,
  deserializePoints: () => deserializePoints,
  effectToCssVars: () => effectToCssVars,
  expand: () => expand,
  exportNormalizedDocument: () => exportNormalizedDocument,
  geometryToPolygon: () => geometryToPolygon,
  getProvider: () => getProvider,
  listProviders: () => listProviders,
  loadDocument: () => loadDocument,
  normalize: () => normalize,
  normalizeDocument: () => normalizeDocument,
  pointInBounds: () => pointInBounds,
  pointInPolygon: () => pointInPolygon,
  registerProvider: () => registerProvider,
  rescaleToSpace: () => rescaleToSpace,
  resolveEffect: () => resolveEffect,
  scale: () => scale,
  serializeDocument: () => serializeDocument,
  serializePoints: () => serializePoints,
  simplify: () => simplify,
  smooth: () => smooth,
  toNormalizedBounds: () => toNormalizedBounds,
  toNormalizedDocument: () => toNormalizedDocument,
  toNormalizedPoint: () => toNormalizedPoint,
  toRenderedPolygon: () => toRenderedPolygon,
  toSvgPath: () => toSvgPath,
  traceContour: () => traceContour,
  translate: () => translate,
  validateDocument: () => validateDocument
});
module.exports = __toCommonJS(core_exports);

// src/core/geometry/polygon.ts
function bounds(points) {
  if (points.length === 0) return { x: 0, y: 0, width: 0, height: 0 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}
function centroid(points) {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return { ...points[0] };
  if (points.length === 2) {
    return { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 };
  }
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < points.length; i++) {
    const p0 = points[i];
    const p1 = points[(i + 1) % points.length];
    const cross = p0.x * p1.y - p1.x * p0.y;
    area += cross;
    cx += (p0.x + p1.x) * cross;
    cy += (p0.y + p1.y) * cross;
  }
  area *= 0.5;
  if (area === 0) {
    const sum = points.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
    return { x: sum.x / points.length, y: sum.y / points.length };
  }
  return { x: cx / (6 * area), y: cy / (6 * area) };
}
function translate(points, dx, dy) {
  return points.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}
function scale(points, sx, sy = sx, origin = { x: 0, y: 0 }) {
  return points.map((p) => ({
    x: origin.x + (p.x - origin.x) * sx,
    y: origin.y + (p.y - origin.y) * sy
  }));
}
function rescaleToSpace(points, fromWidth, fromHeight, toWidth, toHeight) {
  if (fromWidth === 0 || fromHeight === 0) return points.map((p) => ({ ...p }));
  const sx = toWidth / fromWidth;
  const sy = toHeight / fromHeight;
  return points.map((p) => ({ x: p.x * sx, y: p.y * sy }));
}
function normalize(points, imageWidth, imageHeight) {
  if (imageWidth === 0 || imageHeight === 0) return points.map(() => ({ x: 0, y: 0 }));
  return points.map((p) => ({ x: p.x / imageWidth, y: p.y / imageHeight }));
}
function denormalize(points, imageWidth, imageHeight) {
  return points.map((p) => ({ x: p.x * imageWidth, y: p.y * imageHeight }));
}
function pointSegmentDistance(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return Math.hypot(p.x - projX, p.y - projY);
}
function simplify(points, tolerance) {
  if (points.length <= 2 || tolerance <= 0) return points.map((p) => ({ ...p }));
  function rdp(pts) {
    if (pts.length <= 2) return pts;
    const first = pts[0];
    const last = pts[pts.length - 1];
    let maxDist = -1;
    let index = -1;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = pointSegmentDistance(pts[i], first, last);
      if (d > maxDist) {
        maxDist = d;
        index = i;
      }
    }
    if (maxDist > tolerance && index !== -1) {
      const left = rdp(pts.slice(0, index + 1));
      const right = rdp(pts.slice(index));
      return left.slice(0, -1).concat(right);
    }
    return [first, last];
  }
  return rdp(points);
}
function smooth(points, iterations = 1) {
  if (points.length < 3) return points.map((p) => ({ ...p }));
  let pts = points;
  for (let iter = 0; iter < iterations; iter++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const p0 = pts[i];
      const p1 = pts[(i + 1) % pts.length];
      next.push({ x: p0.x * 0.75 + p1.x * 0.25, y: p0.y * 0.75 + p1.y * 0.25 });
      next.push({ x: p0.x * 0.25 + p1.x * 0.75, y: p0.y * 0.25 + p1.y * 0.75 });
    }
    pts = next;
  }
  return pts;
}
function expand(points, distance) {
  if (points.length < 3 || distance === 0) return points.map((p) => ({ ...p }));
  const n = points.length;
  const orientation = signedArea(points) >= 0 ? -1 : 1;
  const result = [];
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];
    const edge1 = normalizeVector({ x: curr.x - prev.x, y: curr.y - prev.y });
    const edge2 = normalizeVector({ x: next.x - curr.x, y: next.y - curr.y });
    const normal1 = { x: -edge1.y * orientation, y: edge1.x * orientation };
    const normal2 = { x: -edge2.y * orientation, y: edge2.x * orientation };
    let bisector = { x: normal1.x + normal2.x, y: normal1.y + normal2.y };
    const bisectorLen = Math.hypot(bisector.x, bisector.y);
    if (bisectorLen < 1e-6) {
      bisector = normal1;
    } else {
      bisector = { x: bisector.x / bisectorLen, y: bisector.y / bisectorLen };
    }
    const cosHalfAngle = bisector.x * normal1.x + bisector.y * normal1.y;
    const scaleFactor = Math.abs(cosHalfAngle) > 1e-6 ? 1 / cosHalfAngle : 1;
    result.push({
      x: curr.x + bisector.x * distance * scaleFactor,
      y: curr.y + bisector.y * distance * scaleFactor
    });
  }
  return result;
}
function signedArea(points) {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const p0 = points[i];
    const p1 = points[(i + 1) % points.length];
    area += p0.x * p1.y - p1.x * p0.y;
  }
  return area / 2;
}
function normalizeVector(v) {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-9) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}
function toSvgPath(points, close = true) {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  let d = `M ${first.x} ${first.y}`;
  for (const p of rest) d += ` L ${p.x} ${p.y}`;
  if (close) d += " Z";
  return d;
}
function serializePoints(points) {
  return points.map((p) => `${p.x},${p.y}`).join(" ");
}
function deserializePoints(value) {
  return value.trim().split(/\s+/).filter(Boolean).map((pair) => {
    const [x, y] = pair.split(",").map(Number);
    return { x: x ?? 0, y: y ?? 0 };
  });
}

// src/core/geometry/point-in-polygon.ts
function pointInPolygon(point, polygon) {
  if (polygon.length < 3) return false;
  let inside = false;
  const { x, y } = point;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersects = yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}
function pointInBounds(point, b) {
  return point.x >= b.x && point.x <= b.x + b.width && point.y >= b.y && point.y <= b.y + b.height;
}

// src/core/geometry/bbox.ts
function bboxToPolygon(bbox) {
  const { x, y, width, height } = bbox;
  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height }
  ];
}

// src/core/geometry/mask.ts
function isOpaque(buf, x, y, threshold) {
  if (x < 0 || y < 0 || x >= buf.width || y >= buf.height) return false;
  const channels = buf.channels ?? 1;
  const offset = buf.alphaOffset ?? 0;
  const index = (y * buf.width + x) * channels + offset;
  return buf.data[index] >= threshold;
}
function traceContour(buf, threshold = 128) {
  const start = findStartPixel(buf, threshold);
  if (!start) return [];
  const directions = [
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
    { x: -1, y: 1 },
    { x: -1, y: 0 },
    { x: -1, y: -1 },
    { x: 0, y: -1 },
    { x: 1, y: -1 }
  ];
  const contour = [];
  let current = start;
  let backtrackDir = 6;
  const maxSteps = buf.width * buf.height * 4;
  let steps = 0;
  do {
    contour.push({ x: current.x, y: current.y });
    let found = false;
    for (let i = 0; i < 8; i++) {
      const dirIndex = (backtrackDir + 1 + i) % 8;
      const dir = directions[dirIndex];
      const nx = current.x + dir.x;
      const ny = current.y + dir.y;
      if (isOpaque(buf, nx, ny, threshold)) {
        backtrackDir = (dirIndex + 4) % 8;
        current = { x: nx, y: ny };
        found = true;
        break;
      }
    }
    if (!found) break;
    steps++;
  } while ((current.x !== start.x || current.y !== start.y) && steps < maxSteps);
  return contour;
}
function findStartPixel(buf, threshold) {
  for (let y = 0; y < buf.height; y++) {
    for (let x = 0; x < buf.width; x++) {
      if (isOpaque(buf, x, y, threshold)) return { x, y };
    }
  }
  return null;
}

// src/core/coords.ts
function geometryToPolygon(object) {
  const { geometry } = object;
  if (geometry.type === "polygon") return geometry.points;
  if (geometry.type === "bbox") return bboxToPolygon(geometry);
  if (geometry.encoding === "png-alpha" && geometry.data) {
    const bytes = base64ToBytes(geometry.data);
    return traceContour({ data: bytes, width: geometry.width, height: geometry.height, channels: 1 });
  }
  return bboxToPolygon(object.bounds ?? { x: 0, y: 0, width: 0, height: 0 });
}
function base64ToBytes(base64) {
  if (typeof atob === "function") {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  return new Uint8Array(Buffer.from(base64, "base64"));
}
function toNormalizedDocument(doc) {
  const { width, height } = doc.image;
  const objects = doc.objects.map((object, index) => {
    const pixelPolygon = geometryToPolygon(object);
    const normalizedPoints = normalize(pixelPolygon, width, height);
    const normalizedCenter = toNormalizedPoint(object.center, width, height);
    const normalizedBounds = toNormalizedBounds(object.bounds, width, height);
    const zIndex = typeof object.metadata?.zIndex === "number" ? object.metadata.zIndex : index;
    return {
      id: object.id,
      label: object.label,
      polygon: { points: normalizedPoints },
      center: normalizedCenter,
      bounds: normalizedBounds,
      content: object.content,
      metadata: object.metadata,
      zIndex
    };
  });
  return { version: "1.0", image: doc.image, objects };
}
function toNormalizedPoint(point, imageWidth, imageHeight) {
  if (imageWidth === 0 || imageHeight === 0) return { x: 0, y: 0 };
  return { x: point.x / imageWidth, y: point.y / imageHeight };
}
function toNormalizedBounds(b, imageWidth, imageHeight) {
  if (imageWidth === 0 || imageHeight === 0) return { x: 0, y: 0, width: 0, height: 0 };
  return {
    x: b.x / imageWidth,
    y: b.y / imageHeight,
    width: b.width / imageWidth,
    height: b.height / imageHeight
  };
}
function toRenderedPolygon(polygon, renderedWidth, renderedHeight) {
  return polygon.map((p) => ({ x: p.x * renderedWidth, y: p.y * renderedHeight }));
}
function deriveCenterAndBounds(pixelPolygon) {
  return { center: centroid(pixelPolygon), bounds: bounds(pixelPolygon) };
}

// src/core/serialize.ts
var SegmentationValidationError = class extends Error {
  constructor(message, issues) {
    super(message);
    this.issues = issues;
    this.name = "SegmentationValidationError";
  }
};
function validateDocument(value) {
  const issues = [];
  if (typeof value !== "object" || value === null) {
    return ["document must be an object"];
  }
  const doc = value;
  if (doc.version !== "1.0") issues.push(`unsupported version: ${String(doc.version)}`);
  if (!doc.image) issues.push("missing `image`");
  else {
    if (typeof doc.image.src !== "string" || doc.image.src.length === 0) issues.push("image.src must be a non-empty string");
    if (typeof doc.image.width !== "number" || doc.image.width <= 0) issues.push("image.width must be a positive number");
    if (typeof doc.image.height !== "number" || doc.image.height <= 0) issues.push("image.height must be a positive number");
  }
  if (!Array.isArray(doc.objects)) {
    issues.push("missing `objects` array");
  } else {
    const seenIds = /* @__PURE__ */ new Set();
    doc.objects.forEach((object, index) => {
      const prefix = `objects[${index}]`;
      if (!object || typeof object !== "object") {
        issues.push(`${prefix} must be an object`);
        return;
      }
      if (typeof object.id !== "string" || object.id.length === 0) {
        issues.push(`${prefix}.id must be a non-empty string`);
      } else if (seenIds.has(object.id)) {
        issues.push(`${prefix}.id "${object.id}" is duplicated`);
      } else {
        seenIds.add(object.id);
      }
      if (!object.geometry || typeof object.geometry.type !== "string") {
        issues.push(`${prefix}.geometry is missing or malformed`);
      } else if (!["polygon", "mask", "bbox"].includes(object.geometry.type)) {
        issues.push(`${prefix}.geometry.type "${object.geometry.type}" is not a known geometry type`);
      } else if (object.geometry.type === "polygon" && (!Array.isArray(object.geometry.points) || object.geometry.points.length < 3)) {
        issues.push(`${prefix}.geometry.points must have at least 3 points`);
      }
    });
  }
  return issues;
}
function loadDocument(raw) {
  const issues = validateDocument(raw);
  if (issues.length > 0) {
    throw new SegmentationValidationError(`invalid segmentation document (${issues.length} issue(s))`, issues);
  }
  const doc = raw;
  const objects = doc.objects.map((object) => fillDerivedFields(object));
  return { version: "1.0", image: doc.image, objects };
}
function fillDerivedFields(object) {
  if (object.center && object.bounds) return object;
  const polygon = geometryToPolygon(object);
  const derived = deriveCenterAndBounds(polygon);
  return {
    ...object,
    center: object.center ?? derived.center,
    bounds: object.bounds ?? derived.bounds
  };
}
function normalizeDocument(raw) {
  return loadDocument(raw);
}
function exportNormalizedDocument(raw) {
  return toNormalizedDocument(loadDocument(raw));
}
function serializeDocument(doc) {
  return JSON.stringify(doc, null, 2);
}

// src/core/spatial-index.ts
var SpatialHash = class {
  constructor(objects, cellSize = 0.05) {
    this.cells = /* @__PURE__ */ new Map();
    this.objectsById = /* @__PURE__ */ new Map();
    this.cellSize = cellSize;
    for (const object of objects) this.insert(object);
  }
  insert(object) {
    this.objectsById.set(object.id, object);
    const b = bounds(object.polygon.points);
    const minCellX = Math.floor(b.x / this.cellSize);
    const maxCellX = Math.floor((b.x + b.width) / this.cellSize);
    const minCellY = Math.floor(b.y / this.cellSize);
    const maxCellY = Math.floor((b.y + b.height) / this.cellSize);
    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cy = minCellY; cy <= maxCellY; cy++) {
        const key = `${cx}:${cy}`;
        const bucket = this.cells.get(key);
        if (bucket) bucket.push(object.id);
        else this.cells.set(key, [object.id]);
      }
    }
  }
  candidatesAt(point) {
    const cx = Math.floor(point.x / this.cellSize);
    const cy = Math.floor(point.y / this.cellSize);
    const ids = this.cells.get(`${cx}:${cy}`);
    if (!ids) return [];
    const seen = /* @__PURE__ */ new Set();
    const result = [];
    for (const id of ids) {
      if (seen.has(id)) continue;
      seen.add(id);
      const obj = this.objectsById.get(id);
      if (obj) result.push(obj);
    }
    return result;
  }
  /** Topmost object (highest zIndex) whose polygon contains `point`, or null. */
  queryPoint(point) {
    const candidates = this.candidatesAt(point);
    let best = null;
    for (const candidate of candidates) {
      if (!pointInPolygon(point, candidate.polygon.points)) continue;
      if (!best || candidate.zIndex > best.zIndex) best = candidate;
    }
    return best;
  }
};

// src/core/providers/manual.ts
var ManualProvider = class {
  constructor() {
    this.name = "manual";
  }
  async segment(_image, options) {
    const objects = options?.objects ?? [];
    return {
      objects: objects.map((object) => ({ geometry: object.geometry, label: object.label }))
    };
  }
};

// src/core/providers/bbox.ts
var BboxProvider = class {
  constructor() {
    this.name = "bbox";
  }
  async segment(_image, options) {
    const regions = options?.regions ?? [];
    return {
      objects: regions.map((region) => ({
        label: region.label,
        geometry: { type: "bbox", x: region.x, y: region.y, width: region.width, height: region.height }
      }))
    };
  }
};

// src/core/providers/registry.ts
var providers = /* @__PURE__ */ new Map();
function registerProvider(provider) {
  providers.set(provider.name, provider);
}
function getProvider(name) {
  const provider = providers.get(name);
  if (!provider) {
    const available = [...providers.keys()].join(", ");
    throw new Error(`Unknown segmentation provider "${name}". Registered providers: ${available}`);
  }
  return provider;
}
function listProviders() {
  return [...providers.keys()];
}
registerProvider(new ManualProvider());
registerProvider(new BboxProvider());

// src/core/engine/interaction-engine.ts
var InteractionEngine = class {
  constructor(document, options = {}) {
    this.document = document;
    this.options = options;
    this.hoveredId = null;
    this.selectedId = null;
    this.disabledIds = /* @__PURE__ */ new Set();
    this.objectsById = /* @__PURE__ */ new Map();
    this.listeners = /* @__PURE__ */ new Set();
    this.objectListeners = /* @__PURE__ */ new Map();
    this.spatialIndex = null;
    this.callbacks = options.callbacks ?? {};
    this.indexDocument(document);
  }
  indexDocument(document) {
    this.objectsById.clear();
    for (const object of document.objects) this.objectsById.set(object.id, object);
    this.spatialIndex = this.options.useSpatialIndex ? new SpatialHash(document.objects) : null;
  }
  setDocument(document) {
    this.document = document;
    this.indexDocument(document);
    this.notifyAll();
  }
  getObject(id) {
    return this.objectsById.get(id);
  }
  /** Topmost object at a normalized point, or null. Falls back to a plain O(n) scan when the spatial index is disabled. */
  getObjectAtPoint(point) {
    if (this.spatialIndex) return this.spatialIndex.queryPoint(point);
    let best = null;
    for (const object of this.document.objects) {
      const box = bounds(object.polygon.points);
      if (!pointInBounds(point, box)) continue;
      if (!pointInPolygon(point, object.polygon.points)) continue;
      if (!best || object.zIndex > best.zIndex) best = object;
    }
    return best;
  }
  getState(id) {
    if (this.disabledIds.has(id)) return "disabled";
    if (this.selectedId === id) return "selected";
    if (this.hoveredId === id) return "hover";
    return "default";
  }
  getHoveredId() {
    return this.hoveredId;
  }
  getSelectedId() {
    return this.selectedId;
  }
  setHovered(id) {
    if (this.hoveredId === id) return;
    const prevId = this.hoveredId;
    this.hoveredId = id;
    if (prevId) {
      const prevObject = this.objectsById.get(prevId);
      if (prevObject) this.callbacks.onLeave?.(prevObject);
      this.notifyObject(prevId);
    }
    if (id) {
      const object = this.objectsById.get(id);
      if (object) this.callbacks.onHover?.(object);
      this.notifyObject(id);
    }
    this.notifyAll();
  }
  /** Selecting the already-selected object deselects it (toggle), matching common hotspot UX. */
  setSelected(id) {
    if (this.selectedId === id) return;
    const prevId = this.selectedId;
    this.selectedId = id;
    if (prevId) {
      const prevObject = this.objectsById.get(prevId);
      if (prevObject) this.callbacks.onDeselect?.(prevObject);
      this.notifyObject(prevId);
    }
    if (id) {
      const object = this.objectsById.get(id);
      if (object) this.callbacks.onSelect?.(object);
      this.notifyObject(id);
    }
    this.notifyAll();
  }
  toggleSelected(id) {
    this.setSelected(this.selectedId === id ? null : id);
  }
  setDisabled(ids) {
    this.disabledIds.clear();
    for (const id of ids) this.disabledIds.add(id);
    this.notifyAll();
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  /** Subscribe to changes for a single object's state only — the scoped path used by `useSegObject`. */
  subscribeObject(id, listener) {
    let bucket = this.objectListeners.get(id);
    if (!bucket) {
      bucket = /* @__PURE__ */ new Set();
      this.objectListeners.set(id, bucket);
    }
    bucket.add(listener);
    return () => bucket.delete(listener);
  }
  notifyAll() {
    for (const listener of this.listeners) listener();
  }
  notifyObject(id) {
    const bucket = this.objectListeners.get(id);
    if (!bucket) return;
    for (const listener of bucket) listener();
  }
};

// src/core/engine/effects.ts
var DEFAULT_TRANSITION = "150ms ease-out";
var DEFAULT_EFFECTS = {
  hover: { brightness: 1.08, glow: 0.35, outline: true, transition: DEFAULT_TRANSITION },
  selected: { scale: 1.03, translateY: -8, glow: true, transition: "220ms ease-out" },
  active: { brightness: 1.12, scale: 1.02, transition: DEFAULT_TRANSITION },
  disabled: { opacity: 0.4, transition: DEFAULT_TRANSITION }
};
function resolveEffect(state, overrides) {
  if (state === "default") return void 0;
  return { ...DEFAULT_EFFECTS[state], ...overrides?.[state] };
}
function effectToCssVars(effect) {
  if (!effect) {
    return {
      "--seg-brightness": "1",
      "--seg-opacity": "1",
      "--seg-scale": "1",
      "--seg-translate-x": "0px",
      "--seg-translate-y": "0px",
      "--seg-glow": "0",
      "--seg-outline": "0",
      "--seg-blur": "0px",
      "--seg-transition": DEFAULT_TRANSITION
    };
  }
  const glow = effect.glow === true ? 0.4 : effect.glow === false || effect.glow === void 0 ? 0 : effect.glow;
  return {
    "--seg-brightness": String(effect.brightness ?? 1),
    "--seg-opacity": String(effect.opacity ?? 1),
    "--seg-scale": String(effect.scale ?? 1),
    "--seg-translate-x": `${effect.translateX ?? 0}px`,
    "--seg-translate-y": `${effect.translateY ?? 0}px`,
    "--seg-glow": String(glow),
    "--seg-outline": effect.outline ? "1" : "0",
    "--seg-blur": `${effect.blur ?? 0}px`,
    "--seg-transition": effect.transition ?? DEFAULT_TRANSITION
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BboxProvider,
  DEFAULT_EFFECTS,
  DEFAULT_TRANSITION,
  InteractionEngine,
  ManualProvider,
  SegmentationValidationError,
  SpatialHash,
  bboxToPolygon,
  bounds,
  centroid,
  denormalize,
  deriveCenterAndBounds,
  deserializePoints,
  effectToCssVars,
  expand,
  exportNormalizedDocument,
  geometryToPolygon,
  getProvider,
  listProviders,
  loadDocument,
  normalize,
  normalizeDocument,
  pointInBounds,
  pointInPolygon,
  registerProvider,
  rescaleToSpace,
  resolveEffect,
  scale,
  serializeDocument,
  serializePoints,
  simplify,
  smooth,
  toNormalizedBounds,
  toNormalizedDocument,
  toNormalizedPoint,
  toRenderedPolygon,
  toSvgPath,
  traceContour,
  translate,
  validateDocument
});
//# sourceMappingURL=index.cjs.map