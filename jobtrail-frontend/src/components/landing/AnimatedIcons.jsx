import { motion } from "framer-motion";

const STROKE_EASE = [0.22, 1, 0.36, 1];

export function StageIcon({
  stage,
  className = "w-4 h-4",
  animateOnView = false,
  reducedMotion = false,
}) {
  const drawProps = reducedMotion
    ? {}
    : animateOnView
      ? {
          initial: { pathLength: 0, opacity: 0.4 },
          whileInView: { pathLength: 1, opacity: 1 },
          viewport: { once: true, amount: 0.4 },
          transition: { duration: 0.36, ease: STROKE_EASE },
        }
      : {
          initial: { pathLength: 0, opacity: 0.4 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 0.34, ease: STROKE_EASE },
        };

  if (stage === "Wishlist" || stage === "board") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.path
          d="M3.5 2.5H12.5V13.5L8 10.5L3.5 13.5V2.5Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
    );
  }

  if (stage === "Applied" || stage === "posting-links") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.path
          d="M14 2L7.2 8.8M14 2L9.5 14L7.2 8.8L2 6.5L14 2Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
    );
  }

  if (stage === "Interview" || stage === "interview-notes") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.path
          d="M2.5 4C2.5 3.17 3.17 2.5 4 2.5H12C12.83 2.5 13.5 3.17 13.5 4V9.5C13.5 10.33 12.83 11 12 11H6L2.5 13.5V4Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
    );
  }

  if (stage === "response-rate") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.path
          d="M2 11.5L5.5 8L8.5 10L14 4M14 4H10.5M14 4V7.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
    );
  }

  if (stage === "search") {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <motion.path
          d="M7 11.5C9.485 11.5 11.5 9.485 11.5 7C11.5 4.515 9.485 2.5 7 2.5C4.515 2.5 2.5 4.515 2.5 7C2.5 9.485 4.515 11.5 7 11.5ZM10.5 10.5L13.5 13.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...drawProps}
        />
      </svg>
    );
  }

  // Offer / Check
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <motion.path
        d="M3 8.5L6.5 12L13 4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...drawProps}
      />
    </svg>
  );
}

export function PostingArrowIcon({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={`${className} transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:translate-x-[2px] group-hover/link:-translate-y-[2px]`}
      aria-hidden="true"
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
