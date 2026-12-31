"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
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
  if (compact) {
    // Each half ellipse meets both horizontal segments with a horizontal tangent.
    let y = 2,
      d = `M${r.width} ${y}`;
    nodes.forEach(({ x }, i) => {
      const bottom =
        i === nodes.length - 1
          ? r.height - 2
          : (nodes[i].y + nodes[i + 1].y) / 2;
      const rx = Math.min(x - 5, r.width - x - 5, 62);
      d += ` H${x} A${rx} ${(bottom - y) / 2} 0 0 ${i % 2} ${x} ${bottom}`;
      y = bottom;
    });
    return d + ` H${r.width}`;
  }
  let last = { x: 0, y: r.height * 0.37 },
    d = `M0 ${last.y}`;
  for (const point of [...nodes, { x: r.width, y: r.height * 0.37 }]) {
    const mid = (last.x + point.x) / 2;
    d += ` C${mid} ${last.y} ${mid} ${point.y} ${point.x} ${point.y}`;
    last = point;
  }
  return d;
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
    const sync = () => setEnabled(!media.matches && !connection?.saveData);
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
    const visibility = () => setVisible(inView && !document.hidden);
    const observer = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          visibility();
        })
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
      <button
        className="playback"
        type="button"
        style={{ visibility: d ? "visible" : "hidden" }}
        onClick={() => setEnabled((v) => !v)}
      >
        {enabled ? <Pause size={15} /> : <Play size={15} />}
        {enabled ? "Pause" : "Play"} animation
      </button>
    </>
  );
}
