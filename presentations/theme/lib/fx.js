// Canvas effects shared by both decks. Framework-free: give it a <canvas>, get a stop() back.

const PALETTE = ["#F7DF1E", "#F5A800", "#689F63", "#A5D16F", "#FFF3C4"];
const reducedMotion = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

function fit(canvas) {
  // clientWidth/Height are the LAYOUT size: unlike getBoundingClientRect they ignore the transform
  // a slide deck scales its slides with, so the canvas never measures itself as 1px while a slide animates in.
  // Deliberately NOT multiplied by devicePixelRatio: chunky pixels are the look.
  canvas.width = Math.max(1, canvas.clientWidth);
  canvas.height = Math.max(1, canvas.clientHeight);
}

/** Slow, twinkling pixels drifting upward behind everything. */
export function startPixelField(canvas, { count = 64, size = 6 } = {}) {
  const ctx = canvas.getContext("2d");
  fit(canvas);
  const ro = new ResizeObserver(() => fit(canvas));
  ro.observe(canvas);

  const spawn = (anywhere) => ({
    x: rand(0, canvas.width),
    y: anywhere ? rand(0, canvas.height) : canvas.height + size,
    s: Math.random() < 0.22 ? size * 2 : size,
    vy: rand(6, 24),
    phase: rand(0, 6.28),
    c: PALETTE[(Math.random() * PALETTE.length) | 0],
    a: rand(0.1, 0.32),
  });
  const dots = Array.from({ length: count }, () => spawn(true));

  let raf = 0;
  let stopped = false;
  let last = performance.now();
  const frame = (t) => {
    if (stopped) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const d of dots) {
      d.y -= d.vy * dt;
      d.x += Math.sin(t / 1800 + d.phase) * 5 * dt;
      if (d.y < -d.s) Object.assign(d, spawn(false));
      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t / 650 + d.phase));
      ctx.globalAlpha = d.a * twinkle * 2.2;
      ctx.fillStyle = d.c;
      ctx.fillRect(Math.round(d.x / size) * size, Math.round(d.y / size) * size, d.s, d.s);
    }
    raf = requestAnimationFrame(frame);
  };
  if (reducedMotion()) {
    frame(performance.now());
    cancelAnimationFrame(raf);
  } else raf = requestAnimationFrame(frame);

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
  };
}

/** A burst of pixel confetti from (x, y) in the canvas's own pixels; resolves when it has all faded. */
export function burstConfetti(canvas, { x, y, count = 110 } = {}) {
  fit(canvas);
  const ctx = canvas.getContext("2d");
  const cx = x ?? canvas.width / 2;
  const cy = y ?? canvas.height / 2;
  const bits = Array.from({ length: count }, () => {
    const angle = rand(-Math.PI, 0) + rand(-0.4, 0.4);
    const speed = rand(260, 720);
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      s: [6, 8, 10, 14][(Math.random() * 4) | 0],
      c: PALETTE[(Math.random() * PALETTE.length) | 0],
      life: rand(1.6, 2.8),
      age: 0,
    };
  });
  return new Promise((resolve) => {
    let last = performance.now();
    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const b of bits) {
        b.age += dt;
        if (b.age >= b.life) continue;
        alive++;
        b.vy += 900 * dt; // gravity
        b.vx *= 1 - 0.8 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        ctx.globalAlpha = Math.min(1, (b.life - b.age) / 0.6);
        ctx.fillStyle = b.c;
        ctx.fillRect(Math.round(b.x / 4) * 4, Math.round(b.y / 4) * 4, b.s, b.s);
      }
      if (alive > 0) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}
