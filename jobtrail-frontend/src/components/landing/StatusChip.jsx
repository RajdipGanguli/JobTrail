import { motion } from "framer-motion";
import { StageIcon } from "./AnimatedIcons";

const CHIP_STYLES = {
  Offer: {
    className: "bg-sunshine text-graphite border border-sunshine",
    onSunshineClassName: "bg-graphite text-sunshine border border-graphite",
  },
  Interview: {
    className: "bg-transparent text-sunshine border border-sunshine",
    onSunshineClassName:
      "bg-transparent text-graphite border border-graphite/40",
  },
  Applied: {
    className: "bg-transparent text-cloud border border-cloud/40",
    onSunshineClassName:
      "bg-transparent text-graphite border border-graphite/40",
  },
  Wishlist: {
    className: "bg-transparent text-cloud-muted border border-transparent px-0",
    onSunshineClassName:
      "bg-transparent text-graphite/70 border border-transparent px-0",
  },
};

export default function StatusChip({
  status,
  onSunshine = false,
  animateChange = false,
  reducedMotion = false,
}) {
  const config = CHIP_STYLES[status] || CHIP_STYLES.Wishlist;

  return (
    <motion.span
      key={animateChange ? status : "static"}
      initial={
        animateChange && !reducedMotion
          ? { scale: 0.9, opacity: 0.5 }
          : false
      }
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] uppercase tracking-[0.06em] font-medium tabular-nums shrink-0 ${
        onSunshine ? config.onSunshineClassName : config.className
      }`}
    >
      <StageIcon
        stage={status}
        className="w-3 h-3"
        reducedMotion={reducedMotion || !animateChange}
      />
      <span>{status}</span>
    </motion.span>
  );
}
