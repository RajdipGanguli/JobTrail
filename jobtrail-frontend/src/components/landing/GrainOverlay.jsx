export default function GrainOverlay() {
  return (
    <svg
      className="fixed inset-0 w-full h-full pointer-events-none z-50 opacity-[0.04]"
      aria-hidden="true"
    >
      <filter id="jobtrail-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="4"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#jobtrail-grain)" />
    </svg>
  );
}
