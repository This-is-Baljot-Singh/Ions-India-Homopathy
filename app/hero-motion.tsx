"use client";
import { carousel } from "./carousel";
import { useRef, useEffect } from "react";

export default function HeroMotion() {
  const control = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Observe the artwork rather than the growing topic directory.
    const chapters =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                const parent = e.target.closest("section");
                (e.target as HTMLElement).dataset.shown = String(
                  e.isIntersecting,
                );
                if (parent)
                  parent.dataset.active = String(
                    !!parent.querySelector("[data-shown=true]"),
                  );
              }
            },
            { rootMargin: "0px 0px -6% 0px" },
          )
        : null;
    document
      .querySelectorAll(".chapter .copy, .chapter .panel")
      .forEach((el) => chapters?.observe(el));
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
    const halo = hero.querySelector<HTMLElement>(".pointer")!;
    let frame = 0;
    function track(e: PointerEvent) {
      if (!fine.matches || lowData || e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        halo.style.transform = `translate3d(${e.clientX - 16}px,${e.clientY - 16}px,0)`;
        halo.style.opacity = (e.target as Element)?.closest?.(".hero,.panel")
          ? "1"
          : "0";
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
      chapters?.disconnect();
      dispose();
      reset();
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("resize", onPageScroll);
      reduced.removeEventListener("change", onPageScroll);
      document.removeEventListener("pointermove", track);
      document.documentElement.removeEventListener("pointerleave", reset);
      fine.removeEventListener("change", reset);
    };
  }, []);
  return <span className="pointer" aria-hidden="true" ref={control} />;
}
