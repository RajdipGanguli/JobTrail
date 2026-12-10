import Modal from "./common/Modal";
import { LEGAL_DOCS } from "../data/legalDocs";

export default function LegalModal({ isOpen, onClose, type = "privacy" }) {
  const content = LEGAL_DOCS[type] || LEGAL_DOCS.privacy;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={content.title}
      subtitle={`Effective ${content.effectiveDate} · JobTrail`}
      icon={content.icon}
      badge={content.badge}
      maxWidth="max-w-xl"
      footer={
        <>
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-cloud-muted">
            JobTrail
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-12 px-6 rounded-full bg-sunshine text-graphite font-semibold text-sm hover:opacity-90 transition-opacity focus-sunshine cursor-pointer"
          >
            I understand
          </button>
        </>
      }
    >
      <div className="max-h-[60vh] overflow-y-auto space-y-4 text-sm text-cloud-body leading-relaxed pr-1">
        {content.sections.map((sec, idx) => (
          <div key={idx} className="space-y-1">
            <h4 className="font-display font-semibold text-cloud text-sm">
              {sec.heading}
            </h4>
            <p className="text-cloud-muted leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>
    </Modal>
  );
}
