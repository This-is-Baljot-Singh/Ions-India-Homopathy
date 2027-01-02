"use client";
import { watchEntrances } from "./entrances";
import { carousel } from "./carousel";
import { useRef, useEffect } from "react";

export default function HeroMotion() {
  const control = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cleanupEntrances = watchEntrances();
    const hero = control.current!.closest("section")!;
    const fine = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const lowData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    const dispose = carousel(hero.querySelector<HTMLElement>(".fan")!, lowData);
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
    const halo = document.querySelector<HTMLElement>(".pointer")!;
    let frame = 0;
    function track(e: PointerEvent) {
      if (e.pointerType !== "mouse") {
        if (e.pointerType === "touch") reset();
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        halo.style.transform = `translate3d(${e.clientX - 16}px,${e.clientY - 16}px,0)`;
        halo.style.opacity = "1";
        if (fine.matches && !lowData) {
          light.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-50%)`;
          light.style.opacity = "1";
        }
      });
    }
    function reset() {
      cancelAnimationFrame(frame);
      halo.style.opacity = "0";
      light.style.opacity = "0";
    }
    document.addEventListener("pointermove", track);
    document.documentElement.addEventListener("pointerleave", reset);
    function resetLight() {
      light.style.opacity = "0";
    }
    fine.addEventListener("change", resetLight);
    window.addEventListener("blur", reset);
    return () => {
      cleanupEntrances();
      dispose();
      reset();
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("resize", onPageScroll);
      reduced.removeEventListener("change", onPageScroll);
      document.removeEventListener("pointermove", track);
      document.documentElement.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", resetLight);
      window.removeEventListener("blur", reset);
    };
  }, []);
  return <span hidden ref={control} />;
}
