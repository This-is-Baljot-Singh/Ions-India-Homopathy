import Education from "./education";
import { Globe, CalendarDays, Cross } from "lucide-react";
import Path from "./growth";
import GrowthSphere from "./growth-sphere";
function Clinician() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="24" cy="13" r="10" />
      <path d="M14 12Q23 13 29 6L34 12 M5 43V37Q5 29 18 26L24 34L30 26Q43 29 43 37V43Z M14 28V34 M10 40V37A4 4 0 0 1 18 37V40 M34 28V34" />
      <circle cx="34" cy="37" r="3" />
    </svg>
  );
}
function Group() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="24" cy="15" r="7" />
      <circle cx="8" cy="19" r="5" />
      <circle cx="40" cy="19" r="5" />
      <path d="M12 40Q12 25 24 25T36 40Z M13 27Q1 24 1 37H9 M35 27Q47 24 47 37H39" />
    </svg>
  );
}
const metrics = [
  ["160", "countries", Globe],
  ["21", "years", CalendarDays],
  ["700", "diseases", Cross],
  ["10", "doctors", Clinician],
  ["10.3M", "patients", Group],
] as const;
function Wave() {
  const cuts = [50, 190, 400, 600, 810, 950];
  return (
    <svg
      className="wave"
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d="M0 300H1000" className="axis" />
      {cuts.slice(0, 5).map((x, i) => {
        const end = cuts[i + 1],
          radius = (end - x) / 2;
        const arc = `M${x} 300 A${radius} ${[153, 217, 366, 217, 153][i]} 0 0 ${i % 2 ? 0 : 1} ${end} 300`;
        return (
          <g key={x}>
            <ellipse
              cx={x + radius}
              cy="300"
              rx={radius}
              ry={[153, 217, 366, 217, 153][i]}
              className="guide"
            />
            <path
              className={`wave-trace${i === 2 ? " arc-central" : ""}`}
              d={arc}
            />
            <path className="arc" d={arc} pathLength="1" />
          </g>
        );
      })}
      {cuts.map((x) => (
        <circle key={x} cx={x} cy="300" r="3" />
      ))}
      <g className="wave-ball">
        <GrowthSphere id="wave-sphere" radius={2.65} />
      </g>
    </svg>
  );
}
export default function Sections() {
  return (
    <>
      <section className="growth" id="growth">
        <div className="growth-stage">
          <h2>Growth</h2>
          <Path />
          <Wave />
          <ol>
            {metrics.map(([value, label, Icon], i) => (
              <li
                data-time={[1.88, 3.57, 5.26, 6.95, 8.64][i]}
                key={label}
                data-stat={value + "+ " + label}
              >
                <span className="ordinal" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="medal">
                  <Icon strokeWidth={1.35} aria-hidden="true" />
                </span>
                <div>
                  <strong className="metric">
                    {value}
                    <span>+</span>
                  </strong>
                  <span className="unit">{label}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Education />
    </>
  );
}
