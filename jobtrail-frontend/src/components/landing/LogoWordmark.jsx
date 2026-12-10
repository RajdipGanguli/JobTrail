export default function LogoWordmark({ className = "text-xl", light = true }) {
  return (
    <span
      className={`inline-flex items-baseline font-display font-semibold tracking-[-0.02em] select-none ${
        light ? "text-cloud" : "text-graphite"
      } ${className}`}
    >
      <span>JobTrail</span>
      <span
        className="inline-block w-[0.22em] h-[0.22em] rounded-full bg-sunshine ml-[0.06em]"
        aria-hidden="true"
      />
    </span>
  );
}
