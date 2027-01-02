// Leave server-rendered text visible if scripting or observers are unavailable.
export function watchEntrances() {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const motion = matchMedia(
    "(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)",
  );
  const saveData = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection?.saveData;
  const hero = document.querySelector<HTMLElement>(".hero")!;
  const heroObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      hero.setAttribute("data-arrived", "");
      heroObserver.disconnect();
    }
  });
  heroObserver.observe(hero);
  const selector =
    ".chapter .eyebrow,.chapter h2,.chapter .quick,.chapter .more>summary,.chapter .copy>p,.chapter .source,.chapter .panel,.chapter .toplink,.chapter [data-reveal],.tiles details";
  const targets = Array.from(document.querySelectorAll<HTMLElement>(selector));
  function show(el: HTMLElement) {
    if (el.hasAttribute("data-seen")) return;
    el.toggleAttribute("data-still", Boolean(saveData || motion.matches));
    el.setAttribute("data-seen", "");
    el.removeAttribute("data-wait");
    if (el.matches(".tiles details")) observer.unobserve(el);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        const chapter = el.closest<HTMLElement>(".chapter");
        const inside = entry.isIntersecting && entry.intersectionRatio > 0;
        el.dataset.shown = String(inside);
        if (inside) show(el);
        if (chapter)
          chapter.dataset.active = String(
            !!chapter.querySelector("[data-shown=true]"),
          );
      }
    },
    { rootMargin: "0px 0px -4% 0px", threshold: [0, 0.01] },
  );
  for (const el of targets) {
    if (!motion.matches && !saveData) el.setAttribute("data-wait", "");
    observer.observe(el);
  }
  function focus(e: FocusEvent) {
    const el = (e.target as Element)?.closest<HTMLElement>("[data-wait]");
    if (el) show(el);
  }
  function settle() {
    if (motion.matches) {
      for (const el of targets) show(el);
    }
  }
  document.addEventListener("focusin", focus);
  motion.addEventListener("change", settle);
  return () => {
    heroObserver.disconnect();
    observer.disconnect();
    motion.removeEventListener("change", settle);
    document.removeEventListener("focusin", focus);

    for (const el of targets) {
      el.removeAttribute("data-wait");
      el.removeAttribute("data-seen");
      el.removeAttribute("data-shown");
      el.removeAttribute("data-still");
    }
  };
}
