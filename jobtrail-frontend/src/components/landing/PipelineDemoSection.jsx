import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { Archive, Check, ExternalLink, RotateCcw, Search, X } from "lucide-react";
import {
  PIPELINE_DEMO_CARDS,
  PIPELINE_DEMO_TABS,
} from "../../data/demoApplications";
import SectionIndex from "./SectionIndex";
import StatusChip from "./StatusChip";
import { PostingArrowIcon } from "./AnimatedIcons";

const TAB_IDS = ["all", "interview", "offer"];

export default function PipelineDemoSection({ prefersReducedMotion = false }) {
  const [cards, setCards] = useState(PIPELINE_DEMO_CARDS);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Hold / context menu state
  const [holdingCardId, setHoldingCardId] = useState(null);
  const [contextMenu, setContextMenu] = useState(null); // { card, anchorCardId }

  // Swipe & underline geometry state
  const viewportRef = useRef(null);
  const tabRefs = useRef([]);
  const searchInputRef = useRef(null);
  const searchAreaRef = useRef(null);
  const holdTimerRef = useRef(null);
  const pressOriginRef = useRef({ x: 0, y: 0 });
  const touchGestureRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    axisLock: null,
  });

  const [viewportWidth, setViewportWidth] = useState(0);
  const [tabRects, setTabRects] = useState([
    { left: 0, width: 48 },
    { left: 72, width: 78 },
    { left: 174, width: 56 },
  ]);

  const trackX = useMotionValue(0);

  // Measure viewport width and tab rects for 60fps transform-only swipe + underline
  const measureGeometry = useCallback(() => {
    const vp = viewportRef.current;
    if (vp) {
      setViewportWidth(vp.clientWidth);
    }
    const rects = TAB_IDS.map((_, i) => {
      const btn = tabRefs.current[i];
      if (!btn) return { left: 0, width: 48 };
      return { left: btn.offsetLeft, width: btn.offsetWidth };
    });
    if (rects.some((r) => r.width > 0)) {
      setTabRects(rects);
    }
  }, []);

  useEffect(() => {
    measureGeometry();
    window.addEventListener("resize", measureGeometry);
    document.fonts?.ready?.then(measureGeometry);
    return () => window.removeEventListener("resize", measureGeometry);
  }, [measureGeometry]);

  // Snap trackX smoothly whenever activeTabIndex or viewportWidth updates
  useEffect(() => {
    const target = -activeTabIndex * viewportWidth;
    if (prefersReducedMotion || viewportWidth === 0) {
      trackX.set(target);
      return undefined;
    }
    const controls = animate(trackX, target, {
      type: "spring",
      stiffness: 340,
      damping: 34,
    });
    return () => controls.stop();
  }, [activeTabIndex, viewportWidth, prefersReducedMotion, trackX]);

  // Map trackX -> transform-only underline position and scaleX
  const safeWidth = viewportWidth > 0 ? viewportWidth : 1;
  const underlineX = useTransform(
    trackX,
    [-2 * safeWidth, -safeWidth, 0],
    [tabRects[2].left, tabRects[1].left, tabRects[0].left]
  );
  const baseTabWidth = tabRects[0].width > 0 ? tabRects[0].width : 48;
  const underlineScaleX = useTransform(
    trackX,
    [-2 * safeWidth, -safeWidth, 0],
    [
      tabRects[2].width / baseTabWidth,
      tabRects[1].width / baseTabWidth,
      tabRects[0].width / baseTabWidth,
    ]
  );

  // Global ⌘K / Ctrl+K shortcut focuses bottom demo search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close card shortcut menu on Escape or outside click
  useEffect(() => {
    if (!contextMenu) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") setContextMenu(null);
    };
    const handleOutside = () => {
      setContextMenu(null);
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [contextMenu]);

  // Clean up any long-press timer on unmount
  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  // Compute dynamic tab counts reflecting interactive demo mutations
  const tabCounts = useMemo(() => {
    const baseInterview = PIPELINE_DEMO_CARDS.filter(
      (c) => c.status === "Interview"
    ).length;
    const baseOffer = PIPELINE_DEMO_CARDS.filter(
      (c) => c.status === "Offer"
    ).length;
    const currInterview = cards.filter((c) => c.status === "Interview").length;
    const currOffer = cards.filter((c) => c.status === "Offer").length;

    return {
      all: 24 - (PIPELINE_DEMO_CARDS.length - cards.length),
      interview: 4 + (currInterview - baseInterview),
      offer: 2 + (currOffer - baseOffer),
    };
  }, [cards]);

  const isModified =
    cards.length !== PIPELINE_DEMO_CARDS.length ||
    cards.some((c, idx) => c.status !== PIPELINE_DEMO_CARDS[idx]?.status);

  const handleResetDemo = () => {
    setCards(PIPELINE_DEMO_CARDS);
    setContextMenu(null);
  };

  // Touch swipe handlers with 10px direction lock
  const handleTouchStart = (e) => {
    if (prefersReducedMotion || e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchGestureRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: performance.now(),
      axisLock: null,
    };
  };

  const handleTouchMove = (e) => {
    const g = touchGestureRef.current;
    if (!g.active || prefersReducedMotion || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - g.startX;
    const dy = touch.clientY - g.startY;

    if (!g.axisLock) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      g.axisLock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (g.axisLock === "y") return;

    // Horizontal swipe locked: cancel any card hold timer
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
      setHoldingCardId(null);
    }

    let clampedDx = dx;
    if (
      (activeTabIndex === 0 && dx > 0) ||
      (activeTabIndex === TAB_IDS.length - 1 && dx < 0)
    ) {
      clampedDx = dx * 0.25;
    }

    const base = -activeTabIndex * viewportWidth;
    trackX.set(base + clampedDx);
  };

  const handleTouchEnd = (e) => {
    const g = touchGestureRef.current;
    if (!g.active) return;
    g.active = false;

    if (g.axisLock !== "x" || prefersReducedMotion) return;

    const endTouch = e.changedTouches?.[0];
    const dx = endTouch ? endTouch.clientX - g.startX : 0;
    const dt = Math.max(1, performance.now() - g.startTime);
    const velocity = dx / dt;
    const threshold = Math.max(48, viewportWidth * 0.22);

    let nextIndex = activeTabIndex;
    if ((dx < -threshold || velocity < -0.35) && activeTabIndex < TAB_IDS.length - 1) {
      nextIndex = activeTabIndex + 1;
    } else if ((dx > threshold || velocity > 0.35) && activeTabIndex > 0) {
      nextIndex = activeTabIndex - 1;
    }

    if (nextIndex !== activeTabIndex) {
      setActiveTabIndex(nextIndex);
    } else {
      animate(trackX, -activeTabIndex * viewportWidth, {
        type: "spring",
        stiffness: 340,
        damping: 34,
      });
    }
  };

  // Desktop Arrow key navigation on tabs
  const handleTabKeyDown = (idx, e) => {
    let nextIdx = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % TAB_IDS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + TAB_IDS.length) % TAB_IDS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = TAB_IDS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTabIndex(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  // Long press (450ms) + Desktop right-click
  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingCardId(null);
  };

  const handleCardPointerDown = (card, e) => {
    if (e.button === 2) return;
    if (e.target.closest("a, button")) return;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };
    setHoldingCardId(card.id);

    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setHoldingCardId(null);
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(10);
      }
      setContextMenu({ card, anchorCardId: card.id });
    }, 450);
  };

  const handleCardPointerMove = (e) => {
    if (!holdTimerRef.current) return;
    const dx = Math.abs(e.clientX - pressOriginRef.current.x);
    const dy = Math.abs(e.clientY - pressOriginRef.current.y);
    if (dx > 10 || dy > 10) {
      clearHoldTimer();
    }
  };

  const handleCardContextMenu = (card, e) => {
    e.preventDefault();
    clearHoldTimer();
    setContextMenu({ card, anchorCardId: card.id });
  };

  const handleMoveToInterview = (cardId) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, status: "Interview" } : c))
    );
    setContextMenu(null);
  };

  const handleArchiveCard = (cardId) => {
    setCards((prev) => prev.filter((c) => c.id !== cardId));
    setContextMenu(null);
  };

  const handleOpenPosting = (url) => {
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    setContextMenu(null);
  };

  const q = searchQuery.trim().toLowerCase();
  const getFilteredForTab = (tabId) =>
    cards.filter((item) => {
      const matchesTab =
        tabId === "all" || item.status.toLowerCase() === tabId;
      const matchesSearch =
        !q ||
        item.role.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });

  const activePaneCount = getFilteredForTab(TAB_IDS[activeTabIndex]).length;

  return (
    <section
      id="pipeline-demo"
      data-section-id="pipeline"
      className="py-[96px] lg:py-[160px] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-3xl mb-10 sm:mb-12 space-y-4">
        <SectionIndex label="01 — Pipeline" />
        <h2 className="text-3xl sm:text-5xl font-display font-semibold text-cloud tracking-[-0.03em] leading-[1.05]">
          Everything in one board.
        </h2>
      </div>

      <div className="bg-graphite-raised border border-cloud-border rounded-2xl p-5 sm:p-8 space-y-6">
        {/* Top bar: Swipeable Tabs + optional Reset */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cloud-border pb-2">
          <div
            role="tablist"
            aria-label="Pipeline filter"
            className="relative flex items-center gap-6"
          >
            {PIPELINE_DEMO_TABS.map((tab, idx) => {
              const isActive = activeTabIndex === idx;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTabIndex(idx)}
                  onKeyDown={(e) => handleTabKeyDown(idx, e)}
                  className={`relative min-h-[44px] inline-flex items-center gap-2 text-sm font-medium transition-colors focus-sunshine cursor-pointer ${
                    isActive ? "text-cloud" : "text-cloud-muted hover:text-cloud"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-xs tabular-nums text-sunshine">
                    {tabCounts[tab.id]}
                  </span>
                </button>
              );
            })}

            {/* Sliding sunshine underline tracking swipe progress (transform only) */}
            <motion.span
              aria-hidden="true"
              style={
                viewportWidth > 0 && !prefersReducedMotion
                  ? {
                      x: underlineX,
                      scaleX: underlineScaleX,
                      width: baseTabWidth,
                      transformOrigin: "left center",
                    }
                  : {
                      left: tabRects[activeTabIndex].left,
                      width: tabRects[activeTabIndex].width,
                    }
              }
              className="absolute bottom-[-9px] h-[2px] bg-sunshine rounded-full pointer-events-none will-change-transform"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted">
              Right-click or hold card
            </span>
            {isModified && (
              <button
                type="button"
                onClick={handleResetDemo}
                className="min-h-[36px] px-3 rounded-full border border-cloud-border text-xs font-mono text-cloud-muted hover:text-cloud hover:border-sunshine transition-colors inline-flex items-center gap-1.5 focus-sunshine cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Swipeable cards viewport */}
        <div
          ref={viewportRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          className="overflow-hidden touch-pan-y select-none sm:select-auto"
        >
          {prefersReducedMotion ? (
            <div className="grid md:grid-cols-3 gap-5">
              {getFilteredForTab(TAB_IDS[activeTabIndex]).map((card) => (
                <DemoCard
                  key={card.id}
                  card={card}
                  isHolding={holdingCardId === card.id}
                  menuOpen={contextMenu?.anchorCardId === card.id}
                  prefersReducedMotion={prefersReducedMotion}
                  onPointerDown={handleCardPointerDown}
                  onPointerMove={handleCardPointerMove}
                  onPointerUp={clearHoldTimer}
                  onContextMenu={handleCardContextMenu}
                  onMoveToInterview={handleMoveToInterview}
                  onOpenPosting={handleOpenPosting}
                  onArchive={handleArchiveCard}
                />
              ))}
            </div>
          ) : (
            <motion.div
              style={viewportWidth > 0 ? { x: trackX } : undefined}
              className="flex will-change-transform"
            >
              {TAB_IDS.map((tabId, paneIdx) => {
                const paneCards = getFilteredForTab(tabId);
                return (
                  <div
                    key={tabId}
                    aria-hidden={activeTabIndex !== paneIdx}
                    style={
                      viewportWidth > 0 ? { width: viewportWidth } : undefined
                    }
                    className={`shrink-0 ${
                      viewportWidth === 0
                        ? activeTabIndex === paneIdx
                          ? "w-full"
                          : "hidden"
                        : ""
                    }`}
                  >
                    {paneCards.length === 0 ? (
                      <div className="py-12 text-center border border-cloud-border rounded-xl bg-graphite">
                        <p className="text-sm text-cloud-muted">
                          No matching applications in this view.
                        </p>
                      </div>
                    ) : (
                      <div className="grid md:grid-cols-3 gap-5">
                        {paneCards.map((card) => (
                          <DemoCard
                            key={`${tabId}-${card.id}`}
                            card={card}
                            isHolding={holdingCardId === card.id}
                            menuOpen={
                              activeTabIndex === paneIdx &&
                              contextMenu?.anchorCardId === card.id
                            }
                            prefersReducedMotion={prefersReducedMotion}
                            onPointerDown={handleCardPointerDown}
                            onPointerMove={handleCardPointerMove}
                            onPointerUp={clearHoldTimer}
                            onContextMenu={handleCardContextMenu}
                            onMoveToInterview={handleMoveToInterview}
                            onOpenPosting={handleOpenPosting}
                            onArchive={handleArchiveCard}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Bottom-anchored search within thumb reach; expands upward on focus */}
        <div ref={searchAreaRef} className="pt-2 relative">
          <AnimatePresence>
            {(isSearchFocused || searchQuery.length > 0) && (
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scaleY: 0.9 }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 1, y: 0, scaleY: 1 }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, scaleY: 0.9 }
                }
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "bottom center" }}
                className="mb-2 px-4 py-2.5 rounded-xl bg-graphite border border-cloud-border flex items-center justify-between gap-3 text-xs"
              >
                <span className="font-mono text-cloud-muted tabular-nums">
                  {activePaneCount}{" "}
                  {activePaneCount === 1 ? "match" : "matches"} in{" "}
                  {PIPELINE_DEMO_TABS[activeTabIndex].label}
                </span>
                <div className="flex items-center gap-3">
                  {searchQuery && (
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setSearchQuery("")}
                      className="font-mono text-sunshine hover:underline focus-sunshine cursor-pointer inline-flex items-center gap-1"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}
                  <span className="hidden sm:inline font-mono text-cloud-muted">
                    Esc to blur
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`relative transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSearchFocused && !prefersReducedMotion
                ? "-translate-y-0.5"
                : ""
            }`}
          >
            <Search
              className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-cloud-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.blur();
                }
              }}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by company or role"
              aria-label="Filter demo applications"
              className="w-full h-12 bg-graphite border border-cloud-border focus:border-sunshine rounded-full pl-11 pr-16 text-sm text-cloud placeholder:text-cloud-muted focus-sunshine transition-colors"
            />
            <kbd className="hidden sm:inline-block absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[11px] text-cloud-muted pointer-events-none">
              ⌘K
            </kbd>
          </div>
        </div>
      </div>
    </section>
  );
}

function DemoCard({
  card,
  isHolding,
  menuOpen,
  prefersReducedMotion,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onContextMenu,
  onMoveToInterview,
  onOpenPosting,
  onArchive,
}) {
  return (
    <motion.article
      animate={
        prefersReducedMotion
          ? undefined
          : { scale: isHolding ? 0.97 : 1 }
      }
      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
      onPointerDown={(e) => onPointerDown(card, e)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onPointerCancel={onPointerUp}
      onContextMenu={(e) => onContextMenu(card, e)}
      className="relative bg-graphite border border-cloud-border rounded-xl p-5 flex flex-col justify-between gap-4 select-none sm:select-text"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-semibold text-cloud text-lg leading-snug">
              {card.role}
            </h3>
            <p className="text-sm text-cloud-muted mt-0.5">{card.company}</p>
          </div>
          <StatusChip
            status={card.status}
            animateChange
            reducedMotion={prefersReducedMotion}
          />
        </div>

        <p className="mt-4 text-xs text-cloud-body bg-graphite-raised p-3 rounded-lg border border-cloud-border leading-relaxed">
          {card.note}
        </p>
      </div>

      <div className="flex items-center justify-between text-xs pt-3 border-t border-cloud-border gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud tabular-nums">
          {card.meta}
        </span>
        {card.accepted ? (
          <span className="inline-flex items-center gap-1 font-medium text-sunshine">
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{card.linkLabel}</span>
          </span>
        ) : (
          <a
            href={card.url}
            target="_blank"
            rel="noreferrer"
            className="group/link inline-flex items-center gap-1 font-medium text-cloud hover:text-sunshine transition-colors focus-sunshine rounded-sm min-h-[44px] px-1"
          >
            <span>{card.linkLabel}</span>
            <PostingArrowIcon className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {/* Hold / right-click shortcut menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 4 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 4 }
            }
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onPointerDown={(e) => e.stopPropagation()}
            role="menu"
            aria-label={`${card.company} shortcuts`}
            className="absolute right-3 bottom-12 z-20 w-52 bg-graphite-surface border border-cloud-outline rounded-xl p-1.5 shadow-2xl"
          >
            <button
              type="button"
              role="menuitem"
              disabled={card.status === "Interview"}
              onClick={() => onMoveToInterview(card.id)}
              className="w-full min-h-[44px] px-3 rounded-lg text-left text-xs font-medium text-cloud hover:bg-graphite-raised disabled:opacity-45 flex items-center justify-between focus-sunshine cursor-pointer"
            >
              <span>Move to Interview</span>
              {card.status === "Interview" && (
                <Check className="w-3.5 h-3.5 text-sunshine" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!card.url}
              onClick={() => onOpenPosting(card.url)}
              className="w-full min-h-[44px] px-3 rounded-lg text-left text-xs font-medium text-cloud hover:bg-graphite-raised disabled:opacity-45 flex items-center justify-between focus-sunshine cursor-pointer"
            >
              <span>Open posting</span>
              <ExternalLink className="w-3.5 h-3.5 text-cloud-muted" aria-hidden="true" />
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => onArchive(card.id)}
              className="w-full min-h-[44px] px-3 rounded-lg text-left text-xs font-medium text-cloud hover:bg-graphite-raised flex items-center justify-between focus-sunshine cursor-pointer"
            >
              <span>Archive</span>
              <Archive className="w-3.5 h-3.5 text-cloud-muted" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
