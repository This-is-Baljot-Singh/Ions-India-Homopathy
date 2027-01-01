"use client";
import { useRef, useEffect } from "react";

export default function HeroMotion() {
  const control = useRef<HTMLSpanElement>(null);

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
    const fan = hero.querySelector<HTMLElement>(".fan")!;
    const cards = Array.from(fan.querySelectorAll<HTMLElement>(".float"));
    const mobile = matchMedia("(max-width:767px)");
    let update = 0;
    function arrange() {
      if (!mobile.matches) return;
      const stride =
        fan.children[1].getBoundingClientRect().left -
        fan.children[0].getBoundingClientRect().left;
      const index = fan.scrollLeft / stride;
      cards.forEach((card, i) => {
        const position = Math.max(-1, Math.min(1, i - index));
        card.style.setProperty("--angle", `${position * -7}deg`);
        card.style.setProperty("--lift", `${Math.abs(position) * -17}px`);
      });
    }
    function onScroll() {
      cancelAnimationFrame(update);
      update = requestAnimationFrame(arrange);
    }
    function initialize() {
      if (mobile.matches) {
        fan.scrollLeft = (fan.scrollWidth - fan.clientWidth) / 2;
        arrange();
      }
    }
    initialize();
    mobile.addEventListener("change", initialize);
    fan.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const halo = hero.querySelector<HTMLElement>(".pointer")!;
    let frame = 0;
    function track(e: PointerEvent) {
      if (!fine.matches || lowData || e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        halo.style.transform = `translate3d(${e.clientX - 16}px,${e.clientY - 16}px,0)`;
        halo.style.opacity = "1";
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      halo.style.opacity = "0";
    }
    hero.addEventListener("pointermove", track);
    hero.addEventListener("pointerleave", reset);
    fine.addEventListener("change", reset);
    return () => {
      reset();
      observer?.disconnect();
      cancelAnimationFrame(update);
      mobile.removeEventListener("change", initialize);
      fan.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      hero.removeEventListener("pointermove", track);
      hero.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", reset);
    };
  }, []);
  return <span className="pointer" aria-hidden="true" ref={control} />;
}
