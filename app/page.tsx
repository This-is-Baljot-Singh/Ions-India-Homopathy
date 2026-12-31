import { ArrowUpRight, ArrowDown } from "lucide-react";
import Sections from "./sections";
import HeroMotion from "./hero-motion";
import Header from "./header";
const leaves = [
  ["Secrets Unfold", "The unseen side of homeopathy", "homeopathy"],
  ["Chronic Conditions", "Explore homeopathic treatment", "topics"],
  ["The Glam Room", "Rediscover your prime", "skin"],
  ["Understanding Weakness", "Reclaim your strength", "fatigue"],
  ["Treatment", "What the evidence says", "homeopathy"],
];
export default function Page() {
  return (
    <>
      <a href="#home" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="home">
        <section className="hero">
          <h1>
            <span>Dr. Umang</span> <span>Khanna</span>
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
                    <span className="index">0{i + 1}</span>
                    <ArrowUpRight aria-hidden="true" />
                    <span
                      className="bloom"
                      style={{
                        backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH || ""}/bloom${i}.svg)`,
                      }}
                    />
                    <strong>{name}</strong>
                    <small>{desc}</small>
                  </div>
                </div>
              </a>
            ))}
          </div>
          <HeroMotion />
          <a className="scroll" href="#growth">
            <ArrowDown size={17} /> Discover us
          </a>
        </section>
        <Sections />
      </main>
    </>
  );
}
