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
export default function Sections() {
  return (
    <>
      <section className="growth" id="growth">
        <h2>Growth</h2>
        <Path />
        <ol>
          {metrics.map(([value, label, Icon]) => (
            <li key={label} data-stat={value + "+ " + label}>
              <span className="medal">
                <Icon strokeWidth={1.35} aria-hidden="true" />
              </span>
              <div>
                <strong>
                  {value}
                  <span>+</span>
                </strong>
                {label}
              </div>
            </li>
          ))}
        </ol>

        <a href="#topics">Explore health topics ↓</a>
      </section>
      <Education />
    </>
  );
}
