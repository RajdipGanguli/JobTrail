import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Pencil,
  Trash2,
  ExternalLink,
  Check,
  ChevronRight,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { PostingArrowIcon } from "./landing/AnimatedIcons";

const STAGE_OPTIONS = [
  { value: "wishlist", label: "Wishlist" },
  { value: "applied", label: "Applied" },
  { value: "oa", label: "Assessment" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

export default function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onMoveStage,
  prefersReducedMotion = false,
}) {
  const [isHolding, setIsHolding] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const holdTimerRef = useRef(null);
  const pressOriginRef = useRef({ x: 0, y: 0 });
  const cardRef = useRef(null);

  const role = application.roleTitle || application.role || "Untitled Role";
  const company =
    application.companyName || application.company || "Unknown Company";
  const jobUrl = application.jobPostingUrl || application.jobUrl;
  const currentStatus = (application.status || "applied").toLowerCase();

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const handleOutside = (e) => {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const clearHold = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setIsHolding(false);
  };

  const handlePointerDown = (e) => {
    if (e.button === 2) return;
    if (e.target.closest("a, button")) return;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };
    setIsHolding(true);

    if (holdTimerRef.current) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      setIsHolding(false);
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(10);
      }
      setMenuOpen(true);
    }, 450);
  };

  const handlePointerMove = (e) => {
    if (!holdTimerRef.current) return;
    const dx = Math.abs(e.clientX - pressOriginRef.current.x);
    const dy = Math.abs(e.clientY - pressOriginRef.current.y);
    if (dx > 10 || dy > 10) {
      clearHold();
    }
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    clearHold();
    setMenuOpen(true);
  };

  const formattedDate = application.createdAt
    ? new Date(application.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : "Recently";

  return (
    <motion.article
      ref={cardRef}
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: isHolding ? 0.97 : 1 }
      }
      exit={
        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }
      }
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={clearHold}
      onPointerLeave={clearHold}
      onPointerCancel={clearHold}
      onContextMenu={handleContextMenu}
      className="group relative bg-[#242529] border border-cloud-border hover:border-cloud-outline rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors select-none sm:select-text"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display font-semibold text-cloud text-lg leading-snug truncate">
              {role}
            </h3>
            <p className="text-sm text-cloud-muted truncate mt-0.5">{company}</p>
          </div>
          <StatusBadge status={application.status} />
        </div>

        {application.notes && (
          <p className="mt-4 text-xs text-cloud-body line-clamp-2 leading-relaxed bg-graphite p-3 rounded-lg border border-cloud-border">
            {application.notes}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2 mt-4 font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted tabular-nums">
          {application.salary && (
            <span className="text-cloud">{application.salary}</span>
          )}
          {application.salary && application.location && (
            <span aria-hidden="true">·</span>
          )}
          {application.location && <span>{application.location}</span>}
          {!application.salary && !application.location && application.source && (
            <span>{application.source}</span>
          )}
          <span className="ml-auto">{formattedDate}</span>
        </div>
      </div>

      <div className="pt-3 border-t border-cloud-border flex items-center justify-between gap-2 text-xs">
        {jobUrl ? (
          <a
            href={jobUrl}
            target="_blank"
            rel="noreferrer"
            className="group/link inline-flex items-center gap-1 font-medium text-cloud hover:text-sunshine transition-colors focus-sunshine rounded-sm min-h-[44px] px-1"
          >
            <span>Job posting</span>
            <PostingArrowIcon className="w-3.5 h-3.5" />
          </a>
        ) : (
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted">
            No link
          </span>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(application)}
            aria-label="Edit application"
            title="Edit"
            className="min-w-[44px] min-h-[44px] text-cloud-muted hover:text-cloud hover:bg-graphite rounded-full inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer"
          >
            <Pencil className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(application._id)}
            aria-label="Delete application"
            title="Delete"
            className="min-w-[44px] min-h-[44px] text-cloud-muted hover:text-sunshine hover:bg-graphite rounded-full inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Long-press / right-click quick action menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: 4 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.95, y: 4 }
            }
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onPointerDown={(e) => e.stopPropagation()}
            role="menu"
            aria-label={`${company} quick actions`}
            className="absolute right-3 bottom-12 z-20 w-56 bg-graphite-surface border border-cloud-outline rounded-xl p-1.5 shadow-2xl"
          >
            {onMoveStage && (
              <div className="px-2 py-1.5 border-b border-cloud-border mb-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-cloud-muted block mb-1 px-1">
                  Move stage
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {STAGE_OPTIONS.map((st) => {
                    const isCurrent = currentStatus === st.value;
                    return (
                      <button
                        key={st.value}
                        type="button"
                        role="menuitem"
                        disabled={isCurrent}
                        onClick={() => {
                          onMoveStage(application, st.value);
                          setMenuOpen(false);
                        }}
                        className={`min-h-[34px] px-2 rounded-lg text-left text-[11px] font-medium flex items-center justify-between transition-colors focus-sunshine cursor-pointer ${
                          isCurrent
                            ? "bg-sunshine text-graphite font-semibold"
                            : "text-cloud hover:bg-graphite-raised"
                        }`}
                      >
                        <span className="truncate">{st.label}</span>
                        {isCurrent ? (
                          <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronRight
                            className="w-3 h-3 text-cloud-muted shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onEdit(application);
              }}
              className="w-full min-h-[44px] px-3 rounded-lg text-left text-xs font-medium text-cloud hover:bg-graphite-raised flex items-center justify-between focus-sunshine cursor-pointer"
            >
              <span>Edit</span>
              <Pencil className="w-3.5 h-3.5 text-cloud-muted" aria-hidden="true" />
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={!jobUrl}
              onClick={() => {
                if (jobUrl) {
                  window.open(jobUrl, "_blank", "noopener,noreferrer");
                }
                setMenuOpen(false);
              }}
              className="w-full min-h-[44px] px-3 rounded-lg text-left text-xs font-medium text-cloud hover:bg-graphite-raised disabled:opacity-40 flex items-center justify-between focus-sunshine cursor-pointer"
            >
              <span>Open posting</span>
              <ExternalLink
                className="w-3.5 h-3.5 text-cloud-muted"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onDelete(application._id);
              }}
              className="w-full min-h-[44px] px-3 rounded-lg text-left text-xs font-medium text-cloud hover:text-sunshine hover:bg-graphite-raised flex items-center justify-between focus-sunshine cursor-pointer"
            >
              <span>Delete</span>
              <Trash2 className="w-3.5 h-3.5 text-cloud-muted" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
