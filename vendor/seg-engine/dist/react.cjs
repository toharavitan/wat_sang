"use client";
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

// src/react/index.ts
var react_exports = {};
__export(react_exports, {
  SegImage: () => SegImage,
  SegImageContext: () => SegImageContext,
  SegObjectLayer: () => SegObjectLayer,
  useSegImageContext: () => useSegImageContext,
  useSegInteraction: () => useSegInteraction,
  useSegObject: () => useSegObject,
  useSegmentation: () => useSegmentation
});
module.exports = __toCommonJS(react_exports);

// src/react/SegImage.tsx
var import_react3 = require("react");
var import_seg_engine2 = require("seg_engine");

// src/react/context.ts
var import_react = require("react");
var SegImageContext = (0, import_react.createContext)(null);
function useSegImageContext() {
  const ctx = (0, import_react.useContext)(SegImageContext);
  if (!ctx) {
    throw new Error("seg_engine/react hooks must be used inside a <SegImage> component.");
  }
  return ctx;
}

// src/react/SegObjectLayer.tsx
var import_react2 = require("react");
var import_seg_engine = require("seg_engine");
var import_jsx_runtime = require("react/jsx-runtime");
function resolveObjectIdFromTarget(target) {
  if (!(target instanceof Element)) return null;
  const el = target.closest("[data-object-id]");
  return el?.getAttribute("data-object-id") ?? null;
}
function SegObjectLayer({ mode = "interactive", onPointerObject, onTapObject }) {
  const { document, effects } = useSegImageContext();
  const { width, height } = document.image;
  const handlePointerMove = (0, import_react2.useCallback)(
    (event) => {
      onPointerObject?.(resolveObjectIdFromTarget(event.target), event);
    },
    [onPointerObject]
  );
  const handlePointerLeave = (0, import_react2.useCallback)(
    (event) => {
      onPointerObject?.(null, event);
    },
    [onPointerObject]
  );
  const handlePointerDown = (0, import_react2.useCallback)(
    (event) => {
      onTapObject?.(resolveObjectIdFromTarget(event.target), event);
    },
    [onTapObject]
  );
  const hitAreasVisible = mode === "hitAreas";
  const outlineOnly = mode === "outline";
  const showOverlay = mode === "overlay" || mode === "mask";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "svg",
    {
      className: "seg-object-layer",
      viewBox: `0 0 ${width} ${height}`,
      preserveAspectRatio: "none",
      style: { position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "manipulation" },
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
      onPointerDown: handlePointerDown,
      children: document.objects.map((object) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        SegObjectPath,
        {
          object,
          imageWidth: width,
          imageHeight: height,
          effects,
          forceVisible: hitAreasVisible || outlineOnly || showOverlay,
          overlayFill: showOverlay
        },
        object.id
      ))
    }
  );
}
function SegObjectPath({ object, imageWidth, imageHeight, effects, forceVisible, overlayFill }) {
  const { engine } = useSegImageContext();
  const subscribe = (0, import_react2.useCallback)((onStoreChange) => engine.subscribeObject(object.id, onStoreChange), [engine, object.id]);
  const getSnapshot = (0, import_react2.useCallback)(() => engine.getState(object.id), [engine, object.id]);
  const state = (0, import_react2.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
  const pixelPoints = (0, import_seg_engine.toRenderedPolygon)(object.polygon.points, imageWidth, imageHeight);
  const d = pathFromPoints(pixelPoints);
  const effect = (0, import_seg_engine.resolveEffect)(state, effects);
  const cssVars = (0, import_seg_engine.effectToCssVars)(effect);
  const centerX = object.center.x * imageWidth;
  const centerY = object.center.y * imageHeight;
  const style = {
    transformBox: "fill-box",
    transformOrigin: `${object.center.x * 100}% ${object.center.y * 100}%`,
    transform: `translate(var(--seg-translate-x), var(--seg-translate-y)) scale(var(--seg-scale))`,
    transition: `transform var(--seg-transition), filter var(--seg-transition), opacity var(--seg-transition)`,
    filter: `brightness(var(--seg-brightness)) blur(var(--seg-blur)) ${effect?.glow ? `drop-shadow(0 0 calc(var(--seg-glow) * 16px) rgba(255,255,255,var(--seg-glow)))` : ""}`,
    opacity: "var(--seg-opacity)",
    ...cssVars
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "path",
    {
      "data-object-id": object.id,
      d,
      style,
      fill: overlayFill ? "rgba(80,140,255,0.28)" : "transparent",
      stroke: effect?.outline || forceVisible ? "white" : "none",
      strokeOpacity: effect?.outline ? "calc(var(--seg-outline))" : forceVisible ? 0.6 : 0,
      strokeWidth: Math.max(imageWidth, imageHeight) * 25e-4,
      vectorEffect: "non-scaling-stroke",
      pointerEvents: overlayFill || !overlayFill ? "fill" : "none",
      "data-object-label": object.label,
      "data-cx": centerX,
      "data-cy": centerY
    }
  );
}
function pathFromPoints(points) {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  let d = `M ${first.x} ${first.y}`;
  for (const p of rest) d += ` L ${p.x} ${p.y}`;
  return d + " Z";
}

// src/react/SegImage.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function isNormalized(doc) {
  return Array.isArray(doc.objects) && doc.objects.every((o) => "polygon" in o);
}
function toNormalized(doc) {
  if (isNormalized(doc)) return doc;
  return (0, import_seg_engine2.toNormalizedDocument)((0, import_seg_engine2.loadDocument)(doc));
}
function SegImage({
  src,
  alt = "",
  segmentation,
  effects,
  interaction,
  mode = "interactive",
  className,
  style,
  useSpatialIndex,
  onObjectHover,
  onObjectLeave,
  onObjectSelect,
  onObjectDeselect,
  children
}) {
  const document = (0, import_react3.useMemo)(() => toNormalized(segmentation), [segmentation]);
  const engineRef = (0, import_react3.useRef)(null);
  if (!engineRef.current) {
    engineRef.current = new import_seg_engine2.InteractionEngine(document, {
      useSpatialIndex,
      callbacks: {
        onHover: onObjectHover,
        onLeave: onObjectLeave,
        onSelect: onObjectSelect,
        onDeselect: onObjectDeselect
      }
    });
  }
  const engine = engineRef.current;
  (0, import_react3.useEffect)(() => {
    engine.setDocument(document);
  }, [engine, document]);
  const subscribe = (0, import_react3.useCallback)((onChange) => engine.subscribe(onChange), [engine]);
  const getSnapshot = (0, import_react3.useCallback)(() => `${engine.getHoveredId() ?? ""}:${engine.getSelectedId() ?? ""}`, [engine]);
  (0, import_react3.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
  const hoveredId = engine.getHoveredId();
  const selectedId = engine.getSelectedId();
  const hovered = hoveredId ? engine.getObject(hoveredId) ?? null : null;
  const selected = selectedId ? engine.getObject(selectedId) ?? null : null;
  const hoverEnabled = interaction?.hover !== "none";
  const selectionEnabled = interaction?.selection !== "none";
  const handlePointerObject = (0, import_react3.useCallback)(
    (id) => {
      if (hoverEnabled) engine.setHovered(id);
    },
    [engine, hoverEnabled]
  );
  const handleTapObject = (0, import_react3.useCallback)(
    (id) => {
      if (!selectionEnabled || id === null) return;
      engine.toggleSelected(id);
    },
    [engine, selectionEnabled]
  );
  const { width, height } = document.image;
  const aspectRatio = width && height ? `${width} / ${height}` : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className: ["seg-image", className].filter(Boolean).join(" "),
      style: { position: "relative", width: "100%", aspectRatio, overflow: "visible", ...style },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "img",
          {
            src,
            alt,
            draggable: false,
            style: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(SegImageContext.Provider, { value: { engine, document, effects }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(SegObjectLayer, { mode, onPointerObject: handlePointerObject, onTapObject: handleTapObject }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(HighlightLayer, { src, document, engine, effects })
        ] }),
        children?.({ hovered, selected })
      ]
    }
  );
}
function HighlightLayer({
  src,
  document,
  engine,
  effects
}) {
  const subscribe = (0, import_react3.useCallback)((onChange) => engine.subscribe(onChange), [engine]);
  const getSnapshot = (0, import_react3.useCallback)(() => `${engine.getHoveredId() ?? ""}:${engine.getSelectedId() ?? ""}`, [engine]);
  (0, import_react3.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
  const activeIds = new Set([engine.getHoveredId(), engine.getSelectedId()].filter((id) => id !== null));
  if (activeIds.size === 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_jsx_runtime2.Fragment, { children: [...activeIds].map((id) => {
    const object = document.objects.find((o) => o.id === id);
    if (!object) return null;
    const state = engine.getState(id);
    const effect = (0, import_seg_engine2.resolveEffect)(state, effects);
    if (!effect || !effect.brightness && !effect.blur) return null;
    const clipPath = `polygon(${object.polygon.points.map((p) => `${p.x * 100}% ${p.y * 100}%`).join(", ")})`;
    const cssVars = (0, import_seg_engine2.effectToCssVars)(effect);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        "aria-hidden": true,
        style: {
          position: "absolute",
          inset: 0,
          clipPath,
          pointerEvents: "none",
          transition: `filter var(--seg-transition, 150ms ease-out)`,
          filter: `brightness(var(--seg-brightness)) blur(var(--seg-blur))`,
          ...cssVars
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "img",
          {
            src,
            alt: "",
            draggable: false,
            style: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }
          }
        )
      },
      id
    );
  }) });
}

