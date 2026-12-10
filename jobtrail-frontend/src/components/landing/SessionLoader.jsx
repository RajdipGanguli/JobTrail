import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import LogoWordmark from "./LogoWordmark";

const STORAGE_KEY = "jobtrail_loaded";

export default function SessionLoader({ prefersReducedMotion = false }) {
  const [shouldShow, setShouldShow] = useState(() => {
    if (prefersReducedMotion || typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) !== "1";
    } catch {
      return false;
    }
  });
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    if (!shouldShow || prefersReducedMotion) return undefined;

    const duration = 820; // Ticks 0 -> 100 well under 1.2s total including fade
    const start = performance.now();
    let rafId = 0;
    let closeTimer = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Slight ease-out curve for crisp studio counter feel
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const value = Math.min(100, Math.round(eased * 100));
      setPercent(value);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        try {
          window.sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {
          // Ignore storage quota / privacy mode errors
        }
        closeTimer = window.setTimeout(() => {
          setShouldShow(false);
        }, 120);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(closeTimer);
    };
  }, [shouldShow, prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
          className="fixed inset-0 z-[60] bg-graphite text-cloud flex flex-col justify-between p-6 sm:p-10 pointer-events-none"
        >
          <div>
            <LogoWordmark className="text-2xl" />
          </div>

          <div className="flex items-end justify-between gap-4">
            <span className="mono-label text-cloud-muted">Loading</span>
            <span className="font-mono text-[64px] sm:text-[96px] font-medium leading-none tracking-[-0.04em] tabular-nums text-cloud">
              {String(percent).padStart(2, "0")}
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-cloud/10">
            <div
              className="h-full bg-sunshine origin-left will-change-transform"
              style={{ transform: `scaleX(${percent / 100})` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
