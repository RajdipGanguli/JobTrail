import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, MessageSquare, X } from "lucide-react";
import { useAsk } from "../../hooks/useAsk";
import RollingText from "./RollingText";

const MOBILE_MENU_ITEMS = [
  { id: "pipeline-demo", sectionKey: "pipeline", mono: "01", label: "Pipeline" },
  {
    id: "how-it-works",
    sectionKey: "how-it-works",
    mono: "02",
    label: "How it works",
  },
  {
    id: "what-it-does",
    sectionKey: "what-it-does",
    mono: "03",
    label: "What it does",
  },
  { id: "faq", sectionKey: "faq", mono: "05", label: "FAQ" },
];

const listVariants = {
  closed: { opacity: 0 },
  open: (reduced) => ({
    opacity: 1,
    transition: reduced
      ? { duration: 0.15 }
      : { delayChildren: 0.16, staggerChildren: 0.03 },
  }),
};

const itemVariants = {
  closed: (reduced) => (reduced ? { opacity: 0 } : { opacity: 0, y: 8 }),
  open: (reduced) =>
    reduced
      ? { opacity: 1, transition: { duration: 0.15 } }
      : {
          opacity: 1,
          y: 0,
          transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
        },
};

export default function FloatingPill({
  user,
  isVisible,
  activeSection,
  onScrollToSection,
  prefersReducedMotion,
  isDesktopWidth,
}) {
  const { toggleAsk, setPillHandlesAsk } = useAsk();
  const [menuOpen, setMenuOpen] = useState(false);
  const pillRef = useRef(null);

  useEffect(() => {
    setPillHandlesAsk(isVisible);
    return () => setPillHandlesAsk(false);
  }, [isVisible, setPillHandlesAsk]);

  // Close mobile menu on Escape or outside tap
  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const handlePointerDown = (e) => {
      if (pillRef.current && !pillRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [menuOpen]);

  const activePillKey =
    activeSection === "pipeline" || activeSection === "how-it-works"
      ? activeSection
      : null;

  const isMobileMenuOpen = !isDesktopWidth && menuOpen;

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Mobile backdrop when pill morphs open */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-30 bg-graphite/60 backdrop-blur-xs"
              aria-hidden="true"
            />
          )}

          <motion.div
            ref={pillRef}
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }
            }
            animate={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
            }
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.32,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
            className="fixed left-1/2 -translate-x-1/2 z-40"
          >
            {isDesktopWidth ? (
              /* Desktop Floating Pill */
              <nav
                aria-label="Floating navigation"
                className="bg-graphite-raised/95 backdrop-blur-md border border-cloud-border rounded-full px-2 py-1.5 flex items-center gap-1 shadow-2xl"
              >
                <button
                  type="button"
                  onClick={() => onScrollToSection("pipeline-demo")}
                  className={`rolling-trigger relative h-12 px-5 rounded-full text-sm font-medium inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer ${
                    activePillKey === "pipeline"
                      ? "text-cloud"
                      : "text-cloud-muted hover:text-cloud"
                  }`}
                >
                  <RollingText>Pipeline</RollingText>
                  {activePillKey === "pipeline" && (
                    <motion.span
                      layoutId="pill-active-indicator"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.15 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute bottom-2 left-5 right-5 h-[2px] bg-sunshine rounded-full"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onScrollToSection("how-it-works")}
                  className={`rolling-trigger relative h-12 px-5 rounded-full text-sm font-medium inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer ${
                    activePillKey === "how-it-works"
                      ? "text-cloud"
                      : "text-cloud-muted hover:text-cloud"
                  }`}
                >
                  <RollingText>How it works</RollingText>
                  {activePillKey === "how-it-works" && (
                    <motion.span
                      layoutId="pill-active-indicator"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.15 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute bottom-2 left-5 right-5 h-[2px] bg-sunshine rounded-full"
                    />
                  )}
                </button>

                <span
                  className="w-px h-5 bg-cloud-border mx-1"
                  aria-hidden="true"
                />

                <button
                  type="button"
                  onClick={toggleAsk}
                  className="rolling-trigger h-12 px-5 rounded-full text-sm font-medium text-cloud hover:text-sunshine inline-flex items-center gap-2 transition-colors focus-sunshine cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <RollingText>Ask</RollingText>
                </button>

                {user ? (
                  <Link
                    to="/dashboard"
                    className="rolling-trigger h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine transition-colors text-sm font-medium inline-flex items-center justify-center focus-sunshine"
                  >
                    <RollingText>Dashboard</RollingText>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="rolling-trigger h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine transition-colors text-sm font-medium inline-flex items-center justify-center focus-sunshine"
                  >
                    <RollingText>Sign in</RollingText>
                  </Link>
                )}
              </nav>
            ) : (
              /* Mobile Floating Pill that morphs into a menu panel */
              <motion.div
                layout={!prefersReducedMotion}
                drag={!prefersReducedMotion && menuOpen ? "y" : false}
                dragConstraints={{ top: 0, bottom: 160 }}
                dragElastic={{ top: 0, bottom: 0.35 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 55 || info.velocity.y > 280) {
                    setMenuOpen(false);
                  }
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15 }
                    : { type: "spring", stiffness: 340, damping: 32 }
                }
                className={`bg-graphite-raised border border-cloud-border shadow-2xl overflow-hidden ${
                  menuOpen
                    ? "w-[calc(100vw-2rem)] max-w-sm rounded-3xl p-4"
                    : "rounded-full px-2 py-1.5"
                }`}
              >
                {menuOpen ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-cloud-border">
                      <span className="mono-label text-cloud-muted pl-1">
                        Navigate
                      </span>
                      <button
                        type="button"
                        onClick={() => setMenuOpen(false)}
                        aria-label="Close navigation menu"
                        className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-cloud-muted hover:text-cloud focus-sunshine cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <motion.ul
                      variants={listVariants}
                      initial="closed"
                      animate="open"
                      custom={prefersReducedMotion}
                      className="space-y-1"
                    >
                      {MOBILE_MENU_ITEMS.map((item) => {
                        const isItemActive = activeSection === item.sectionKey;
                        return (
                          <motion.li
                            key={item.id}
                            variants={itemVariants}
                            custom={prefersReducedMotion}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false);
                                onScrollToSection(item.id);
                              }}
                              className={`w-full min-h-[44px] px-3 rounded-xl flex items-center justify-between text-left transition-colors focus-sunshine cursor-pointer ${
                                isItemActive
                                  ? "bg-graphite-surface text-cloud"
                                  : "text-cloud-muted hover:text-cloud"
                              }`}
                            >
                              <span className="inline-flex items-center gap-3">
                                <span className="font-mono text-xs text-sunshine tabular-nums">
                                  {item.mono}
                                </span>
                                <span className="text-base font-medium">
                                  {item.label}
                                </span>
                              </span>
                              {isItemActive && (
                                <span
                                  className="w-2 h-2 rounded-full bg-sunshine"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          </motion.li>
                        );
                      })}
                    </motion.ul>

                    <motion.div
                      variants={listVariants}
                      initial="closed"
                      animate="open"
                      custom={prefersReducedMotion}
                      className="pt-2 border-t border-cloud-border flex items-center gap-2"
                    >
                      <motion.button
                        variants={itemVariants}
                        custom={prefersReducedMotion}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          toggleAsk();
                        }}
                        className="h-12 flex-1 px-4 rounded-full border border-cloud-border text-cloud text-sm font-medium inline-flex items-center justify-center gap-2 focus-sunshine cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" aria-hidden="true" />
                        <span>Ask</span>
                      </motion.button>

                      <motion.div
                        variants={itemVariants}
                        custom={prefersReducedMotion}
                        className="flex-1"
                      >
                        <Link
                          to={user ? "/dashboard" : "/login"}
                          onClick={() => setMenuOpen(false)}
                          className="h-12 w-full px-4 rounded-full border border-cloud-outline text-cloud text-sm font-medium inline-flex items-center justify-center focus-sunshine"
                        >
                          {user ? "Dashboard" : "Sign in"}
                        </Link>
                      </motion.div>
                    </motion.div>
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMenuOpen(true)}
                      aria-expanded={menuOpen}
                      aria-label="Open navigation menu"
                      className="h-12 px-4 rounded-full text-sm font-medium text-cloud inline-flex items-center gap-2 focus-sunshine cursor-pointer"
                    >
                      <Menu className="w-4 h-4 text-sunshine" aria-hidden="true" />
                      <span>Menu</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleAsk}
                      className="h-12 px-4 rounded-full text-sm font-medium text-cloud inline-flex items-center gap-1.5 focus-sunshine cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Ask</span>
                    </button>

                    <Link
                      to={user ? "/dashboard" : "/login"}
                      className="h-12 px-5 rounded-full border border-cloud-outline text-cloud text-sm font-medium inline-flex items-center justify-center focus-sunshine"
                    >
                      {user ? "Dashboard" : "Sign in"}
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
