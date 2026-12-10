import { useEffect, useState } from "react";
import SectionIndex from "./SectionIndex";

const REAL_SHORTCUTS = [
  {
    id: "search",
    keys: [
      { id: "meta", label: "⌘ / Ctrl" },
      { id: "k", label: "K" },
    ],
    label: "Search applications",
    source: "Global header search",
  },
  {
    id: "escape",
    keys: [{ id: "escape", label: "Esc" }],
    label: "Close modal or menu",
    source: "Modals and dropdowns",
  },
  {
    id: "enter",
    keys: [{ id: "enter", label: "Enter" }],
    label: "Submit active form",
    source: "Auth, cards, and Ask",
  },
];

function mapEventToKeyId(e) {
  const key = e.key?.toLowerCase();
  if (key === "k") return "k";
  if (key === "escape") return "escape";
  if (key === "enter") return "enter";
  if (key === "meta" || key === "control") return "meta";
  return null;
}

export default function ShortcutsSection({ isFinePointer, isDesktopWidth }) {
  const [pressedKeys, setPressedKeys] = useState(() => new Set());

  useEffect(() => {
    if (!isFinePointer || !isDesktopWidth) return undefined;

    const handleKeyDown = (e) => {
      const id = mapEventToKeyId(e);
      if (!id && !e.metaKey && !e.ctrlKey) return;

      setPressedKeys((prev) => {
        const next = new Set(prev);
        if (id) next.add(id);
        if (e.metaKey || e.ctrlKey) next.add("meta");
        return next;
      });
    };

    const handleKeyUp = (e) => {
      const id = mapEventToKeyId(e);
      setPressedKeys((prev) => {
        const next = new Set(prev);
        if (id) next.delete(id);
        if (!e.metaKey && !e.ctrlKey) next.delete("meta");
        return next;
      });
    };

    const handleBlur = () => {
      setPressedKeys(new Set());
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isFinePointer, isDesktopWidth]);

  if (!isFinePointer || !isDesktopWidth) {
    return null;
  }

  return (
    <section
      id="shortcuts"
      data-section-id="shortcuts"
      className="hidden md:block py-[160px] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-3xl mb-12 space-y-4">
        <SectionIndex label="04 — Keyboard shortcuts" />
        <h2 className="text-4xl lg:text-5xl font-display font-semibold text-cloud tracking-[-0.03em]">
          Press a key to test it.
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {REAL_SHORTCUTS.map((sc) => (
          <div
            key={sc.id}
            className="bg-graphite-raised border border-cloud-border rounded-2xl p-7 flex flex-col justify-between gap-8"
          >
            <div className="flex items-center gap-2.5 flex-wrap">
              {sc.keys.map((keyCap, idx) => {
                const isLit = pressedKeys.has(keyCap.id);
                return (
                  <span key={keyCap.id} className="inline-flex items-center gap-2.5">
                    <kbd
                      className={`min-w-[64px] h-16 px-5 rounded-xl border font-mono text-base font-semibold inline-flex items-center justify-center transition-transform duration-150 ${
                        isLit
                          ? "bg-sunshine text-graphite border-sunshine scale-[0.96]"
                          : "bg-graphite text-cloud border-cloud-outline"
                      }`}
                    >
                      {keyCap.label}
                    </kbd>
                    {idx < sc.keys.length - 1 && (
                      <span className="font-mono text-sm text-cloud-muted">
                        +
                      </span>
                    )}
                  </span>
                );
              })}
            </div>

            <div>
              <h3 className="text-xl font-display font-semibold text-cloud">
                {sc.label}
              </h3>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-cloud-muted mt-1.5">
                {sc.source}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
