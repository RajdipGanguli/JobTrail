export default function SectionIndex({ label, onCloud = false }) {
  return (
    <div className="inline-flex items-center gap-3">
      <span className="w-6 h-[2px] bg-sunshine shrink-0" aria-hidden="true" />
      <span
        className={`mono-label ${
          onCloud ? "text-ink-muted" : "text-cloud-muted"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
