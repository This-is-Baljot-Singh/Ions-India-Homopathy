// Leave server-rendered text visible if scripting or observers are unavailable.
export function watchEntrances() {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const motion = matchMedia(
    "(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)",
  );
  const hero = document.querySelector<HTMLElement>(".hero")!;
  const heroObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      hero.setAttribute("data-arrived", "");
      heroObserver.disconnect();
    }
  });
  heroObserver.observe(hero);
  const selector =
    ".chapter .eyebrow,.chapter h2,.chapter .quick,.chapter .more>summary,.chapter .copy>p,.chapter .source,.chapter .panel,.chapter .toplink,.tiles details";
  const targets = Array.from(document.querySelectorAll<HTMLElement>(selector));
  const timers = new Map<HTMLElement, number>();
  function finish(n: HTMLElement) {
    clearTimeout(timers.get(n));
    timers.delete(n);
    n.textContent = n.dataset.value!;
    n.classList.remove("rolling");
  }
  function count(n: HTMLElement) {
    const goal = Number(n.dataset.value);
    let value = 0;
    function next() {
      n.textContent = String(value).padStart(2, "0");
      n.classList.remove("rolling");
      void n.offsetWidth;
      n.classList.add("rolling");
      if (value === goal) {
        timers.delete(n);
        return;
      }
      value++;
      timers.set(n, window.setTimeout(next, goal === 1 ? 390 : 255));
    }
    next();
  }
  function show(el: HTMLElement) {
    if (el.hasAttribute("data-seen")) return;
    el.setAttribute("data-seen", "");
    el.removeAttribute("data-wait");
    const number = el.querySelector<HTMLElement>("b[data-value]");
    if (number && !motion.matches) count(number);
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
    if (!motion.matches) el.setAttribute("data-wait", "");
    observer.observe(el);
  }
  function focus(e: FocusEvent) {
    const el = (e.target as Element)?.closest<HTMLElement>("[data-wait]");
    if (el) show(el);
  }
  function settle() {
    if (motion.matches) {
      for (const n of timers.keys()) finish(n);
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
    for (const n of timers.keys()) finish(n);
    for (const el of targets) {
      el.removeAttribute("data-wait");
      el.removeAttribute("data-seen");
      el.removeAttribute("data-shown");
    }
  };
}
