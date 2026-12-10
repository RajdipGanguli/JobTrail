import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  badge,
  children,
  footer,
  maxWidth = "max-w-lg",
}) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        className="fixed inset-0 bg-graphite/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div
        className={`relative w-full ${maxWidth} bg-[#242529] text-cloud rounded-2xl shadow-2xl border border-cloud-border overflow-hidden z-10 my-8`}
      >
        {(title || Icon) && (
          <div className="px-6 pt-6 pb-4 border-b border-cloud-border flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {Icon && (
                <div className="w-10 h-10 rounded-xl bg-graphite border border-cloud-border text-sunshine flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-lg font-display font-semibold text-cloud tracking-[-0.02em]">
                    {title}
                  </h3>
                  {badge && (
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-sunshine border border-sunshine/40 px-2.5 py-0.5 rounded-full">
                      {badge}
                    </span>
                  )}
                </div>
                {subtitle && (
                  <p className="text-xs text-cloud-muted mt-0.5">{subtitle}</p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] -mr-2 -mt-1 text-cloud-muted hover:text-cloud hover:bg-graphite rounded-full inline-flex items-center justify-center transition-colors focus-sunshine cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="p-6">{children}</div>

        {footer && (
          <div className="px-6 py-4 bg-graphite border-t border-cloud-border flex items-center justify-between gap-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
