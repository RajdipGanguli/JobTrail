import { LEGAL_DOCS } from "../../data/legalDocs";
import SheetOverlay from "./SheetOverlay";

export default function LegalSheet({
  type = "terms",
  onClose,
  isDesktopModal,
  prefersReducedMotion,
}) {
  const doc = LEGAL_DOCS[type] || LEGAL_DOCS.terms;

  return (
    <SheetOverlay
      title={doc.title}
      onClose={onClose}
      isDesktopModal={isDesktopModal}
      prefersReducedMotion={prefersReducedMotion}
    >
      <div className="space-y-6">
        <div className="space-y-2 pb-4 border-b border-cloud-border">
          <span className="mono-label text-sunshine block">
            Effective {doc.effectiveDate}
          </span>
          <h1 className="text-3xl font-display font-semibold tracking-[-0.02em] text-cloud">
            {doc.title}
          </h1>
        </div>

        <div className="space-y-6">
          {doc.sections.map((section) => (
            <section key={section.heading} className="space-y-1.5">
              <h2 className="text-base font-display font-semibold text-cloud">
                {section.heading}
              </h2>
              <p className="text-sm text-cloud-body leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </SheetOverlay>
  );
}
