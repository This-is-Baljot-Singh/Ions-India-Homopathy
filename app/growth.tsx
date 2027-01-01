"use client";
import { useEffect, useRef, useState } from "react";

// Coordinates are measured in CSS pixels. No stretched viewBox or scaled stroke.
function route(svg: SVGSVGElement, compact: boolean) {
  const r = svg.getBoundingClientRect();
  const nodes = Array.from(
    svg.closest("section")!.querySelectorAll(".medal"),
    (icon) => {
      const box = icon.getBoundingClientRect();
      return {
        x: box.left - r.left + box.width / 2,
        y: box.top - r.top + box.height / 2,
      };
    },
  );
  if (!r.width || !nodes.length) return "";
  if (!compact) return "";
  // Each half ellipse meets both horizontal segments with a horizontal tangent.
  let y = 2,
    d = `M${r.width} ${y}`;
  nodes.forEach(({ x }, i) => {
    const bottom =
      i === nodes.length - 1 ? r.height - 2 : (nodes[i].y + nodes[i + 1].y) / 2;
    const rx = Math.min(x - 5, r.width - x - 5, 62);
    d += ` H${x} A${rx} ${(bottom - y) / 2} 0 0 ${i % 2} ${x} ${bottom}`;
    y = bottom;
  });
  return d + ` H${r.width}`;
}
export default function Path() {
  const ref = useRef<SVGSVGElement>(null);
  const [d, setD] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const svg = ref.current!,
      list = svg.closest("section")!.querySelector("ol")!;
    const compact = matchMedia("(max-width:959px)");
    const measure = () => setD(route(svg, compact.matches));
    const resize =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    resize?.observe(list);
    resize?.observe(svg);
    window.addEventListener("resize", measure);
    compact.addEventListener("change", measure);
    measure();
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
      const motion = !media.matches && !connection?.saveData;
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
      resize?.disconnect();
      window.removeEventListener("resize", measure);
      compact.removeEventListener("change", measure);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", sync);
      connection?.removeEventListener?.("change", change);
    };
  }, []);
  return (
    <>
      <div
        aria-hidden="true"
        className={`trail ${enabled && d ? "draw" : ""} ${visible ? "" : "idle"}`}
      >
        <svg ref={ref}>
          <path className="rail" d={d} />
          {[0, 1].map((n) => (
            <path className="beam" key={n} d={d} pathLength="1" />
          ))}
        </svg>
      </div>
    </>
  );
}
