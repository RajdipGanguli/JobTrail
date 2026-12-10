import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import LogoWordmark from "./LogoWordmark";
import RollingText from "./RollingText";

const SECTION_LABELS = {
  pipeline: "01 — Pipeline",
  "how-it-works": "02 — How it works",
  "what-it-does": "03 — What it does",
  shortcuts: "04 — Keyboard shortcuts",
  faq: "05 — FAQ",
};

export default function LandingHeader({
  user,
  activeSection,
  isHeroOut,
  onScrollToSection,
  prefersReducedMotion,
}) {
  const { scrollY } = useScroll();

  // Scroll-linked header compression (72px -> 52px) over first 80px using transform only
  const barScaleY = useTransform(scrollY, [0, 80], [1, 52 / 72]);
  const rowY = useTransform(scrollY, [0, 80], [0, -10]);
  const logoScale = useTransform(scrollY, [0, 80], [1, 0.85]);
  const ctaScale = useTransform(scrollY, [0, 80], [1, 0.916]);

  const collapsingLabel = SECTION_LABELS[activeSection] || null;

  return (
    <>
      {/* In-flow spacer matching initial 72px header height for zero layout shift */}
      <div className="h-[72px] shrink-0" aria-hidden="true" />

      <header className="fixed top-0 left-0 right-0 z-40 h-[72px] pointer-events-none">
        {/* Background bar compresses 72px -> 52px via scaleY only */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { scaleY: barScaleY, transformOrigin: "top center" }
          }
          className="absolute inset-0 bg-graphite/92 backdrop-blur-md border-b border-cloud-border will-change-transform pointer-events-auto"
        />

        <motion.div
          style={prefersReducedMotion ? undefined : { y: rowY }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4 pointer-events-auto will-change-transform"
        >
          <div className="flex items-center gap-4 min-w-0">
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { scale: logoScale, transformOrigin: "left center" }
              }
              className="will-change-transform shrink-0"
            >
              <Link
                to={user ? "/dashboard" : "/"}
                className="inline-flex items-center min-h-[44px] rounded-full focus-sunshine"
              >
                <LogoWordmark className="text-xl" />
              </Link>
            </motion.div>

            {/* Collapsing mono section label */}
            <AnimatePresence mode="wait">
              {collapsingLabel && (
                <motion.div
                  key={collapsingLabel}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                  }
                  animate={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                  }
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.15 : 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-flex items-center gap-2.5 min-w-0"
                >
                  <span
                    className="w-4 sm:w-6 h-[2px] bg-sunshine shrink-0"
                    aria-hidden="true"
                  />
                  <span className="mono-label text-cloud-muted truncate">
                    {collapsingLabel}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop nav fades when detached into bottom floating pill */}
          <nav
            aria-label="Primary"
            aria-hidden={isHeroOut}
            className={`hidden md:flex items-center gap-8 text-sm text-cloud-muted transition-opacity duration-200 ${
              isHeroOut ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
          >
            <button
              type="button"
              tabIndex={isHeroOut ? -1 : 0}
              onClick={() => onScrollToSection("pipeline-demo")}
              className="rolling-trigger min-h-[44px] px-1 hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>Pipeline</RollingText>
            </button>
            <button
              type="button"
              tabIndex={isHeroOut ? -1 : 0}
              onClick={() => onScrollToSection("how-it-works")}
              className="rolling-trigger min-h-[44px] px-1 hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>How it works</RollingText>
            </button>
            <button
              type="button"
              tabIndex={isHeroOut ? -1 : 0}
              onClick={() => onScrollToSection("what-it-does")}
              className="rolling-trigger min-h-[44px] px-1 hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>What it does</RollingText>
            </button>
            <button
              type="button"
              tabIndex={isHeroOut ? -1 : 0}
              onClick={() => onScrollToSection("faq")}
              className="rolling-trigger min-h-[44px] px-1 hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>FAQ</RollingText>
            </button>
          </nav>

          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { scale: ctaScale, transformOrigin: "right center" }
            }
            className="flex items-center shrink-0 will-change-transform"
          >
            {user ? (
              <Link
                to="/dashboard"
                className="rolling-trigger h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine transition-colors font-medium text-sm inline-flex items-center justify-center focus-sunshine"
              >
                <RollingText>Go to dashboard</RollingText>
              </Link>
            ) : (
              <Link
                to="/login"
                className="rolling-trigger h-12 px-6 rounded-full border border-cloud-outline text-cloud hover:border-sunshine transition-colors font-medium text-sm inline-flex items-center justify-center focus-sunshine"
              >
                <RollingText>Sign in</RollingText>
              </Link>
            )}
          </motion.div>
        </motion.div>
      </header>
    </>
  );
}
