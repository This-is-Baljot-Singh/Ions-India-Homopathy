import Education from "./education";
import {
  Globe,
  CalendarDays,
  Cross,
  Stethoscope,
  UsersRound,
} from "lucide-react";
import Path from "./growth";
const metrics = [
  ["160", "countries", Globe],
  ["21", "years", CalendarDays],
  ["700", "diseases", Cross],
  ["10", "doctors", Stethoscope],
  ["10.3M", "patients", UsersRound],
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
            <path className="arc" d={arc} pathLength="1" />
          </g>
        );
      })}
      {cuts.map((x) => (
        <circle key={x} cx={x} cy="300" r="3" />
      ))}
    </svg>
  );
}
export default function Sections() {
  return (
    <>
      <section className="growth" id="growth">
        <h2>Growth</h2>
        <Path />
        <Wave />
        <ol>
          {metrics.map(([value, label, Icon], i) => (
            <li key={label} data-stat={value + "+ " + label}>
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
      </section>
      <Education />
    </>
  );
}
