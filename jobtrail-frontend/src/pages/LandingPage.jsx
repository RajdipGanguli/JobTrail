import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import GrainOverlay from "../components/landing/GrainOverlay";
import SessionLoader from "../components/landing/SessionLoader";
import LandingHeader from "../components/landing/LandingHeader";
import FloatingPill from "../components/landing/FloatingPill";
import RollingText from "../components/landing/RollingText";
import HeroSection from "../components/landing/HeroSection";
import PipelineDemoSection from "../components/landing/PipelineDemoSection";
import StoryStageSection from "../components/landing/StoryStageSection";
import HorizontalReelSection from "../components/landing/HorizontalReelSection";
import StatementSection from "../components/landing/StatementSection";
import ShortcutsSection from "../components/landing/ShortcutsSection";
import FaqSection from "../components/landing/FaqSection";
import FooterSection from "../components/landing/FooterSection";
import { useAuth } from "../context/AuthContext";
import { useDeviceMotionPrefs } from "../hooks/useDeviceMotionPrefs";

gsap.registerPlugin(ScrollTrigger);

export default function LandingPage({ isSheetOpen = false }) {
  const { user } = useAuth();
  const { prefersReducedMotion, isFinePointer, isDesktopWidth } =
    useDeviceMotionPrefs();
  const lenisRef = useRef(null);
  const [activeSection, setActiveSection] = useState("hero");
  const [isHeroOut, setIsHeroOut] = useState(false);

  // Lenis smooth scrolling on desktop fine pointer only; native scroll on touch
  useEffect(() => {
    if (prefersReducedMotion || !isFinePointer) return undefined;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion, isFinePointer]);

  // Pause Lenis while a full-screen/modal sheet is open so background scroll position never moves
  useEffect(() => {
    if (!lenisRef.current) return;
    if (isSheetOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [isSheetOpen]);

  // Track active section and hero exit across pinned & unpinned sections
  useEffect(() => {
    const ctx = gsap.context(() => {
      const heroEl = document.querySelector('[data-section-id="hero"]');
      const heroTriggerTarget = heroEl?.parentElement?.classList.contains("pin-spacer")
        ? heroEl.parentElement
        : heroEl;

      if (heroTriggerTarget) {
        ScrollTrigger.create({
          trigger: heroTriggerTarget,
          start: "top top",
          end: "bottom top+=140",
          onLeave: () => setIsHeroOut(true),
          onEnterBack: () => setIsHeroOut(false),
          onRefresh: (self) => {
            setIsHeroOut(self.progress >= 1);
          },
        });
      }

      const sections = document.querySelectorAll("[data-section-id]");
      sections.forEach((sec) => {
        const id = sec.getAttribute("data-section-id");
        const targetEl = sec.parentElement?.classList.contains("pin-spacer")
          ? sec.parentElement
          : sec;
        ScrollTrigger.create({
          trigger: targetEl,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        });
      });
    });

    let resizeTimer;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      ctx.revert();
    };
  }, [prefersReducedMotion, isDesktopWidth]);

  const scrollToSection = useCallback(
    (id) => {
      const target = document.getElementById(id);
      if (!target) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [prefersReducedMotion]
  );

  return (
    <div
      data-active-section={activeSection}
      className="min-h-screen bg-graphite text-cloud flex flex-col justify-between relative"
    >
      <SessionLoader prefersReducedMotion={prefersReducedMotion} />
      <GrainOverlay />

      <LandingHeader
        user={user}
        activeSection={activeSection}
        isHeroOut={isHeroOut}
        onScrollToSection={scrollToSection}
        prefersReducedMotion={prefersReducedMotion}
      />

      <main className="flex-1">
        <HeroSection
          user={user}
          onSeeHowItWorks={() => scrollToSection("how-it-works")}
          onSectionActive={setActiveSection}
          prefersReducedMotion={prefersReducedMotion}
          isDesktopWidth={isDesktopWidth}
        />

        <PipelineDemoSection prefersReducedMotion={prefersReducedMotion} />

        <StoryStageSection
          prefersReducedMotion={prefersReducedMotion}
          onSectionActive={setActiveSection}
        />

        <HorizontalReelSection
          prefersReducedMotion={prefersReducedMotion}
          isDesktopWidth={isDesktopWidth}
          onSectionActive={setActiveSection}
        />

        <StatementSection prefersReducedMotion={prefersReducedMotion} />

        <ShortcutsSection
          isFinePointer={isFinePointer}
          isDesktopWidth={isDesktopWidth}
        />

        <FaqSection prefersReducedMotion={prefersReducedMotion} />

        {/* Final CTA */}
        <section
          data-section-id="cta"
          className="py-[96px] lg:py-[140px] bg-sunshine text-graphite"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <h2 className="text-3xl sm:text-5xl font-display font-semibold tracking-[-0.03em] leading-[1.05] max-w-2xl">
              Start with the jobs you&apos;ve already applied to.
            </h2>
            <Link
              to={user ? "/dashboard" : "/signup"}
              className="rolling-trigger h-12 px-6 rounded-full bg-graphite text-cloud font-semibold text-sm hover:opacity-90 transition-opacity focus-sunshine inline-flex items-center justify-center shrink-0"
            >
              <RollingText>
                {user ? "Go to dashboard" : "Create free account"}
              </RollingText>
            </Link>
          </div>
        </section>
      </main>

      <FooterSection
        onScrollToSection={scrollToSection}
        prefersReducedMotion={prefersReducedMotion}
      />

      <FloatingPill
        user={user}
        isVisible={isHeroOut && !isSheetOpen}
        activeSection={activeSection}
        onScrollToSection={scrollToSection}
        prefersReducedMotion={prefersReducedMotion}
        isDesktopWidth={isDesktopWidth}
      />
    </div>
  );
}
