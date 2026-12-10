import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { X } from "lucide-react";
import LogoWordmark from "./LogoWordmark";

const EASE_OUT = [0.22, 1, 0.36, 1];

export default function SheetOverlay({
  title,
  onClose,
  isDesktopModal,
  prefersReducedMotion,
  children,
}) {
  const scrollContainerRef = useRef(null);
  const [isTitleCollapsed, setIsTitleCollapsed] = useState(false);

  // Mobile swipe-back motion value
  const sheetX = useMotionValue(0);
  const swipeRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    axisLock: null,
  });

  // Lock body scroll while sheet is open without touching scrollY
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Escape closes sheet
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleContainerScroll = (e) => {
    setIsTitleCollapsed(e.currentTarget.scrollTop > 48);
  };

  // Mobile touch swipe-back anywhere (disabled inside [data-no-swipe-back="true"])
  const handleTouchStart = (e) => {
    if (isDesktopModal || prefersReducedMotion || e.touches.length !== 1) return;
    if (e.target.closest('[data-no-swipe-back="true"]')) return;

    const touch = e.touches[0];
    swipeRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: performance.now(),
      axisLock: null,
    };
  };

  const handleTouchMove = (e) => {
    const g = swipeRef.current;
    if (!g.active || isDesktopModal || prefersReducedMotion || e.touches.length !== 1) {
      return;
    }

    const touch = e.touches[0];
    const dx = touch.clientX - g.startX;
    const dy = touch.clientY - g.startY;

    if (!g.axisLock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      g.axisLock = dx > 0 && Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (g.axisLock !== "x") return;
    sheetX.set(Math.max(0, dx));
  };

  const handleTouchEnd = (e) => {
    const g = swipeRef.current;
    if (!g.active) return;
    g.active = false;

    if (g.axisLock !== "x" || isDesktopModal || prefersReducedMotion) return;

    const endTouch = e.changedTouches?.[0];
    const dx = endTouch ? Math.max(0, endTouch.clientX - g.startX) : 0;
    const dt = Math.max(1, performance.now() - g.startTime);
    const velocity = dx / dt;
    const width = window.innerWidth || 390;

    if (dx > width * 0.35 || velocity > 0.45) {
      animate(sheetX, width, {
        duration: 0.22,
        ease: EASE_OUT,
        onComplete: onClose,
      });
    } else {
      animate(sheetX, 0, {
        type: "spring",
        stiffness: 360,
        damping: 34,
      });
    }
  };

  if (isDesktopModal) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: prefersReducedMotion ? 0.15 : 0.24, ease: EASE_OUT }}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-50 bg-graphite/75 backdrop-blur-sm flex items-center justify-center p-6"
      >
        <motion.div
          ref={scrollContainerRef}
          onScroll={handleContainerScroll}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, y: 12 }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : { opacity: 1, scale: 1, y: 0 }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, y: 12 }
          }
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.3, ease: EASE_OUT }}
          className="relative w-full max-w-lg max-h-[88vh] overflow-y-auto bg-graphite-raised border border-cloud-border rounded-2xl text-cloud shadow-2xl"
        >
          <div className="sticky top-0 z-20 h-14 px-6 bg-graphite-raised/95 backdrop-blur-md border-b border-cloud-border flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <LogoWordmark className="text-lg shrink-0" />
              <AnimatePresence mode="wait">
                {isTitleCollapsed && (
                  <motion.span
                    key={title}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="mono-label text-cloud-muted truncate"
                  >
                    {title}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] -mr-2 rounded-full inline-flex items-center justify-center text-cloud-muted hover:text-cloud hover:bg-graphite-surface transition-colors focus-sunshine cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="p-6 sm:p-8">{children}</div>
        </motion.div>
      </motion.div>
    );
  }

  // Mobile full-screen sheet with swipe-back anywhere
  return (
    <motion.div
      ref={scrollContainerRef}
      onScroll={handleContainerScroll}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={prefersReducedMotion ? undefined : { x: sheetX }}
      initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
      animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.34, ease: EASE_OUT }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-graphite text-cloud overflow-y-auto border-l border-cloud-border will-change-transform"
    >
      <div className="sticky top-0 z-20 h-14 px-4 bg-graphite/95 backdrop-blur-md border-b border-cloud-border flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <LogoWordmark className="text-lg shrink-0" />
          <AnimatePresence mode="wait">
            {isTitleCollapsed && (
              <motion.span
                key={title}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="mono-label text-cloud-muted truncate"
              >
                {title}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-cloud-muted hover:text-cloud focus-sunshine cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="px-4 py-8 max-w-md mx-auto">{children}</div>
    </motion.div>
  );
}
