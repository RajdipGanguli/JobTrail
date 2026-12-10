export default function Badge({
  children,
  variant = "default",
  dot = false,
  className = "",
}) {
  const variants = {
    default: "bg-[#242529] text-cloud-muted border-cloud-border",
    sunshine: "bg-sunshine text-graphite border-sunshine",
    outline: "bg-transparent text-sunshine border-sunshine",
    cloud: "bg-transparent text-cloud border-cloud/40",
  };

  const dotColors = {
    default: "bg-cloud-muted",
    sunshine: "bg-graphite",
    outline: "bg-sunshine",
    cloud: "bg-cloud",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] uppercase tracking-[0.06em] font-medium border ${
        variants[variant] || variants.default
      } ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${dotColors[variant] || dotColors.default}`}
        />
      )}
      {children}
    </span>
  );
}
