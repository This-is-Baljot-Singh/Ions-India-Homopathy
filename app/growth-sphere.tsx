// Each SVG has its own paint servers; the radial ramps render without live blur.
export default function GrowthSphere({
  id,
  radius,
}: {
  id: string;
  radius: number;
}) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-body`} cx="37%" cy="32%" r="70%">
          <stop offset="0" stopColor="#fff9e3" stopOpacity=".98" />
          <stop offset=".42" stopColor="#ffd69a" stopOpacity=".95" />
          <stop offset=".82" stopColor="#ffe0a5" stopOpacity=".83" />
          <stop offset="1" stopColor="#ffcb89" stopOpacity=".74" />
        </radialGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="#ff964e" stopOpacity=".4" />
          <stop offset=".53" stopColor="#ff743e" stopOpacity=".26" />
          <stop offset="1" stopColor="#ff763a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle
        r={radius * 2.05}
        className="ball-halo"
        fill={`url(#${id}-glow)`}
      />
      <circle r={radius} className="ball-core" fill={`url(#${id}-body)`} />
    </>
  );
}
