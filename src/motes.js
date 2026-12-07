// Partículas verdes (estilo hero) para la sección del villano, en Canvas 2D.
// Se concentran a la izquierda, solo animan cuando la sección está visible.
export function initMotes(section, { reduce = false } = {}) {
  const c = document.createElement('canvas');
  c.className = 'villain__motes'; c.setAttribute('aria-hidden', 'true');
  section.insertBefore(c, section.querySelector('.villain__copy'));
  const ctx = c.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, P = [], raf = 0, on = false, last = 0;

  // sprite suave precalculado
  const spr = document.createElement('canvas'); spr.width = spr.height = 64;
  const s = spr.getContext('2d'), g = s.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(190,255,215,1)'); g.addColorStop(.25, 'rgba(61,220,132,.75)'); g.addColorStop(1, 'rgba(61,220,132,0)');
  s.fillStyle = g; s.fillRect(0, 0, 64, 64);

  const rnd = (a, b) => a + Math.random() * (b - a);
  const spawn = (p = {}, fresh = true) => {
    // sesgo a la izquierda: x = W * u^1.6
    p.x = W * Math.pow(Math.random(), 1.6) * .85;
    p.y = fresh ? rnd(0, H) : H + 20;
    p.r = rnd(1.2, 5) * (Math.random() < .1 ? 1.8 : 1);
    p.vy = -rnd(6, 22); p.vx = rnd(-4, 4);
    p.a = rnd(.25, .85); p.ph = rnd(0, 6.28); p.tw = rnd(.6, 1.8);
    return p;
  };
  const size = () => {
    const r = section.getBoundingClientRect(); W = r.width; H = r.height;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(130, W * H / 18000));
    P = Array.from({ length: n }, () => spawn());
    if (reduce) draw(0);
  };
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
    for (const p of P) {
      const f = .55 + .45 * Math.sin(t * p.tw + p.ph);
      ctx.globalAlpha = p.a * f; const d = p.r * 2;
      ctx.drawImage(spr, p.x - p.r, p.y - p.r, d, d);
    }
  };
  const loop = (now) => {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; const t = now / 1000;
    for (const p of P) {
      p.x += (p.vx + Math.sin(t * .5 + p.ph) * 6) * dt; p.y += p.vy * dt;
      if (p.y < -20) spawn(p, false);
    }
    draw(t); raf = on ? requestAnimationFrame(loop) : 0;
  };
  new ResizeObserver(size).observe(section);
  if (!reduce) new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(section);
}
