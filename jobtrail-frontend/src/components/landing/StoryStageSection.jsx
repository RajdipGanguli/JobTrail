import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { STORY_STAGES } from "../../data/demoApplications";
import SectionIndex from "./SectionIndex";
import StatusChip from "./StatusChip";
import { PostingArrowIcon, StageIcon } from "./AnimatedIcons";

gsap.registerPlugin(ScrollTrigger);

export default function StoryStageSection({
  prefersReducedMotion,
  onSectionActive,
}) {
  const containerRef = useRef(null);
  const progressBarRef = useRef(null);
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    const container = containerRef.current;
    const progressBar = progressBarRef.current;
    if (!container || !progressBar) return undefined;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      const setupPin = (endDistance) => {
        gsap.set(progressBar, {
          scaleX: 0,
          transformOrigin: "left center",
          force3D: true,
        });

        ScrollTrigger.create({
          trigger: container,
          start: "top top+=72",
          end: endDistance,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (self.isActive) onSectionActive?.("how-it-works");
          },
          onUpdate: (self) => {
            gsap.set(progressBar, {
              scaleX: self.progress,
              transformOrigin: "left center",
              force3D: true,
            });
            const next = Math.min(3, Math.floor(self.progress * 4));
            setStageIndex(next);
          },
        });
      };

      mm.add("(min-width: 768px)", () => {
        setupPin("+=300%");
      });

      mm.add("(max-width: 767px)", () => {
        setupPin("+=200%");
      });
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, onSectionActive]);

  const activeStageIndex = prefersReducedMotion ? 3 : stageIndex;
  const currentStage = STORY_STAGES[activeStageIndex] || STORY_STAGES[0];

  return (
    <section
      id="how-it-works"
      ref={containerRef}
      data-section-id="how-it-works"
      className="relative py-[96px] lg:py-0 lg:min-h-[calc(100vh-72px)] flex flex-col justify-between overflow-hidden"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto py-8 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left / Top stage copy + ticking 01 / 04 counter */}
          <div className="lg:col-span-5 space-y-6">
            <SectionIndex label="02 — How it works" />
            <h2 className="text-3xl sm:text-5xl font-display font-semibold text-cloud tracking-[-0.03em] leading-[1.04]">
              One job, start to finish.
            </h2>

            <div className="pt-2 space-y-4">
              <div className="font-mono text-3xl sm:text-4xl text-sunshine tabular-nums tracking-[-0.02em]">
                {currentStage.step}{" "}
                <span className="text-cloud-muted">/ 04</span>
              </div>

              <div className="min-h-[96px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStage.step}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <StageIcon
                        key={currentStage.status}
                        stage={currentStage.status}
                        className="w-5 h-5 text-sunshine shrink-0"
                        reducedMotion={prefersReducedMotion}
                      />
                      <h3 className="text-2xl font-display font-semibold text-cloud">
                        {currentStage.title}
                      </h3>
                    </div>
                    <p className="text-[19px] text-cloud-body max-w-[34em] leading-relaxed">
                      {currentStage.desc}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right / Center large job card accumulating details */}
          <div className="lg:col-span-7">
            <div className="bg-graphite-raised border border-cloud-border rounded-2xl p-6 sm:p-8 space-y-6 max-w-2xl lg:ml-auto">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-cloud-border">
                <div>
                  <span className="mono-label text-cloud-muted">Stripe</span>
                  <h3 className="text-2xl sm:text-3xl font-display font-semibold text-cloud mt-1">
                    Senior Frontend Engineer
                  </h3>
                  <p className="font-mono text-xs uppercase tracking-[0.06em] text-cloud-muted mt-2 tabular-nums">
                    Target: $185k – $210k · Remote
                  </p>
                </div>

                <StatusChip
                  status={currentStage.status}
                  animateChange
                  reducedMotion={prefersReducedMotion}
                />
              </div>

              {/* Progressive details added by stage */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono uppercase tracking-[0.06em] text-cloud-muted">
                  <span>Saved posting</span>
                  <a
                    href="https://stripe.com/jobs"
                    target="_blank"
                    rel="noreferrer"
                    className="group/link inline-flex items-center gap-1 text-cloud hover:text-sunshine transition-colors focus-sunshine rounded-sm"
                  >
                    <span>stripe.com/jobs</span>
                    <PostingArrowIcon className="w-3.5 h-3.5" />
                  </a>
                </div>

                {activeStageIndex >= 1 && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-graphite border border-cloud-border rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4"
                  >
                    <div>
                      <span className="mono-label text-cloud-muted block">
                        Applied
                      </span>
                      <span className="font-mono text-sm text-cloud mt-1 block tabular-nums">
                        Oct 14
                      </span>
                    </div>
                    <div>
                      <span className="mono-label text-cloud-muted block">
                        Source
                      </span>
                      <span className="text-sm text-cloud mt-1 block">
                        Referral
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="mono-label text-cloud-muted block">
                        Follow-up
                      </span>
                      <span className="font-mono text-sm text-sunshine mt-1 block tabular-nums">
                        Oct 21
                      </span>
                    </div>
                  </motion.div>
                )}

                {activeStageIndex >= 2 && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-graphite border border-cloud-border rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="mono-label text-sunshine">
                        Interview notes
                      </span>
                      <span className="font-mono text-[11px] text-cloud-muted tabular-nums">
                        Round 2 · Hiring Manager
                      </span>
                    </div>
                    <p className="text-sm text-cloud-body leading-relaxed">
                      System design round with hiring manager. Prep distributed
                      UI caching questions and client state tradeoffs.
                    </p>
                  </motion.div>
                )}

                {activeStageIndex >= 3 && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="bg-sunshine text-graphite rounded-xl p-4 grid grid-cols-3 gap-3"
                  >
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] opacity-75 block">
                        Base
                      </span>
                      <span className="font-mono text-base sm:text-lg font-semibold tabular-nums">
                        $205k
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] opacity-75 block">
                        Sign-on
                      </span>
                      <span className="font-mono text-base sm:text-lg font-semibold tabular-nums">
                        $25k
                      </span>
                    </div>
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] opacity-75 block">
                        Equity
                      </span>
                      <span className="font-mono text-base sm:text-lg font-semibold tabular-nums">
                        $160k / 4yr
                      </span>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom sunshine progress track */}
      <div className="w-full h-[2px] bg-cloud/10 overflow-hidden mt-auto">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-sunshine will-change-transform"
          style={{
            transform: prefersReducedMotion ? "scaleX(1)" : "scaleX(0)",
            transformOrigin: "left center",
          }}
        />
      </div>
    </section>
  );
}
