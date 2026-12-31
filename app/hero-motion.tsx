"use client";
import { useRef, useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
export default function HeroMotion() {
  const control = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const hero = control.current!.closest("section")!;
    const fine = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const lowData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    hero.toggleAttribute("data-lite", !!lowData);
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) =>
            hero.toggleAttribute("data-away", !entry.isIntersecting),
          )
        : null;
    observer?.observe(hero);
    let frame = 0,
      active: HTMLElement | null = null;
    function reset() {
      cancelAnimationFrame(frame);
      active?.removeAttribute("style");
      active = null;
    }
    function track(e: PointerEvent) {
      const card = (e.target as Element).closest<HTMLElement>("[data-leaf]");
      if (active !== card) reset();
      if (
        !card ||
        !fine.matches ||
        e.pointerType === "touch" ||
        paused ||
        lowData
      )
        return;
      active = card;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width,
          y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--tilt-x", `${(0.5 - y) * 8}deg`);
        card.style.setProperty("--tilt-y", `${(x - 0.5) * 10}deg`);
        card.style.setProperty("--gx", `${100 * x}%`);
        card.style.setProperty("--gy", `${100 * y}%`);
      });
    }
    hero.addEventListener("pointermove", track);
    hero.addEventListener("pointerleave", reset);
    fine.addEventListener("change", reset);
    return () => {
      reset();
      observer?.disconnect();
      hero.removeEventListener("pointermove", track);
      hero.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", reset);
    };
  }, [paused]);
  const label = paused ? "Resume card motion" : "Pause card motion";
  return (
    <button
      className="motion-control"
      ref={control}
      aria-label={label}
      title={label}
      data-paused={paused}
      onClick={() => setPaused((v) => !v)}
    >
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>
  );
}
