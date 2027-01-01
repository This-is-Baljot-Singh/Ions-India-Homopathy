// Recycle five real links around a circular track. No duplicated focus targets.
export function carousel(fan: HTMLElement, lowData = false) {
  const mobile = matchMedia("(max-width:767px)"),
    reduce = matchMedia("(prefers-reduced-motion:reduce)");
  const cards = Array.from(fan.querySelectorAll("a"));
  const controller = new AbortController();
  const { signal } = controller;
  let index = 0,
    pitch = 1,
    frame = 0,
    last = 0,
    velocity = 0,
    direction = -1,
    depth = 0,
    boost = 0,
    lastScroll = scrollY,
    visible = true,
    paused = false,
    keyboard = false;
  let pointer = -1,
    originX = 0,
    originY = 0,
    x = 0,
    time = 0,
    drag = false,
    held = false,
    timer = 0,
    suppress = false;
  const clamp = (n: number, min: number, max: number) =>
    Math.min(max, Math.max(min, n));
  const wrap = (n: number) =>
    n - cards.length * Math.floor(n / cards.length + 0.5);
  function paint() {
    index = wrap(index);
    cards.forEach((el, i) => {
      const pos = wrap(i + index),
        bend = clamp(pos, -1.65, 1.65);
      el.style.transform = `translate3d(${pos * pitch}px,${reduce.matches ? 0 : -Math.abs(bend) * 14}px,0) rotate(${reduce.matches ? 0 : -bend * 8}deg)`;
      el.style.zIndex = String(100 - Math.round(Math.abs(pos) * 36));
    });
  }
  function wake() {
    if (
      !frame &&
      mobile.matches &&
      visible &&
      !document.hidden &&
      !keyboard &&
      pointer === -1 &&
      !reduce.matches &&
      !lowData &&
      !paused
    )
      frame = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (pointer !== -1 || keyboard || !mobile.matches || reduce.matches) return;
    const target =
      direction *
      (paused ? 0 : clamp(pitch * 0.125, 22, 36) * (1 + depth * 4.5) + boost);
    velocity += (target - velocity) * (1 - Math.exp(-dt * 5));
    boost *= Math.exp(-dt * 4);
    index += (velocity * dt) / pitch;
    paint();
    wake();
  }
  function measureDepth() {
    // Retain the selected speed until scroll position changes, even at rest.
    depth = clamp(
      scrollY / Math.max(1, fan.offsetTop + fan.offsetHeight),
      0,
      1,
    );
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = performance.now();
    velocity = 0;
    boost = 0;
    if (!mobile.matches) {
      fan.removeAttribute("data-loop");
      cards.forEach((el) => el.removeAttribute("style"));
      return;
    }
    fan.setAttribute("data-loop", "");
    fan.scrollLeft = 0;
    pitch = cards[0].offsetWidth - 3;
    measureDepth();
    paint();
    wake();
  }
  fan.addEventListener(
    "scroll",
    () => {
      if (mobile.matches && fan.scrollLeft) fan.scrollLeft = 0;
    },
    { signal, passive: true },
  );
  function stopPress() {
    clearTimeout(timer);
    pointer = -1;
    drag = false;
    held = false;
    last = performance.now();
    wake();
  }
  fan.addEventListener(
    "pointerdown",
    (e) => {
      if (!mobile.matches || !e.isPrimary || e.button !== 0) return;
      keyboard = false;
      pointer = e.pointerId;
      originX = x = e.clientX;
      originY = e.clientY;
      time = e.timeStamp;
      suppress = drag = held = false;
      velocity = boost = 0;
      timer = window.setTimeout(() => {
        held = suppress = true;
        paused = !paused;
        fan.toggleAttribute("data-paused", paused);
      }, 480);
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (pointer !== e.pointerId || held) return;
      const dx = e.clientX - originX,
        dy = e.clientY - originY;
      if (!drag) {
        if (Math.hypot(dx, dy) < 7) return;
        clearTimeout(timer);
        suppress = true;
        if (Math.abs(dy) > Math.abs(dx)) {
          stopPress();
          return;
        }
        drag = true;
      }
      const delta = e.clientX - x;
      index += delta / pitch;
      paint();
      const speed = (delta * 1000) / Math.max(8, e.timeStamp - time);
      velocity = clamp(0.55 * velocity + 0.45 * speed, -580, 580);
      x = e.clientX;
      time = e.timeStamp;
    },
    { signal, passive: true },
  );
  window.addEventListener(
    "pointerup",
    (e) => {
      if (pointer !== e.pointerId) return;
      if (drag) {
        direction =
          Math.sign(Math.abs(velocity) > 55 ? velocity : x - originX) ||
          direction;
        if (paused || e.timeStamp - time > 100) velocity = 0;
      }
      stopPress();
    },
    { signal },
  );
  window.addEventListener(
    "pointercancel",
    (e) => {
      if (pointer === e.pointerId) {
        suppress = true;
        velocity = 0;
        stopPress();
      }
    },
    { signal },
  );
  fan.addEventListener(
    "click",
    (e) => {
      if (suppress && e.detail) {
        e.preventDefault();
        suppress = false;
      }
    },
    { signal, capture: true },
  );
  for (const event of ["contextmenu", "dragstart"])
    fan.addEventListener(
      event,
      (e) => {
        if (mobile.matches) e.preventDefault();
      },
      { signal },
    );
  fan.addEventListener(
    "focusin",
    (e) => {
      const el = e.target as HTMLAnchorElement;
      if (
        mobile.matches &&
        el.matches(":focus-visible") &&
        cards.includes(el)
      ) {
        keyboard = true;
        index = -cards.indexOf(el);
        paint();
      }
    },
    { signal },
  );
  fan.addEventListener(
    "focusout",
    () => {
      keyboard = false;
      wake();
    },
    { signal },
  );
  window.addEventListener(
    "scroll",
    () => {
      if (!mobile.matches) return;
      measureDepth();
      const delta = Math.abs(scrollY - lastScroll);
      lastScroll = scrollY;
      if (
        !mobile.matches ||
        !visible ||
        keyboard ||
        pointer !== -1 ||
        reduce.matches ||
        lowData
      )
        return;
      if (paused) return;
      boost = Math.min(240, boost + delta * 0.75);
      wake();
    },
    { signal, passive: true },
  );
  function visibility() {
    if (document.hidden || !visible) {
      cancelAnimationFrame(frame);
      frame = 0;
      boost = velocity = 0;
      stopPress();
    } else {
      last = performance.now();
      wake();
    }
  }
  const observer = window.IntersectionObserver
    ? new IntersectionObserver(([v]) => {
        visible = v.isIntersecting;
        visibility();
      })
    : null;
  observer?.observe(fan);
  document.addEventListener("visibilitychange", visibility, { signal });
  window.addEventListener("resize", sync, { signal });
  reduce.addEventListener("change", sync, { signal });
  mobile.addEventListener("change", sync, { signal });
  sync();
  return () => {
    controller.abort();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    observer?.disconnect();
  };
}
