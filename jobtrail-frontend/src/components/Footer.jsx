import { useState } from "react";
import { Link } from "react-router-dom";
import ShortcutsModal from "./ShortcutsModal";
import InfoModal from "./InfoModal";
import LogoWordmark from "./landing/LogoWordmark";

export default function Footer({ version = "v1.0.0" }) {
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);

  return (
    <>
      <footer className="border-t border-cloud-border py-6 px-4 sm:px-6 lg:px-8 bg-graphite text-cloud-muted">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <LogoWordmark className="text-base" />
            <span className="text-xs text-cloud-muted">
              A job application tracker.
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 text-xs">
            <button
              type="button"
              onClick={() => setDocsOpen(true)}
              className="min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md px-1 cursor-pointer"
            >
              Docs
            </button>
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="min-h-[44px] hover:text-cloud transition-colors focus-sunshine rounded-md px-1 cursor-pointer"
            >
              Shortcuts
            </button>
            <Link
              to="/terms"
              className="min-h-[44px] inline-flex items-center hover:text-cloud transition-colors focus-sunshine rounded-md px-1"
            >
              Terms
            </Link>
            <Link
              to="/privacy"
              className="min-h-[44px] inline-flex items-center hover:text-cloud transition-colors focus-sunshine rounded-md px-1"
            >
              Privacy
            </Link>
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted tabular-nums">
              {version}
            </span>
          </div>
        </div>
      </footer>

      <ShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <InfoModal
        isOpen={docsOpen}
        onClose={() => setDocsOpen(false)}
        title="JobTrail Guide"
        badge="Guide"
        message="Use the Application Pipeline to log target jobs, track stages (Wishlist, Applied, Online Assessment, Interview, Offer, Rejected), record notes, and store posting links. Press ⌘K or Ctrl+K anywhere to focus search."
      />
    </>
  );
}
