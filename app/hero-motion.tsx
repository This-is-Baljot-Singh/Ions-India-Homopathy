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
    const sky = document.querySelector<HTMLElement>(".atmosphere")!;
    const light = sky.querySelector<HTMLElement>(".light")!;
    sky.toggleAttribute("data-lite", !!lowData);
    const reduced = matchMedia("(prefers-reduced-motion:reduce)");
    let scrollFrame = 0,
      previous = -1;
    function scatter() {
      scrollFrame = 0;
      const progress = reduced.matches
        ? 0
        : Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight / 0.77));
      if (previous === progress) return;
      previous = progress;
      const amount = progress * progress * (3 - 2 * progress);
      hero.style.setProperty("--spread", String(amount));
      hero.style.setProperty(
        "--fade",
        String(Math.min(1, (1 - amount) * 1.65)),
      );
      hero.toggleAttribute("data-departed", progress >= 0.94);
    }
    function onPageScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(scatter);
    }
    scatter();
    window.addEventListener("scroll", onPageScroll, { passive: true });
    window.addEventListener("resize", onPageScroll);
    reduced.addEventListener("change", onPageScroll);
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
        halo.style.opacity = hero.contains(e.target as Node) ? "1" : "0";
        light.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;
        light.style.opacity = "1";
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      halo.style.opacity = "0";
      light.style.opacity = "0";
    }
    document.addEventListener("pointermove", track);
    document.documentElement.addEventListener("pointerleave", reset);
    fine.addEventListener("change", reset);
    return () => {
      reset();
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("resize", onPageScroll);
      reduced.removeEventListener("change", onPageScroll);
      cancelAnimationFrame(update);
      mobile.removeEventListener("change", initialize);
      fan.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", track);
      document.documentElement.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", reset);
    };
  }, []);
  return <span className="pointer" aria-hidden="true" ref={control} />;
}
