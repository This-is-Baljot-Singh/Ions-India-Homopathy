"use client";
import { useEffect, useRef } from "react";
export default function Path() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!.closest("section")!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (
      media.matches ||
      (navigator as Navigator & { connection?: { saveData: boolean } })
        .connection?.saveData ||
      !window.IntersectionObserver
    )
      return;
    let started = false;
    const stop = () => {
      el.classList.remove("draw");
      observer.disconnect();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.2 && !started) {
          started = true;
          el.classList.add("draw");
        } else if (started && !entry.isIntersecting) stop();
      },
      { threshold: [0, 0.2] },
    );
    observer.observe(el.querySelector("ol")!);
    media.addEventListener("change", stop);
    return () => {
      stop();
      media.removeEventListener("change", stop);
    };
  }, []);
  return (
    <div className="trail" ref={ref} aria-hidden="true">
      {[
        [
          "wide",
          "0 0 1000 360",
          "M0 178 Q50 90 100 90 C185 90 215 240 300 240 S415 90 500 90 S615 240 700 240 S815 90 900 90 Q950 90 1000 178",
        ],
        [
          "tall",
          "0 0 360 600",
          "M300 0 Q295 12 110 12 C10 12 10 108 110 108 L250 132 C350 132 350 228 250 228 L110 252 C10 252 10 348 110 348 L250 372 C350 372 350 468 250 468 L110 492 C10 492 10 588 110 588 L330 600",
        ],
      ].map(([id, viewBox, d]) => (
        <svg
          key={id}
          className={id}
          viewBox={viewBox}
          preserveAspectRatio="none"
        >
          <path d={d} pathLength="1" vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  );
}
