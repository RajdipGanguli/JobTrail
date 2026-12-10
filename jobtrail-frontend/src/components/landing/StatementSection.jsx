import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_WORDS =
  "You applied. Then you forgot when. Then they emailed back.".split(" ");

export default function StatementSection({ prefersReducedMotion }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      const words = section.querySelectorAll(".statement-word");
      gsap.set(words, { opacity: 0.15 });
      gsap.to(words, {
        opacity: 1,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          end: "center 40%",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-section-id="statement"
      className="bg-cloud text-graphite py-[112px] lg:py-[180px]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-[36px] sm:text-[56px] lg:text-[72px] xl:text-[84px] font-display font-medium tracking-[-0.03em] leading-[1.06] max-w-[18ch]">
          {STATEMENT_WORDS.map((word, idx) => (
            <span
              key={idx}
              className="statement-word inline-block mr-[0.26em] will-change-[opacity]"
              style={prefersReducedMotion ? { opacity: 1 } : undefined}
            >
              {word}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
