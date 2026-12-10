import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LayoutGroup, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HERO_BOARD_CARDS } from "../../data/demoApplications";
import StatusChip from "./StatusChip";
import RollingText from "./RollingText";

gsap.registerPlugin(ScrollTrigger);

const COLUMNS = ["Wishlist", "Applied", "Interview", "Offer"];

export default function HeroSection({
  user,
  onSeeHowItWorks,
  onSectionActive,
  prefersReducedMotion,
  isDesktopWidth,
}) {
  const sectionRef = useRef(null);
  const headlineRef = useRef(null);
  const boardRef = useRef(null);
  const [boardInView, setBoardInView] = useState(true);
  const [linearMoved, setLinearMoved] = useState(false);

  // Observe whether mini board is visible to pause 4s card animation when off-screen
  useEffect(() => {
    const el = boardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setBoardInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Every 4 seconds, move Linear card between Applied and Interview
  useEffect(() => {
    if (prefersReducedMotion || !boardInView) return undefined;

    const timer = window.setInterval(() => {
      setLinearMoved((prev) => !prev);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, boardInView]);

  // GSAP ScrollTrigger: pin hero ~100vh, flatten tilted board, scale up, fade+lift headline
  useEffect(() => {
    if (prefersReducedMotion || !isDesktopWidth) return undefined;
    const section = sectionRef.current;
    const headline = headlineRef.current;
    const board = boardRef.current;
    if (!section || !headline || !board) return undefined;

    const ctx = gsap.context(() => {
      gsap.set(board, {
        rotateX: 8,
        scale: 0.95,
        transformPerspective: 1200,
        transformOrigin: "center top",
        force3D: true,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top+=72",
          end: "+=100%",
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (self.isActive) onSectionActive?.("hero");
          },
        },
      });

      tl.to(
        headline,
        {
          y: -64,
          opacity: 0,
          ease: "none",
          force3D: true,
        },
        0
      ).to(
        board,
        {
          rotateX: 0,
          scale: 1,
          y: -48,
          ease: "none",
          force3D: true,
        },
        0
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, isDesktopWidth, onSectionActive]);

  const cardsWithLiveMove = HERO_BOARD_CARDS.map((card) => {
    if (!card.isAnimatedMover) return card;
    return {
      ...card,
      column: linearMoved ? "Interview" : "Applied",
      status: linearMoved ? "Interview" : "Applied",
    };
  });

  return (
    <section
      ref={sectionRef}
      data-section-id="hero"
      className="relative pt-10 sm:pt-14 pb-16 lg:pb-0 lg:min-h-[calc(100vh-72px)] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={headlineRef} className="space-y-6 will-change-transform">
          <h1 className="text-[48px] sm:text-[72px] md:text-[96px] lg:text-[108px] xl:text-[116px] font-display font-semibold text-cloud tracking-[-0.045em] leading-[0.95] text-left">
            Track every job
            <br />
            you apply to.
          </h1>

          <p className="text-[19px] sm:text-[20px] text-cloud-body max-w-[34em] leading-[1.45]">
            JobTrail replaces the spreadsheet. Move each application from
            Wishlist to Offer, keep interview notes on the card, and see what
            needs a follow-up this week.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="rolling-trigger h-12 px-6 rounded-full bg-sunshine text-graphite font-semibold text-sm inline-flex items-center justify-center hover:opacity-95 transition-opacity focus-sunshine"
            >
              <RollingText>
                {user ? "Go to dashboard" : "Create free account"}
              </RollingText>
            </Link>

            <button
              type="button"
              onClick={onSeeHowItWorks}
              className="rolling-trigger h-12 px-6 rounded-full inline-flex items-center gap-2 text-sm font-medium text-cloud hover:text-sunshine transition-colors focus-sunshine cursor-pointer"
            >
              <RollingText>See how it works</RollingText>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Full-width 4-column mini board */}
        <div className="mt-10 sm:mt-14 [perspective:1200px]">
          <div
            ref={boardRef}
            className="w-full bg-graphite-raised border border-cloud-border rounded-2xl p-4 sm:p-6 will-change-transform"
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-cloud-border">
              <span className="mono-label text-cloud-muted">
                Pipeline board
              </span>
              <span className="mono-label text-cloud-muted tabular-nums">
                9 shown · 24 total
              </span>
            </div>

            <LayoutGroup>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {COLUMNS.map((col) => {
                  const colCards = cardsWithLiveMove.filter(
                    (c) => c.column === col
                  );
                  return (
                    <div
                      key={col}
                      className="bg-graphite border border-cloud-border rounded-xl p-3 flex flex-col gap-2.5 min-h-[260px]"
                    >
                      <div className="flex items-center justify-between px-1 pb-1">
                        <span className="mono-label text-cloud">{col}</span>
                        <span className="font-mono text-[11px] text-cloud-muted tabular-nums">
                          0{colCards.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {colCards.map((card) => {
                          const isSunshine = Boolean(card.isFeaturedOffer);
                          return (
                            <motion.article
                              key={card.id}
                              layout={!prefersReducedMotion}
                              layoutId={
                                card.isAnimatedMover
                                  ? `hero-card-${card.id}`
                                  : undefined
                              }
                              transition={{
                                type: "spring",
                                stiffness: 260,
                                damping: 28,
                              }}
                              className={`rounded-xl p-3.5 border flex flex-col gap-2.5 ${
                                isSunshine
                                  ? "bg-sunshine text-graphite border-sunshine"
                                  : "bg-graphite-raised text-cloud border-cloud-border"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p
                                    className={`text-sm font-semibold leading-snug truncate ${
                                      isSunshine ? "text-graphite" : "text-cloud"
                                    }`}
                                  >
                                    {card.role}
                                  </p>
                                  <p
                                    className={`text-xs mt-0.5 ${
                                      isSunshine
                                        ? "text-graphite/80"
                                        : "text-cloud-muted"
                                    }`}
                                  >
                                    {card.company}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-2 pt-1">
                                <StatusChip
                                  status={card.status}
                                  onSunshine={isSunshine}
                                />
                                <span
                                  className={`font-mono text-[11px] tabular-nums truncate ${
                                    isSunshine
                                      ? "text-graphite font-medium"
                                      : "text-cloud-muted"
                                  }`}
                                >
                                  {card.salary}
                                </span>
                              </div>
                            </motion.article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </div>
      </div>
    </section>
  );
}
