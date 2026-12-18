// Brillo de iluminador (canvas 2D) en la banda «Nosotras»: partículas que suben y se apartan del cursor.
import { $, app, motionOK } from './util';

type P = { x: number; y: number; s: number; ph: number; sp: number; vy: number; star: boolean };

export function initShimmer() {
  const cv = $<HTMLCanvasElement>('shimmer');
  const ctx = cv?.getContext('2d');
  if (!cv || !ctx) return;
  let W = 0, H = 0, ps: P[] = [], col = '#fff', run = false, vis = false, last = 0;
  const pt = { x: -999, y: -999 };

  const seed = () => {
    const n = Math.round((W * H) / 7000);
    ps = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 2.2, ph: Math.random() * 6.28, sp: 0.6 + Math.random() * 1.6, vy: -(4 + Math.random() * 10), star: Math.random() < 0.22 }));
  };
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    seed();
    paint(0);
  };
  function paint(t: number) {
    ctx!.clearRect(0, 0, W, H);
    ctx!.fillStyle = col;
    for (const p of ps) {
      const near = Math.max(0, 1 - Math.hypot(p.x - pt.x, p.y - pt.y) / 160);
      ctx!.globalAlpha = Math.min(0.12 + 0.5 * Math.pow(Math.max(0, Math.sin(t * p.sp + p.ph)), 3) + near * 0.6, 0.9);
      const s = p.s * (1 + near * 1.2);
      ctx!.beginPath();
      if (p.star) {
        const L = s * 3.2;
        ctx!.moveTo(p.x, p.y - L);
        ctx!.quadraticCurveTo(p.x, p.y, p.x + L, p.y);
        ctx!.quadraticCurveTo(p.x, p.y, p.x, p.y + L);
        ctx!.quadraticCurveTo(p.x, p.y, p.x - L, p.y);
        ctx!.quadraticCurveTo(p.x, p.y, p.x, p.y - L);
      } else ctx!.arc(p.x, p.y, s * 0.7, 0, 6.283);
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;
  }
  function step(now: number) {
    const dt = Math.min(50, now - (last || now)) / 1000;
    last = now;
    for (const p of ps) {
      p.y += p.vy * dt;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      const dx = p.x - pt.x, dy = p.y - pt.y, dd = Math.hypot(dx, dy);
      if (dd < 120 && dd > 0) { p.x += (dx / dd) * 24 * dt; p.y += (dy / dd) * 24 * dt; }
    }
    paint(now / 1000);
    if (vis && !document.hidden) requestAnimationFrame(step);
    else { last = 0; run = false; }
  }
  const go = () => { if (!run && vis && !document.hidden && motionOK()) { run = true; last = 0; requestAnimationFrame(step); } };
  const recolor = () => { col = getComputedStyle(cv).color; paint(performance.now() / 1000); };

  new ResizeObserver(size).observe(cv);
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; go(); }).observe(cv);
  document.addEventListener('visibilitychange', go);
  const host = cv.parentElement!;
  host.addEventListener('pointermove', (e) => {
    const b = cv.getBoundingClientRect();
    pt.x = e.clientX - b.left; pt.y = e.clientY - b.top;
    if (!motionOK()) paint(performance.now() / 1000);
  }, { passive: true });
  host.addEventListener('pointerleave', () => { pt.x = pt.y = -999; });
  recolor();
  app.recolor.push(recolor);
}
