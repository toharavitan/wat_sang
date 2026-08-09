"use client";

// src/adapters/motion-engine/useSegReveal.ts
import {
  DURATION,
  EASING,
  fadeOut,
  reveal,
  useGSAPAnimation
} from "@leadstrikes/motion-engine";
function useSegReveal(target, active, options = {}) {
  useGSAPAnimation(
    () => {
      if (active) {
        reveal(target, {
          direction: options.direction ?? "up",
          distance: options.distance,
          duration: DURATION.fast,
          ease: EASING.premium
        });
      } else {
        fadeOut(target, { duration: DURATION.fast, ease: EASING.soft });
      }
    },
    { scope: target, dependencies: [active] }
  );
}

// src/adapters/motion-engine/useSegHoverEmphasis.ts
import { DURATION as DURATION2, EASING as EASING2, gsap, useGSAPAnimation as useGSAPAnimation2 } from "@leadstrikes/motion-engine";
function useSegHoverEmphasis(target, hovered, options = {}) {
  const { scale = 1.05, brightness = 1.1 } = options;
  useGSAPAnimation2(
    () => {
      if (!target.current) return;
      gsap.to(target.current, {
        scale: hovered ? scale : 1,
        filter: hovered ? `brightness(${brightness})` : "brightness(1)",
        duration: DURATION2.fast,
        ease: EASING2.soft
      });
    },
    { scope: target, dependencies: [hovered] }
  );
}
export {
  useSegHoverEmphasis,
  useSegReveal
};
//# sourceMappingURL=motion-engine.js.map