// Vitrina: un panel abierto; clic, teclado o cursor lo cambian. En escritorio avanza solo
// (la barra de progreso es una animación CSS; al terminar abre el siguiente).
import { $ } from './util';

export function initVitrina() {
  const vit = $('cats');
  if (!vit) return;
  const vps = [...vit.querySelectorAll<HTMLElement>('.vp')];
  let cur = vps.findIndex((p) => p.classList.contains('on'));
  let hov: ReturnType<typeof setTimeout> | undefined;

  const pick = (i: number) => {
    if (i === cur) return;
    cur = i;
    vps.forEach((p, k) => {
      const on = k === i;
      p.classList.toggle('on', on);
      p.querySelector('.vp-h button')?.setAttribute('aria-expanded', String(on));
    });
  };

  vit.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('.vp-h button');
    if (b) pick(Number(b.closest<HTMLElement>('.vp')?.dataset.i));
  });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    vps.forEach((p, k) => {
      p.addEventListener('pointerenter', () => { clearTimeout(hov); hov = setTimeout(() => pick(k), 90); });
      p.addEventListener('pointerleave', () => clearTimeout(hov));
    });
  }
  vit.addEventListener('animationend', (e) => {
    if ((e.target as Element).closest('.vp-bar')) pick((cur + 1) % vps.length);
  });
  new IntersectionObserver(([en]) => vit.classList.toggle('off', !en.isIntersecting), { threshold: 0.35 }).observe(vit);

  // Avance automático solo en pantallas anchas y sin «reducir movimiento».
  const auto = matchMedia('(min-width:761px) and (prefers-reduced-motion: no-preference)');
  const sync = () => vit.classList.toggle('auto', auto.matches);
  sync();
  auto.addEventListener('change', sync);
}
