import { BookOpen } from "lucide-react";
import Modal from "./common/Modal";

export default function InfoModal({
  isOpen,
  onClose,
  title = "JobTrail Guide",
  message,
  badge = "Guide",
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle="Pipeline & keyboard reference"
      icon={BookOpen}
      badge={badge}
      maxWidth="max-w-md"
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
            Got it
          </button>
        </>
      }
    >
      <div className="space-y-4 text-sm text-cloud-body leading-relaxed">
        <p>{message}</p>
      </div>
    </Modal>
  );
}
