"use client";
import { useEffect, useRef, useState } from "react";

// The portrait track shares the reference clip's 576 x 1024 coordinate space.
const d =
  "M248 46 C386 2 553 42 560 153 C569 323 296 173 126 244 A54 54 0 0 0 126 352 C211 392 349 340 450 389 A54 54 0 0 1 450 497 C378 538 230 483 126 535 A54 54 0 0 0 126 643 C208 681 367 636 450 681 A54 54 0 0 1 450 789 C355 830 234 775 126 827 A54 54 0 0 0 126 935 C222 978 343 903 472 970 Q534 1009 576 1006";
const spark = "M0 -22 Q1 -2 20 0 Q1 2 0 22 Q-1 2 -20 0 Q-1 -2 0 -22";
export default function Path() {
  const ref = useRef<SVGSVGElement>(null);

  const [enabled, setEnabled] = useState(false);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(false);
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
    const sync = () => {
      const motion =
        !media.matches &&
        !connection?.saveData &&
        typeof svg.getAnimations === "function";
      setEnabled(motion);
      section.toggleAttribute("data-motion", motion);
    };
    let saving = connection?.saveData;
    function change() {
      if (saving !== connection?.saveData) {
        saving = connection?.saveData;
        sync();
      }
    }
    sync();
    media.addEventListener("change", sync);
    connection?.addEventListener?.("change", change);
    let inView = !window.IntersectionObserver;
    const visibility = () => {
      if (inView && !document.hidden) setStarted(true);
      setVisible(inView && !document.hidden);
      section.toggleAttribute("data-entered", inView && !document.hidden);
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
    visibility();
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", sync);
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
      if (!enabled || !compact.matches) {
        clear();
        return;
      }
      if (!visible) return;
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
      // Each 12s cycle contains two passes, staggered by six seconds.
      const length = line.getTotalLength();
      let lastPoint = -1,
        revealed = false;
      function tick() {
        const elapsed = Number(animation.currentTime) || 0;
        const phase = elapsed % 6000;
        // Once the five milestones are visible, never reset them on another pass.
        const cueTime = (elapsed * 10500) / 5200;
        if (!revealed) {
          for (const { el, at } of cues) {
            const opacity = String(
              Math.max(0, Math.min(1, (cueTime - at) / 280)),
            );
            if (el.style.opacity !== opacity) el.style.opacity = opacity;
          }
          if (elapsed > 5200) revealed = true;
        }
        const distance = Math.min(length, (phase / 5200) * length);
        if (distance !== lastPoint) {
          const pos = line.getPointAtLength(distance);
          tip.setAttribute("transform", `translate(${pos.x} ${pos.y})`);
          tip.style.opacity = distance >= length ? "0" : "1";
          lastPoint = distance;
        }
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
  }, [enabled, visible]);
  return (
    <div
      aria-hidden="true"
      className={`trail ${enabled ? (started ? "draw" : "pending") : ""} ${visible ? "" : "idle"}`}
    >
      <svg ref={ref} viewBox="0 0 576 1024">
        <path className="beam" d={d} pathLength="1" />
        <path className="beam next" d={d} pathLength="1" />
        <g className="tip">
          <path d={spark} />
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
