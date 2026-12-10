import { Keyboard } from "lucide-react";
import Modal from "./common/Modal";

const SHORTCUTS = [
  {
    keys: ["⌘K", "Ctrl+K"],
    title: "Focus Search",
    description: "Jump straight to the search input to filter by role or company.",
  },
  {
    keys: ["Esc"],
    title: "Close Modal / Menu",
    description: "Dismiss any open modal, dropdown, or the Ask drawer.",
  },
  {
    keys: ["Enter"],
    title: "Submit Form",
    description: "Save application details or send a message in Ask.",
  },
];

export default function ShortcutsModal({ isOpen, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Keyboard Shortcuts"
      subtitle="Verified keyboard controls active across the dashboard"
      icon={Keyboard}
      badge="Shortcuts"
      maxWidth="max-w-lg"
      footer={
        <>
          <span className="text-xs text-cloud-muted">
            Press{" "}
            <kbd className="font-mono bg-[#242529] px-1.5 py-0.5 rounded border border-cloud-border text-[11px] text-cloud">
              Esc
            </kbd>{" "}
            to close
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-12 px-6 rounded-full bg-sunshine text-graphite font-semibold text-sm hover:opacity-90 transition-opacity focus-sunshine cursor-pointer"
          >
            Got it
          </button>
        </>
      }
    >
      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
        {SHORTCUTS.map((sc) => (
          <div
            key={sc.title}
            className="flex items-center justify-between p-4 rounded-xl bg-graphite border border-cloud-border gap-4"
          >
            <div>
              <h4 className="text-sm font-display font-semibold text-cloud">
                {sc.title}
              </h4>
              <p className="text-xs text-cloud-muted mt-0.5 leading-normal">
                {sc.description}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {sc.keys.map((key) => (
                <kbd
                  key={key}
                  className="font-mono text-xs font-semibold px-2.5 py-1 bg-[#242529] border border-cloud-outline rounded-lg text-sunshine"
                >
                  {key}
                </kbd>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
