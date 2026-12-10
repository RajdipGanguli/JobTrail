import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LogoWordmark from "./LogoWordmark";
import RollingText from "./RollingText";

gsap.registerPlugin(ScrollTrigger);

export default function FooterSection({
  onScrollToSection,
  prefersReducedMotion,
}) {
  const footerRef = useRef(null);
  const giantWordmarkRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const footer = footerRef.current;
    const wordmark = giantWordmarkRef.current;
    if (!footer || !wordmark) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordmark,
        { y: 56, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          force3D: true,
          scrollTrigger: {
            trigger: footer,
            start: "top 85%",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <footer
      ref={footerRef}
      className="bg-graphite text-cloud pt-[96px] lg:pt-[140px] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-12">
          <div className="space-y-2">
            <LogoWordmark className="text-xl" />
            <p className="text-sm text-cloud-muted">A job application tracker.</p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-cloud-muted"
          >
            <button
              type="button"
              onClick={() => onScrollToSection("pipeline-demo")}
              className="rolling-trigger min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>Pipeline</RollingText>
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection("how-it-works")}
              className="rolling-trigger min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>How it works</RollingText>
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection("what-it-does")}
              className="rolling-trigger min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>What it does</RollingText>
            </button>
            <button
              type="button"
              onClick={() => onScrollToSection("faq")}
              className="rolling-trigger min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md cursor-pointer inline-flex items-center"
            >
              <RollingText>FAQ</RollingText>
            </button>
            <Link
              to="/login"
              className="rolling-trigger min-h-[44px] inline-flex items-center hover:text-cloud transition-colors focus-sunshine rounded-md"
            >
              <RollingText>Sign in</RollingText>
            </Link>
            <Link
              to="/signup"
              className="rolling-trigger min-h-[44px] inline-flex items-center hover:text-cloud transition-colors focus-sunshine rounded-md"
            >
              <RollingText>Create account</RollingText>
            </Link>
            <Link
              to="/terms"
              className="rolling-trigger min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md inline-flex items-center"
            >
              <RollingText>Terms</RollingText>
            </Link>
            <Link
              to="/privacy"
              className="rolling-trigger min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md inline-flex items-center"
            >
              <RollingText>Privacy</RollingText>
            </Link>
          </nav>
        </div>

        <div className="pb-10 flex items-center justify-between text-xs text-cloud-muted font-mono tabular-nums">
          <p>© {new Date().getFullYear()} JobTrail</p>
        </div>
      </div>

      {/* Giant full-width wordmark cropped slightly by bottom edge */}
      <div className="w-full px-2 sm:px-4 -mb-[0.14em] select-none pointer-events-none">
        <div
          ref={giantWordmarkRef}
          className="w-full text-center font-display font-semibold tracking-[-0.045em] leading-[0.82] text-[20vw] sm:text-[18.5vw] text-cloud will-change-transform"
        >
          JobTrail
          <span className="text-sunshine">.</span>
        </div>
      </div>
    </footer>
  );
}
