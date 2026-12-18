// Navegación: mide las barras fijas, se oculta al bajar y tiene una píldora que sigue al cursor.
import { motionOK } from './util';

export function initNav() {
  const root = document.documentElement;
  const sw = document.querySelector<HTMLElement>('.switch');
  const nav = document.querySelector<HTMLElement>('.nav');
  if (!nav) return;

  const measure = new ResizeObserver(() => {
    root.style.setProperty('--swh', (sw?.offsetHeight ?? 0) + 'px');
    root.style.setProperty('--navh', nav.offsetHeight + 'px');
  });
  if (sw) measure.observe(sw);
  measure.observe(nav);

  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    if (motionOK()) nav.classList.toggle('hide', y > last && y > 420 && !nav.contains(document.activeElement));
    if (y < last) nav.classList.remove('hide');
    last = y;
  }, { passive: true });

  const ul = nav.querySelector('ul');
  if (!ul) return;
  const pl = document.createElement('li');
  pl.className = 'pill';
  pl.setAttribute('aria-hidden', 'true');
  ul.prepend(pl);
  const to = (a: HTMLElement) => {
    pl.style.width = a.offsetWidth + 'px';
    pl.style.transform = `translateX(${a.offsetLeft}px)`;
    pl.style.opacity = '1';
  };
  ul.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => {
    a.addEventListener('pointerenter', () => {
      // Si la píldora estaba oculta, aparece ya en su sitio en vez de deslizarse desde el anterior.
      if (pl.style.opacity !== '1') { pl.style.transition = 'none'; to(a); void pl.offsetWidth; pl.style.transition = ''; }
      to(a);
    });
    a.addEventListener('focus', () => to(a));
  });
  ul.addEventListener('pointerleave', () => { pl.style.opacity = '0'; });
  ul.addEventListener('focusout', (e) => { if (!ul.contains(e.relatedTarget as Node)) pl.style.opacity = '0'; });
}
