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

// src/adapters/motion-engine/index.ts
var motion_engine_exports = {};
__export(motion_engine_exports, {
  useSegHoverEmphasis: () => useSegHoverEmphasis,
  useSegReveal: () => useSegReveal
});
module.exports = __toCommonJS(motion_engine_exports);

// src/adapters/motion-engine/useSegReveal.ts
var import_motion_engine = require("@leadstrikes/motion-engine");
function useSegReveal(target, active, options = {}) {
  (0, import_motion_engine.useGSAPAnimation)(
    () => {
      if (active) {
        (0, import_motion_engine.reveal)(target, {
          direction: options.direction ?? "up",
          distance: options.distance,
          duration: import_motion_engine.DURATION.fast,
          ease: import_motion_engine.EASING.premium
        });
      } else {
        (0, import_motion_engine.fadeOut)(target, { duration: import_motion_engine.DURATION.fast, ease: import_motion_engine.EASING.soft });
      }
    },
    { scope: target, dependencies: [active] }
  );
}

// src/adapters/motion-engine/useSegHoverEmphasis.ts
var import_motion_engine2 = require("@leadstrikes/motion-engine");
function useSegHoverEmphasis(target, hovered, options = {}) {
  const { scale = 1.05, brightness = 1.1 } = options;
  (0, import_motion_engine2.useGSAPAnimation)(
    () => {
      if (!target.current) return;
      import_motion_engine2.gsap.to(target.current, {
        scale: hovered ? scale : 1,
        filter: hovered ? `brightness(${brightness})` : "brightness(1)",
        duration: import_motion_engine2.DURATION.fast,
        ease: import_motion_engine2.EASING.soft
      });
    },
    { scope: target, dependencies: [hovered] }
  );
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useSegHoverEmphasis,
  useSegReveal
});
//# sourceMappingURL=motion-engine.cjs.map