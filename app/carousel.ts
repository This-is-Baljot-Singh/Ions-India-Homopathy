// Recycle five real links around a circular track. No duplicated focus targets.
export function carousel(fan: HTMLElement, lowData = false) {
  const mobile = matchMedia("(max-width:767px)"),
    reduce = matchMedia("(prefers-reduced-motion:reduce)");
  const dragGain = 1.1;
  const cards = Array.from(fan.querySelectorAll("a"));
  const controller = new AbortController();
  const { signal } = controller;
  let index = 0,
    pitch = 1,
    frame = 0,
    depthRange = 1,
    lastScroll = scrollY,
    visible = true,
    keyboard = false;
  let pointer = -1,
    touchId = -1,
    originX = 0,
    originY = 0,
    x = 0,
    drag = false,
    held = false,
    timer = 0,
    suppress = false;
  let direction = -1,
    boost = 0,
    last = 0,
    velocity = 0,
    coast = 0;
  const samples: { x: number; time: number }[] = [];
  function sample(nextX: number, time: number) {
    samples.push({ x: nextX, time });
    while (samples.length > 1 && time - samples[0].time > 155) samples.shift();
  }
  const wrap = (n: number) =>
    n - cards.length * Math.floor(n / cards.length + 0.5);
  function paint() {
    index = wrap(index);
    cards.forEach((el, i) => {
      const pos = wrap(i + index),
        bend = reduce.matches ? 0 : Math.min(1.65, Math.max(-1.65, pos));
      el.style.transform = `translate3d(${(pos * pitch).toFixed(2)}px,${(-Math.abs(bend) * 14).toFixed(2)}px,0) rotate(${(-bend * 8).toFixed(2)}deg)`;
      const z = String(3 - Math.round(Math.abs(pos)));
      if (el.style.zIndex !== z) el.style.zIndex = z;
    });
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    boost = velocity = coast = 0;
  }
  function wake() {
    if (
      !frame &&
      (drag || boost > 0 || velocity > 0 || Math.abs(coast) > 0) &&
      visible &&
      !document.hidden &&
      mobile.matches
    ) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function tick(now: number) {
    frame = 0;
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    if (pointer === -1 && touchId === -1 && !keyboard && !reduce.matches) {
      velocity += (boost - velocity) * (1 - Math.exp(-dt * 14));
      boost *= Math.exp(-dt * 6);
      index += (direction * velocity * dt) / pitch;
      if (coast) {
        const decay = Math.exp(-6.4 * dt);
        index += (coast * (1 - decay)) / (6.4 * pitch);
        coast *= decay;
        if (Math.abs(coast) < 5) coast = 0;
      }
      if (velocity + boost > 1 || coast) frame = requestAnimationFrame(tick);
      else velocity = boost = 0;
    }
    paint();
  }
  function sync() {
    if (!mobile.matches) {
      stop();
      fan.removeAttribute("data-loop");
      cards.forEach((el) => el.removeAttribute("style"));
      return;
    }
    const nextPitch = cards[0].offsetWidth - 3;
    const wasLooping = fan.hasAttribute("data-loop");
    fan.setAttribute("data-loop", "");
    depthRange = Math.max(1, fan.offsetTop + fan.offsetHeight);
    if (!wasLooping || pitch !== nextPitch) {
      pitch = nextPitch;
      lastScroll = scrollY;
      paint();
    }
    if (reduce.matches) {
      stop();
      paint();
    }
  }
  function stopPress() {
    clearTimeout(timer);
    if (drag) {
      stop();
      paint();
    }
    pointer = touchId = -1;
    drag = held = false;
  }
  function begin(x0: number, y0: number, time: number) {
    keyboard = false;
    stop();
    originX = x = x0;
    originY = y0;
    samples.length = 0;
    sample(x0, time);
    suppress = drag = held = false;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      held = suppress = true;
    }, 480);
  }
  function move(nextX: number, nextY: number, time: number) {
    if (held) return false;
    const dx = nextX - originX,
      dy = nextY - originY;
    if (!drag) {
      if (Math.hypot(dx, dy) < 5.5) return false;
      clearTimeout(timer);
      if (Math.abs(dy) > Math.abs(dx)) {
        suppress = true;
        stopPress();
        return false;
      }
      suppress = drag = true;
    }
    sample(nextX, time);
    index += ((nextX - x) * dragGain) / pitch;
    x = nextX;
    wake();
    return true;
  }
  function end(time: number, cancelled = false) {
    const wasDragging = drag;
    let release = 0;
    if (wasDragging && !cancelled) {
      direction = Math.sign(x - originX) || direction;
      const newest = samples.at(-1),
        oldest = samples[0];
      if (
        newest &&
        oldest &&
        newest.time - oldest.time >= 12 &&
        time - newest.time < 170
      ) {
        release = Math.max(
          -1250,
          Math.min(
            1250,
            (1000 * (newest.x - oldest.x)) / (newest.time - oldest.time),
          ),
        );
        release *= Math.max(0, 1 - Math.max(0, time - newest.time - 65) / 105);
      }
    }
    stopPress();
    if (wasDragging && !reduce.matches && Math.abs(release) > 12) {
      coast = release * dragGain;
      wake();
    }
  }
  // TouchEvents keep the actual finger stream separate from pointer cancellation
  // and only claim horizontal drags. Vertical panning and pinch zoom stay native.
  fan.addEventListener(
    "touchstart",
    (e) => {
      if (!mobile.matches) return;
      if (e.touches.length !== 1 || touchId !== -1) {
        stopPress();
        return;
      }
      const t = e.changedTouches[0];
      if (!t) return;
      pointer = -1;
      touchId = t.identifier;
      begin(t.clientX, t.clientY, e.timeStamp);
    },
    { signal, passive: true },
  );
  fan.addEventListener(
    "touchmove",
    (e) => {
      if (touchId === -1) return;
      if (e.touches.length !== 1) {
        stopPress();
        return;
      }
      const t = e.touches[0];
      if (t.identifier !== touchId) return;
      if (move(t.clientX, t.clientY, e.timeStamp) && e.cancelable)
        e.preventDefault();
    },
    { signal, passive: false },
  );
  for (const type of ["touchend", "touchcancel"] as const)
    fan.addEventListener(
      type,
      (e) => {
        if (
          touchId !== -1 &&
          Array.prototype.some.call(
            e.changedTouches,
            (t: Touch) => t.identifier === touchId,
          )
        )
          end(e.timeStamp, type === "touchcancel");
      },
      { signal, passive: true },
    );
  fan.addEventListener(
    "pointerdown",
    (e) => {
      if (
        !mobile.matches ||
        !e.isPrimary ||
        e.button !== 0 ||
        (e.pointerType === "touch" && navigator.maxTouchPoints > 0) ||
        touchId !== -1
      )
        return;
      pointer = e.pointerId;
      begin(e.clientX, e.clientY, e.timeStamp);
      if (e.isTrusted && typeof fan.setPointerCapture === "function") {
        // Capture on the original link so a tap still activates that link.
        (e.target as Element).setPointerCapture(e.pointerId);
      }
    },
    { signal },
  );
  window.addEventListener(
    "pointermove",
    (e) => {
      if (pointer === e.pointerId) move(e.clientX, e.clientY, e.timeStamp);
    },
    { signal, passive: true },
  );
  window.addEventListener(
    "pointerup",
    (e) => {
      if (pointer === e.pointerId) end(e.timeStamp);
    },
    { signal },
  );
  window.addEventListener(
    "pointercancel",
    (e) => {
      if (pointer === e.pointerId) end(e.timeStamp, true);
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
        stop();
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

      const delta = Math.abs(scrollY - lastScroll);
      lastScroll = scrollY;
      if (
        !mobile.matches ||
        !visible ||
        keyboard ||
        pointer !== -1 ||
        touchId !== -1 ||
        reduce.matches ||
        lowData
      )
        return;
      if (!delta) return;
      const depth = Math.min(1, Math.max(0, scrollY / depthRange));
      boost = Math.min(620, boost + delta * (1.6 + depth * 3));
      wake();
    },
    { signal, passive: true },
  );
  function visibility() {
    if (document.hidden || !visible) {
      stop();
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
  const sizeObserver =
    typeof ResizeObserver === "function" ? new ResizeObserver(sync) : null;
  sizeObserver?.observe(fan);
  window.addEventListener("resize", sync, { signal });
  reduce.addEventListener("change", sync, { signal });
  mobile.addEventListener("change", sync, { signal });
  sync();
  return () => {
    sizeObserver?.disconnect();
    stop();
    controller.abort();
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    observer?.disconnect();
  };
}
