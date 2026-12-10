import { Bookmark, Send, Calendar, Check, ClipboardList, X } from "lucide-react";

const CONFIG = {
  wishlist: {
    label: "Wishlist",
    className: "bg-transparent text-cloud-muted border border-transparent px-0",
    Icon: Bookmark,
  },
  applied: {
    label: "Applied",
    className: "bg-transparent text-cloud border border-cloud/40",
    Icon: Send,
  },
  oa: {
    label: "Assessment",
    className: "bg-transparent text-sunshine border border-sunshine",
    Icon: ClipboardList,
  },
  assessment: {
    label: "Assessment",
    className: "bg-transparent text-sunshine border border-sunshine",
    Icon: ClipboardList,
  },
  interview: {
    label: "Interview",
    className: "bg-transparent text-sunshine border border-sunshine",
    Icon: Calendar,
  },
  offer: {
    label: "Offer",
    className: "bg-sunshine text-graphite border border-sunshine",
    Icon: Check,
  },
  rejected: {
    label: "Rejected",
    className: "bg-transparent text-cloud-muted border border-cloud-border",
    Icon: X,
  },
};

export default function StatusBadge({ status }) {
  const key = (status || "applied").toLowerCase();
  const item = CONFIG[key] || CONFIG.applied;
  const { Icon } = item;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] uppercase tracking-[0.06em] font-medium tabular-nums shrink-0 ${item.className}`}
    >
      <Icon className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
      <span>{item.label}</span>
    </span>
  );
}
