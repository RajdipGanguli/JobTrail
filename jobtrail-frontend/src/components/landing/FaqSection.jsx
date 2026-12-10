import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import SectionIndex from "./SectionIndex";

const VERIFIED_FAQ = [
  {
    q: "Is it free?",
    a: "Yes. Creating an account asks only for your name, email, and password. There is no paid tier or billing flow in the app.",
  },
  {
    q: "Who can see my applications?",
    a: "Only you. Your dashboard requires sign-in, every API request sends your personal auth token, and there are no public profile or sharing pages.",
  },
  {
    q: "What stages can I track?",
    a: "Applications support Wishlist, Applied, Online Assessment, Interview, Offer, and Rejected.",
  },
  {
    q: "Can I edit or delete an application?",
    a: "Yes. Every application card on the dashboard lets you update its stage, notes, or posting link, or delete it from your pipeline.",
  },
  {
    q: "How does the Ask panel work?",
    a: "It includes built-in templates for follow-up emails, STAR interview prep, weekly cadence, and offer comparisons, and uses OpenAI when an API key is configured.",
  },
];

export default function FaqSection({ prefersReducedMotion }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      data-section-id="faq"
      className="py-[96px] lg:py-[160px] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="grid lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5 space-y-4">
          <SectionIndex label="05 — FAQ" />
          <h2 className="text-3xl sm:text-5xl font-display font-semibold text-cloud tracking-[-0.03em]">
            Common questions.
          </h2>
        </div>

        <div className="lg:col-span-7 divide-y divide-cloud-border border-y border-cloud-border">
          {VERIFIED_FAQ.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full min-h-[64px] py-5 flex items-center justify-between gap-4 text-left text-lg sm:text-xl font-display font-medium text-cloud hover:text-sunshine transition-colors focus-sunshine cursor-pointer"
                >
                  <span>{item.q}</span>
                  <span className="w-8 h-8 rounded-full border border-cloud-border inline-flex items-center justify-center shrink-0 text-cloud">
                    {isOpen ? (
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { height: "auto", opacity: 1 }
                      }
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{
                        duration: 0.3,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 text-[19px] text-cloud-body max-w-[34em] leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
