"use client";
import { useEffect, useRef, useState } from "react";
import GrowthSphere from "./growth-sphere";

// The portrait track shares the reference clip's 576 x 1024 coordinate space.
const d =
  "M248 46 C386 2 553 42 560 153 C569 323 296 173 126 244 A54 54 0 0 0 126 352 C211 392 349 340 450 389 A54 54 0 0 1 450 497 C378 538 230 483 126 535 A54 54 0 0 0 126 643 C208 681 367 636 450 681 A54 54 0 0 1 450 789 C355 830 234 775 126 827 A54 54 0 0 0 126 935 C222 978 343 903 472 970 Q534 1009 576 1006";
const spark = "M0 -22 Q1 -2 20 0 Q1 2 0 22 Q-1 2 -20 0 Q-1 -2 0 -22";
// The glint runs on a quiet backing stroke, independently of the brighter sweep.
function paintLight(
  marker: SVGGElement,
  path: SVGPathElement,
  length: number,
  elapsed: number,
  duration: number,
  from = 0,
  to = 1,
) {
  if (elapsed <= 0 || elapsed >= duration) {
    if (marker.style.opacity !== "0") marker.style.opacity = "0";
    return;
  }
  const fraction = from + ((to - from) * elapsed) / duration;
  const point = path.getPointAtLength(length * fraction);
  marker.setAttribute("transform", `translate(${point.x} ${point.y})`);
  marker.style.opacity = String(
    Math.min(0.82, elapsed / 420, (duration - elapsed) / 600),
  );
}
export default function Path() {
  const ref = useRef<SVGSVGElement>(null);

  const [enabled, setEnabled] = useState(false);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const svg = ref.current!,
      list = svg.closest("section")!.querySelector("ol")!;

    const media = matchMedia(
      "(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)",
    );
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData: boolean };
      }
    ).connection;
    const section = list.closest("section")!;
    let motion = false;
    const sync = () => {
      motion =
        !media.matches &&
        !connection?.saveData &&
        typeof svg.getAnimations === "function";
      if (!motion)
        section.querySelector("h2")?.setAttribute("data-title-static", "");
      setEnabled(motion);
      section.toggleAttribute("data-motion", motion);
    };
    let saving = connection?.saveData;
    function change() {
      if (saving !== connection?.saveData) {
        saving = connection?.saveData;
        syncMotion();
      }
    }
    function syncMotion() {
      sync();
      trackTitle();
    }
    media.addEventListener("change", syncMotion);
    connection?.addEventListener?.("change", change);
    let inView = !window.IntersectionObserver;
    const desktop = matchMedia("(min-width: 960px)");
    let frame = 0,
      tracking = false,
      previous = -1;
    function positionTitle() {
      frame = 0;
      const { top } = section.getBoundingClientRect();
      // Sweep during entry; the title is settled once Growth fills the viewport.
      const progress = Math.min(
        1,
        Math.max(0, (0.46 - top / innerHeight) / 0.45),
      );
      if (progress !== previous) {
        section.style.setProperty("--growth-shift", String(progress));
        previous = progress;
      }
    }
    function queueTitle() {
      if (!frame) frame = requestAnimationFrame(positionTitle);
    }
    function trackTitle() {
      const active = motion && inView && !document.hidden && desktop.matches;
      if (active === tracking) return;
      tracking = active;
      if (active) {
        window.addEventListener("scroll", queueTitle, { passive: true });
        window.addEventListener("resize", queueTitle);
        positionTitle();
      } else {
        window.removeEventListener("scroll", queueTitle);
        window.removeEventListener("resize", queueTitle);
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }
    desktop.addEventListener("change", trackTitle);
    const visibility = () => {
      if (inView && !document.hidden) {
        section.setAttribute("data-title-started", "");
        setStarted(true);
      }
      setVisible(inView && !document.hidden);
      section.toggleAttribute("data-entered", inView && !document.hidden);
      trackTitle();
    };
    const observer = window.IntersectionObserver
      ? new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting && entry.intersectionRatio >= 0.24;
            visibility();
          },
          { threshold: [0, 0.24] },
        )
      : null;
    observer?.observe(list);
    document.addEventListener("visibilitychange", visibility);
    syncMotion();
    visibility();
    return () => {
      inView = false;
      trackTitle();
      desktop.removeEventListener("change", trackTitle);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", syncMotion);
      connection?.removeEventListener?.("change", change);
    };
  }, []);
  useEffect(() => {
    const svg = ref.current!,
      line = svg.querySelector<SVGPathElement>(".beam")!,
      tip = svg.querySelector<SVGGElement>(".tip")!;
    const compact = matchMedia("(max-width:959px)");
    let id = 0,
      retries = 0;
    const cues = Array.from(
      svg.closest("section")!.querySelectorAll<HTMLElement>(".spark,li"),
    ).map((el) => ({ el, at: parseFloat(el.dataset.time!) * 1000 }));
    function clear() {
      for (const { el } of cues) el.style.removeProperty("opacity");
      tip.style.opacity = "0";
    }
    function start() {
      cancelAnimationFrame(id);
      if (!enabled) {
        clear();
        return;
      }
      if (!visible) {
        tip.style.opacity = "0";
        return;
      }
      if (!compact.matches) {
        clear();
        const wave = svg.closest("section")!.querySelector(".wave")!;
        const ball = wave.querySelector<SVGGElement>(".wave-ball")!;
        const arcs = Array.from(wave.querySelectorAll<SVGPathElement>(".arc"));
        const animation = arcs[0]?.getAnimations()[0];
        if (!animation) {
          if (retries++ < 5) id = requestAnimationFrame(start);
          return;
        }
        const centerArc = wave.querySelector<SVGPathElement>(".arc-central")!;
        const length = centerArc.getTotalLength();
        function followWave() {
          const travel = (Number(animation.currentTime) % 9300) - 1200;
          paintLight(ball, centerArc, length, travel, 7200);
          id = requestAnimationFrame(followWave);
        }
        id = requestAnimationFrame(followWave);
        return;
      }
      if (settled) {
        clear();
        return;
      }
      const animation = line.getAnimations()[0];
      if (!animation) {
        if (retries++ < 5) {
          id = requestAnimationFrame(start);
          return;
        }
        clear();
        setEnabled(false);
        return;
      }
      const length = line.getTotalLength();
      const finish = Number(animation.effect?.getTiming().duration);
      let revealed = Number(animation.currentTime) > 5500;
      function tick() {
        const elapsed = Number(animation.currentTime) || 0;
        // Once the five milestones are visible, never reset them on another pass.
        if (elapsed >= finish) {
          setSettled(true);
          return;
        }
        const cueTime = (elapsed * 10500) / 5200;
        if (!revealed) {
          for (const { el, at } of cues) {
            const opacity = String(
              Math.max(0, Math.min(1, (cueTime - at) / 280)),
            );
            if (el.style.opacity !== opacity) el.style.opacity = opacity;
          }
          if (elapsed > 5500) revealed = true;
        }
        const travel = elapsed - 2600;
        paintLight(tip, line, length, travel, 7500, 0.28, 0.72);
        id = requestAnimationFrame(tick);
      }
      id = requestAnimationFrame(tick);
    }
    start();
    compact.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(id);
      compact.removeEventListener("change", start);
    };
  }, [enabled, visible, settled]);
  return (
    <div
      aria-hidden="true"
      className={`trail ${settled ? "settled" : enabled ? (started ? "draw" : "pending") : ""} ${visible ? "" : "idle"}`}
    >
      <svg ref={ref} viewBox="0 0 576 1024">
        <path className="beam" d={d} pathLength="1" />
        <g className="tip">
          <GrowthSphere id="portrait-sphere" radius={3.4} />
        </g>
        {[
          [373, 29],
          [126, 244],
          [126, 352],
          [450, 389],
          [450, 497],
          [126, 535],
          [126, 643],
          [450, 681],
          [450, 789],
          [126, 827],
          [126, 935],
        ].map(([x, y], i) => (
          <path
            className="spark"
            key={y}
            transform={`translate(${x} ${y}) scale(${i ? 0.84 : 1.3})`}
            d={spark}
            data-time={
              [0.39, 2.08, 2.62, 3.66, 4.2, 5.23, 5.76, 6.78, 7.32, 8.36, 8.89][
                i
              ]
            }
          />
        ))}
      </svg>
    </div>
  );
}
