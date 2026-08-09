"use client";

// src/react/SegImage.tsx
import { useCallback as useCallback2, useEffect, useMemo, useRef, useSyncExternalStore as useSyncExternalStore2 } from "react";
import {
  InteractionEngine,
  effectToCssVars as effectToCssVars2,
  loadDocument,
  resolveEffect as resolveEffect2,
  toNormalizedDocument
} from "seg_engine";

// src/react/context.ts
import { createContext, useContext } from "react";
var SegImageContext = createContext(null);
function useSegImageContext() {
  const ctx = useContext(SegImageContext);
  if (!ctx) {
    throw new Error("seg_engine/react hooks must be used inside a <SegImage> component.");
  }
  return ctx;
}

// src/react/SegObjectLayer.tsx
import { useCallback, useSyncExternalStore } from "react";
import {
  effectToCssVars,
  resolveEffect,
  toRenderedPolygon
} from "seg_engine";
import { jsx } from "react/jsx-runtime";
function resolveObjectIdFromTarget(target) {
  if (!(target instanceof Element)) return null;
  const el = target.closest("[data-object-id]");
  return el?.getAttribute("data-object-id") ?? null;
}
function SegObjectLayer({ mode = "interactive", onPointerObject, onTapObject }) {
  const { document, effects } = useSegImageContext();
  const { width, height } = document.image;
  const handlePointerMove = useCallback(
    (event) => {
      onPointerObject?.(resolveObjectIdFromTarget(event.target), event);
    },
    [onPointerObject]
  );
  const handlePointerLeave = useCallback(
    (event) => {
      onPointerObject?.(null, event);
    },
    [onPointerObject]
  );
  const handlePointerDown = useCallback(
    (event) => {
      onTapObject?.(resolveObjectIdFromTarget(event.target), event);
    },
    [onTapObject]
  );
  const hitAreasVisible = mode === "hitAreas";
  const outlineOnly = mode === "outline";
  const showOverlay = mode === "overlay" || mode === "mask";
  return /* @__PURE__ */ jsx(
    "svg",
    {
      className: "seg-object-layer",
      viewBox: `0 0 ${width} ${height}`,
      preserveAspectRatio: "none",
      style: { position: "absolute", inset: 0, width: "100%", height: "100%", touchAction: "manipulation" },
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
      onPointerDown: handlePointerDown,
      children: document.objects.map((object) => /* @__PURE__ */ jsx(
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
  const subscribe = useCallback((onStoreChange) => engine.subscribeObject(object.id, onStoreChange), [engine, object.id]);
  const getSnapshot = useCallback(() => engine.getState(object.id), [engine, object.id]);
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const pixelPoints = toRenderedPolygon(object.polygon.points, imageWidth, imageHeight);
  const d = pathFromPoints(pixelPoints);
  const effect = resolveEffect(state, effects);
  const cssVars = effectToCssVars(effect);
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
  return /* @__PURE__ */ jsx(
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
import { Fragment, jsx as jsx2, jsxs } from "react/jsx-runtime";
function isNormalized(doc) {
  return Array.isArray(doc.objects) && doc.objects.every((o) => "polygon" in o);
}
function toNormalized(doc) {
  if (isNormalized(doc)) return doc;
  return toNormalizedDocument(loadDocument(doc));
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
  const document = useMemo(() => toNormalized(segmentation), [segmentation]);
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = new InteractionEngine(document, {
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
  useEffect(() => {
    engine.setDocument(document);
  }, [engine, document]);
  const subscribe = useCallback2((onChange) => engine.subscribe(onChange), [engine]);
  const getSnapshot = useCallback2(() => `${engine.getHoveredId() ?? ""}:${engine.getSelectedId() ?? ""}`, [engine]);
  useSyncExternalStore2(subscribe, getSnapshot, getSnapshot);
  const hoveredId = engine.getHoveredId();
  const selectedId = engine.getSelectedId();
  const hovered = hoveredId ? engine.getObject(hoveredId) ?? null : null;
  const selected = selectedId ? engine.getObject(selectedId) ?? null : null;
  const hoverEnabled = interaction?.hover !== "none";
  const selectionEnabled = interaction?.selection !== "none";
  const handlePointerObject = useCallback2(
    (id) => {
      if (hoverEnabled) engine.setHovered(id);
    },
    [engine, hoverEnabled]
  );
  const handleTapObject = useCallback2(
    (id) => {
      if (!selectionEnabled || id === null) return;
      engine.toggleSelected(id);
    },
    [engine, selectionEnabled]
  );
  const { width, height } = document.image;
  const aspectRatio = width && height ? `${width} / ${height}` : void 0;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: ["seg-image", className].filter(Boolean).join(" "),
      style: { position: "relative", width: "100%", aspectRatio, overflow: "visible", ...style },
      children: [
        /* @__PURE__ */ jsx2(
          "img",
          {
            src,
            alt,
            draggable: false,
            style: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }
          }
        ),
        /* @__PURE__ */ jsxs(SegImageContext.Provider, { value: { engine, document, effects }, children: [
          /* @__PURE__ */ jsx2(SegObjectLayer, { mode, onPointerObject: handlePointerObject, onTapObject: handleTapObject }),
          /* @__PURE__ */ jsx2(HighlightLayer, { src, document, engine, effects })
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
  const subscribe = useCallback2((onChange) => engine.subscribe(onChange), [engine]);
  const getSnapshot = useCallback2(() => `${engine.getHoveredId() ?? ""}:${engine.getSelectedId() ?? ""}`, [engine]);
  useSyncExternalStore2(subscribe, getSnapshot, getSnapshot);
  const activeIds = new Set([engine.getHoveredId(), engine.getSelectedId()].filter((id) => id !== null));
  if (activeIds.size === 0) return null;
  return /* @__PURE__ */ jsx2(Fragment, { children: [...activeIds].map((id) => {
    const object = document.objects.find((o) => o.id === id);
    if (!object) return null;
    const state = engine.getState(id);
    const effect = resolveEffect2(state, effects);
    if (!effect || !effect.brightness && !effect.blur) return null;
    const clipPath = `polygon(${object.polygon.points.map((p) => `${p.x * 100}% ${p.y * 100}%`).join(", ")})`;
    const cssVars = effectToCssVars2(effect);
    return /* @__PURE__ */ jsx2(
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
        children: /* @__PURE__ */ jsx2(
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
import { useMemo as useMemo2 } from "react";
import { loadDocument as loadDocument2, toNormalizedDocument as toNormalizedDocument2 } from "seg_engine";
import { pointInPolygon } from "seg_engine";
function useSegmentation(raw) {
  return useMemo2(() => {
    const document = toNormalizedDocument2(loadDocument2(raw));
    const byId = new Map(document.objects.map((o) => [o.id, o]));
    return {
      document,
      objects: document.objects,
      getObjectById: (id) => byId.get(id),
      getObjectAtPoint: (point) => {
        let best = null;
        for (const object of document.objects) {
          if (!pointInPolygon(point, object.polygon.points)) continue;
          if (!best || object.zIndex > best.zIndex) best = object;
        }
        return best;
      }
    };
  }, [raw]);
}

// src/react/hooks/useSegObject.ts
import { useCallback as useCallback3, useSyncExternalStore as useSyncExternalStore3 } from "react";
function useSegObject(id) {
  const { engine } = useSegImageContext();
  const subscribe = useCallback3((onChange) => engine.subscribeObject(id, onChange), [engine, id]);
  const getSnapshot = useCallback3(() => engine.getState(id), [engine, id]);
  const state = useSyncExternalStore3(subscribe, getSnapshot, getSnapshot);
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
import { useCallback as useCallback4, useSyncExternalStore as useSyncExternalStore4 } from "react";
function useSegInteraction() {
  const { engine } = useSegImageContext();
  const subscribe = useCallback4((onChange) => engine.subscribe(onChange), [engine]);
  const getSnapshot = useCallback4(() => `${engine.getHoveredId() ?? ""}:${engine.getSelectedId() ?? ""}`, [engine]);
  useSyncExternalStore4(subscribe, getSnapshot, getSnapshot);
  const hoveredId = engine.getHoveredId();
  const selectedId = engine.getSelectedId();
  return {
    hovered: hoveredId ? engine.getObject(hoveredId) ?? null : null,
    selected: selectedId ? engine.getObject(selectedId) ?? null : null,
    clearSelection: () => engine.setSelected(null)
  };
}
export {
  SegImage,
  SegImageContext,
  SegObjectLayer,
  useSegImageContext,
  useSegInteraction,
  useSegObject,
  useSegmentation
};
//# sourceMappingURL=react.js.map