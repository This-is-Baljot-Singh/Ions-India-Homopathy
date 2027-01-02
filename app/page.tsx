import { Eye } from "lucide-react";
import Sections from "./sections";
import HeroMotion from "./hero-motion";
import Header from "./header";
const leaves = [
  ["Secrets Unfold", "The unseen side of homeopathy", "homeopathy"],
  ["Chronic Conditions", "Explore homeopathic treatment", "topics"],
  ["The Glam Room", "Rediscover your prime", "skin"],
  ["Understanding Weakness", "Reclaim your strength", "fatigue"],
  ["Treatment", "Clinic to doorstep", "homeopathy"],
];
export default function Page() {
  return (
    <>
      <a href="#home" className="skip">
        Skip to content
      </a>
      <div className="atmosphere" aria-hidden="true">
        <div className="clouds" />
        <div className="light" />
      </div>
      <span className="pointer" aria-hidden="true" />
      <Header />
      <main id="home">
        <section className="hero">
          <h1>
            <span>
              <b>Dr. Umang</b>
            </span>{" "}
            <span>
              <b>Khanna</b>
            </span>
          </h1>
          <div className="fan" role="group" aria-label="Explore the practice">
            {leaves.map(([name, desc, target], i) => (
              <a
                data-leaf={i}
                key={name}
                href={"#" + target}
                data-destination={target}
              >
                <div className="float">
                  <div className="face">
                    <span className="eye">
                      <Eye aria-hidden="true" size={17} />
                    </span>
                    <strong>{name}</strong>
                    <small>({desc})</small>
                  </div>
                </div>
              </a>
            ))}
          </div>
          <HeroMotion />
          <p className="signature">Ions India Homeopathy</p>
          <a className="scroll" href="#growth">
            See Growth
          </a>
        </section>
        <Sections />
      </main>
    </>
  );
}
