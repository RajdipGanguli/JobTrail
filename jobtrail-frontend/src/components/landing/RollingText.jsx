export default function RollingText({ children, className = "" }) {
  return (
    <span className={`rolling-slot ${className}`}>
      <span className="rolling-primary">{children}</span>
      <span className="rolling-clone" aria-hidden="true">
        {children}
      </span>
    </span>
  );
}