// src/react/hooks/useSegmentation.ts
var import_react4 = require("react");
var import_seg_engine3 = require("seg_engine");
var import_seg_engine4 = require("seg_engine");
function useSegmentation(raw) {
  return (0, import_react4.useMemo)(() => {
    const document = (0, import_seg_engine3.toNormalizedDocument)((0, import_seg_engine3.loadDocument)(raw));
    const byId = new Map(document.objects.map((o) => [o.id, o]));
    return {
      document,
      objects: document.objects,
      getObjectById: (id) => byId.get(id),
      getObjectAtPoint: (point) => {
        let best = null;
        for (const object of document.objects) {
          if (!(0, import_seg_engine4.pointInPolygon)(point, object.polygon.points)) continue;
          if (!best || object.zIndex > best.zIndex) best = object;
        }
        return best;
      }
    };
  }, [raw]);
}

// src/react/hooks/useSegObject.ts
var import_react5 = require("react");
function useSegObject(id) {
  const { engine } = useSegImageContext();
  const subscribe = (0, import_react5.useCallback)((onChange) => engine.subscribeObject(id, onChange), [engine, id]);
  const getSnapshot = (0, import_react5.useCallback)(() => engine.getState(id), [engine, id]);
  const state = (0, import_react5.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
  return {
    state,
    isHovered: state === "hover",
    isSelected: state === "selected",
    isDisabled: state === "disabled",
    select: () => engine.setSelected(id),
    deselect: () => engine.setSelected(null),
    toggle: () => engine.toggleSelected(id)
  };
}

// src/react/hooks/useSegInteraction.ts
var import_react6 = require("react");
function useSegInteraction() {
  const { engine } = useSegImageContext();
  const subscribe = (0, import_react6.useCallback)((onChange) => engine.subscribe(onChange), [engine]);
  const getSnapshot = (0, import_react6.useCallback)(() => `${engine.getHoveredId() ?? ""}:${engine.getSelectedId() ?? ""}`, [engine]);
  (0, import_react6.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
  const hoveredId = engine.getHoveredId();
  const selectedId = engine.getSelectedId();
  return {
    hovered: hoveredId ? engine.getObject(hoveredId) ?? null : null,
    selected: selectedId ? engine.getObject(selectedId) ?? null : null,
    clearSelection: () => engine.setSelected(null)
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  SegImage,
  SegImageContext,
  SegObjectLayer,
  useSegImageContext,
  useSegInteraction,
  useSegObject,
  useSegmentation
});
//# sourceMappingURL=react.cjs.map