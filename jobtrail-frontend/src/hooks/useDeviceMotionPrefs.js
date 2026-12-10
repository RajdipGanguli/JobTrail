import { useState, useEffect } from "react";

function readQuery(query, fallback = false) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return fallback;
  }
  return window.matchMedia(query).matches;
}

export function useDeviceMotionPrefs() {
  const [prefs, setPrefs] = useState(() => ({
    prefersReducedMotion: readQuery("(prefers-reduced-motion: reduce)", false),
    isFinePointer: readQuery("(hover: hover) and (pointer: fine)", true),
    isDesktopWidth: readQuery("(min-width: 768px)", true),
  }));

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const mqDesktop = window.matchMedia("(min-width: 768px)");

    const update = () => {
      setPrefs({
        prefersReducedMotion: mqMotion.matches,
        isFinePointer: mqPointer.matches,
        isDesktopWidth: mqDesktop.matches,
      });
    };

    update();
    mqMotion.addEventListener?.("change", update);
    mqPointer.addEventListener?.("change", update);
    mqDesktop.addEventListener?.("change", update);

    return () => {
      mqMotion.removeEventListener?.("change", update);
      mqPointer.removeEventListener?.("change", update);
      mqDesktop.removeEventListener?.("change", update);
    };
  }, []);

  return prefs;
}
