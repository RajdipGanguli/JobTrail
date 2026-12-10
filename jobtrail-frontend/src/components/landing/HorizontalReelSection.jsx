import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  PIPELINE_DEMO_CARDS,
  WHAT_IT_DOES_PANELS,
} from "../../data/demoApplications";
import SectionIndex from "./SectionIndex";
import StatusChip from "./StatusChip";
import { PostingArrowIcon, StageIcon } from "./AnimatedIcons";

gsap.registerPlugin(ScrollTrigger);

const FULL_NOTE_TEXT =
  "System design round with hiring manager. Prep distributed UI caching questions.";
const FULL_SEARCH_QUERY = "Stripe";

function PanelFragment({ panelId, isActive, prefersReducedMotion }) {
  const [typedNote, setTypedNote] = useState("");
  const [typedQuery, setTypedQuery] = useState("");

  // Typing animation for Interview notes panel
  useEffect(() => {
    if (panelId !== "interview-notes" || prefersReducedMotion || !isActive) {
      return undefined;
    }

    let i = 0;
    const interval = window.setInterval(() => {
      i += 2;
      setTypedNote(FULL_NOTE_TEXT.slice(0, i));
      if (i >= FULL_NOTE_TEXT.length) {
        window.clearInterval(interval);
      }
    }, 24);

    return () => window.clearInterval(interval);
  }, [panelId, isActive, prefersReducedMotion]);

  // Typing animation for ⌘K search panel
  useEffect(() => {
    if (panelId !== "search" || prefersReducedMotion || !isActive) {
      return undefined;
    }

    let i = 0;
    const interval = window.setInterval(() => {
      i += 1;
      setTypedQuery(FULL_SEARCH_QUERY.slice(0, i));
      if (i >= FULL_SEARCH_QUERY.length) {
        window.clearInterval(interval);
      }
    }, 110);

    return () => window.clearInterval(interval);
  }, [panelId, isActive, prefersReducedMotion]);

  const displayedNote = prefersReducedMotion ? FULL_NOTE_TEXT : typedNote;
  const displayedQuery = prefersReducedMotion ? FULL_SEARCH_QUERY : typedQuery;

  if (panelId === "board") {
    return (
      <div className="grid grid-cols-3 gap-3">
        {[
          { stage: "Applied", company: "Linear", role: "Fullstack", status: "Applied" },
          { stage: "Interview", company: "Stripe", role: "Frontend", status: "Interview" },
          { stage: "Offer", company: "Figma", role: "Product Design", status: "Offer" },
        ].map((item) => (
          <div
            key={item.stage}
            className="bg-graphite border border-cloud-border rounded-xl p-3.5 space-y-3"
          >
            <span className="mono-label text-cloud-muted block">
              {item.stage}
            </span>
            <div className="bg-graphite-raised border border-cloud-border rounded-lg p-3 space-y-2">
              <p className="text-sm font-medium text-cloud truncate">
                {item.role}
              </p>
              <p className="text-xs text-cloud-muted">{item.company}</p>
              <StatusChip status={item.status} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (panelId === "interview-notes") {
    return (
      <div className="bg-graphite border border-cloud-border rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-display font-semibold text-cloud">
              Senior Frontend Engineer
            </p>
            <p className="text-xs text-cloud-muted">Stripe · Hiring manager</p>
          </div>
          <StatusChip status="Interview" />
        </div>
        <div className="bg-graphite-raised border border-cloud-border rounded-lg p-4 min-h-[84px]">
          <span className="mono-label text-sunshine block mb-1.5">Notes</span>
          <p className="text-sm text-cloud leading-relaxed">
            {displayedNote || " "}
            {!prefersReducedMotion && isActive && displayedNote.length < FULL_NOTE_TEXT.length && (
              <span className="inline-block w-[2px] h-4 bg-sunshine ml-0.5 align-middle animate-pulse" />
            )}
          </p>
        </div>
      </div>
    );
  }

  if (panelId === "response-rate") {
    const drawn = prefersReducedMotion || isActive;
    return (
      <div className="bg-graphite border border-cloud-border rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="mono-label text-cloud-muted">
            Replies by source (sample 24)
          </span>
          <span className="font-mono text-xs text-sunshine tabular-nums">
            Referral · Direct · Board
          </span>
        </div>

        <svg
          viewBox="0 0 360 120"
          className="w-full h-32 overflow-visible"
          aria-hidden="true"
        >
          <line
            x1="0"
            y1="104"
            x2="360"
            y2="104"
            stroke="rgba(242,244,241,0.12)"
            strokeWidth="1"
          />
          <path
            d="M 16 92 C 84 86, 130 58, 192 52 C 254 46, 296 24, 344 18"
            fill="none"
            stroke="#FFC928"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              strokeDasharray: 420,
              strokeDashoffset: drawn ? 0 : 420,
              transition: prefersReducedMotion
                ? "none"
                : "stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
          <circle cx="16" cy="92" r="4" fill="#F2F4F1" />
          <circle cx="192" cy="52" r="4" fill="#F2F4F1" />
          <circle cx="344" cy="18" r="5" fill="#FFC928" />
        </svg>

        <div className="grid grid-cols-3 gap-3 text-xs font-mono tabular-nums text-cloud-muted">
          <div>
            Board <span className="text-cloud block mt-0.5">20%</span>
          </div>
          <div>
            Direct <span className="text-cloud block mt-0.5">35%</span>
          </div>
          <div>
            Referral <span className="text-sunshine block mt-0.5">64%</span>
          </div>
        </div>
      </div>
    );
  }

  if (panelId === "search") {
    const query = displayedQuery.toLowerCase();
    const matches = PIPELINE_DEMO_CARDS.filter(
      (c) =>
        !query ||
        c.company.toLowerCase().includes(query) ||
        c.role.toLowerCase().includes(query)
    );

    return (
      <div className="bg-graphite border border-cloud-border rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-2.5 bg-graphite-raised border border-cloud-border rounded-full px-4 h-11">
          <Search className="w-4 h-4 text-cloud-muted shrink-0" aria-hidden="true" />
          <span className="text-sm text-cloud flex-1">
            {displayedQuery}
            {!prefersReducedMotion && isActive && displayedQuery.length < FULL_SEARCH_QUERY.length && (
              <span className="inline-block w-[2px] h-4 bg-sunshine ml-0.5 align-middle animate-pulse" />
            )}
          </span>
          <kbd className="font-mono text-[11px] text-cloud-muted">⌘K</kbd>
        </div>

        <div className="space-y-2">
          {matches.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-graphite-raised border border-cloud-border rounded-lg px-3.5 py-2.5"
            >
              <div>
                <p className="text-sm font-medium text-cloud">{item.role}</p>
                <p className="text-xs text-cloud-muted">{item.company}</p>
              </div>
              <StatusChip status={item.status} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // posting-links
  return (
    <div className="space-y-3">
      {PIPELINE_DEMO_CARDS.filter((c) => c.url).map((card) => (
        <div
          key={card.id}
          className="bg-graphite border border-cloud-border rounded-xl p-4 flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-sm font-semibold text-cloud">{card.role}</p>
            <p className="text-xs text-cloud-muted">{card.company}</p>
          </div>
          <a
            href={card.url}
            target="_blank"
            rel="noreferrer"
            className="group/link inline-flex items-center gap-1.5 font-mono text-xs text-sunshine hover:underline focus-sunshine rounded-sm min-h-[44px] px-2"
          >
            <span>Job posting</span>
            <PostingArrowIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      ))}
    </div>
  );
}

export default function HorizontalReelSection({
  prefersReducedMotion,
  isDesktopWidth,
  onSectionActive,
}) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const mobileCarouselRef = useRef(null);
  const [activePanel, setActivePanel] = useState(
    prefersReducedMotion ? 4 : 0
  );

  // Desktop GSAP horizontal pin
  useEffect(() => {
    if (prefersReducedMotion || !isDesktopWidth) return undefined;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    const ctx = gsap.context(() => {
      const getScrollAmount = () =>
        Math.max(0, track.scrollWidth - section.clientWidth);

      gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: section,
          start: "top top+=72",
          end: () => `+=${getScrollAmount()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (self.isActive) onSectionActive?.("what-it-does");
          },
          onUpdate: (self) => {
            const idx = Math.min(
              WHAT_IT_DOES_PANELS.length - 1,
              Math.floor(self.progress * WHAT_IT_DOES_PANELS.length)
            );
            setActivePanel(idx);
          },
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, isDesktopWidth, onSectionActive]);

  const handleMobileScroll = () => {
    const el = mobileCarouselRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = el.scrollLeft / maxScroll;
    const idx = Math.min(
      WHAT_IT_DOES_PANELS.length - 1,
      Math.round(ratio * (WHAT_IT_DOES_PANELS.length - 1))
    );
    setActivePanel(idx);
  };

  return (
    <section
      id="what-it-does"
      ref={sectionRef}
      data-section-id="what-it-does"
      className="py-[96px] lg:py-0 lg:min-h-[calc(100vh-72px)] overflow-hidden flex flex-col justify-center"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mb-8 lg:mb-10">
        <SectionIndex label="03 — What it does" />
      </div>

      {/* Reduced motion fallback: stacked responsive grid */}
      {prefersReducedMotion ? (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6 pb-12">
          {WHAT_IT_DOES_PANELS.map((panel) => (
            <div
              key={panel.id}
              className="bg-graphite-raised border border-cloud-border rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <span className="mono-label text-sunshine">{panel.index}</span>
                <h3 className="text-3xl font-display font-semibold text-cloud tracking-[-0.02em]">
                  {panel.title}
                </h3>
                <p className="text-[19px] text-cloud-body max-w-[34em]">
                  {panel.copy}
                </p>
              </div>
              <PanelFragment
                panelId={panel.id}
                isActive={true}
                prefersReducedMotion={true}
              />
            </div>
          ))}
        </div>
      ) : isDesktopWidth ? (
        /* Desktop pinned horizontal track */
        <div className="w-full overflow-hidden">
          <div
            ref={trackRef}
            className="flex items-stretch gap-8 px-8 lg:px-16 will-change-transform"
          >
            {WHAT_IT_DOES_PANELS.map((panel, idx) => (
              <div
                key={panel.id}
                className="w-[76vw] max-w-[880px] shrink-0 bg-graphite-raised border border-cloud-border rounded-2xl p-8 lg:p-12 flex flex-col justify-between gap-8 min-h-[440px]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="mono-label text-sunshine">{panel.index}</span>
                    <StageIcon
                      stage={panel.id}
                      className="w-5 h-5 text-cloud-muted"
                      animateOnView
                      reducedMotion={prefersReducedMotion}
                    />
                  </div>
                  <h3 className="text-4xl lg:text-5xl font-display font-semibold text-cloud tracking-[-0.03em]">
                    {panel.title}
                  </h3>
                  <p className="text-[19px] sm:text-[20px] text-cloud-body max-w-[34em] leading-[1.45]">
                    {panel.copy}
                  </p>
                </div>

                <PanelFragment
                  panelId={panel.id}
                  isActive={activePanel === idx}
                  prefersReducedMotion={false}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Mobile swipeable carousel with snap points and progress indicator */
        <div className="space-y-5">
          <div
            ref={mobileCarouselRef}
            onScroll={handleMobileScroll}
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4"
          >
            {WHAT_IT_DOES_PANELS.map((panel, idx) => (
              <div
                key={panel.id}
                className="w-[88vw] shrink-0 snap-center bg-graphite-raised border border-cloud-border rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="mono-label text-sunshine">{panel.index}</span>
                    <StageIcon
                      stage={panel.id}
                      className="w-4 h-4 text-cloud-muted"
                      animateOnView
                      reducedMotion={prefersReducedMotion}
                    />
                  </div>
                  <h3 className="text-3xl font-display font-semibold text-cloud tracking-[-0.02em]">
                    {panel.title}
                  </h3>
                  <p className="text-[19px] text-cloud-body leading-[1.45]">
                    {panel.copy}
                  </p>
                </div>

                <PanelFragment
                  panelId={panel.id}
                  isActive={activePanel === idx}
                  prefersReducedMotion={false}
                />
              </div>
            ))}
          </div>

          <div
            className="flex items-center justify-center gap-2 px-4"
            aria-label="Carousel progress"
          >
            {WHAT_IT_DOES_PANELS.map((panel, idx) => (
              <span
                key={panel.id}
                className={`h-1 rounded-full transition-all duration-300 ${
                  activePanel === idx ? "w-8 bg-sunshine" : "w-3 bg-cloud/20"
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
