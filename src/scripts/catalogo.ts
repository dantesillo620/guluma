// Catálogo: filtros por grupo y «Ver todo». Con movimiento, las tarjetas se reacomodan con GSAP Flip.
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionOK, irA } from './util';

/** Antes de «Ver todo»: dos renglones de cuatro o, en tres columnas, tres renglones llenos. */
const visibles = (grid: HTMLElement) => (getComputedStyle(grid).gridTemplateColumns.split(' ').length === 3 ? 9 : 8);

export function initCatalogo() {
  const grid = document.getElementById('prods');
  const filtros = document.getElementById('filtros');
  const mas = document.getElementById('mas');
  if (!grid || !filtros || !mas) return;
  gsap.registerPlugin(Flip, ScrollTrigger);
  const cards = [...grid.querySelectorAll<HTMLElement>('.prod')];
  let grupo = 'todo';
  let todo = false;
  let tope = 0;
  const ajustarTope = () => {
    if (grupo !== 'todo' || todo || tope === visibles(grid)) return false;
    tope = visibles(grid);
    cards.forEach((c, i) => c.classList.toggle('fuera', i >= tope));
    mas.hidden = cards.length <= tope;
    return true;
  };
  ajustarTope();
  // Al girar la tableta cambian las columnas.
  addEventListener('resize', () => { if (ajustarTope()) ScrollTrigger.refresh(); });

  // Entrada al bajar: las tarjetas suben en cascada (solo la primera vez).
  let entrada: ScrollTrigger[] = [];
  if (motionOK()) {
    const vis = cards.filter((c) => !c.classList.contains('fuera'));
    gsap.set(vis, { y: 48, opacity: 0 });
    entrada = ScrollTrigger.batch(vis, {
      start: 'top 92%', once: true,
      onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.07, clearProps: 'transform,opacity' }),
    });
  }
  const terminarEntrada = () => {
    if (!entrada.length) return;
    entrada.forEach((t) => t.kill());
    entrada = [];
    gsap.killTweensOf(cards);
    gsap.set(cards, { clearProps: 'transform,opacity' });
  };

  let flip: gsap.core.Timeline | null = null;
  const aplicar = () => {
    const anima = motionOK();
    if (anima) terminarEntrada();
    const estado = anima ? Flip.getState(cards) : null;
    flip?.progress(1);
    let n = 0;
    tope = visibles(grid);
    cards.forEach((c) => {
      const entra = grupo === 'todo' || c.dataset.g === grupo;
      const cabe = grupo !== 'todo' || todo || n < tope;
      if (entra) n++;
      c.classList.toggle('fuera', !(entra && cabe));
    });
    mas.hidden = grupo !== 'todo' || todo || cards.length <= tope;
    if (estado) {
      // Las tarjetas se mueven en posición absoluta: la cuadrícula guarda su altura final para que la página no salte.
      grid.style.minHeight = `${grid.offsetHeight}px`;
      ScrollTrigger.refresh();
      flip = Flip.from(estado, {
        duration: 0.6, ease: 'power3.inOut', absolute: true, stagger: 0.02, nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out', delay: 0.15, stagger: 0.03 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.25, ease: 'power2.in' }),
        onComplete: () => { flip = null; grid.style.minHeight = ''; ScrollTrigger.refresh(); },
      });
    } else ScrollTrigger.refresh();
  };

  const filtrar = (g: string) => {
    if (g === grupo) return;
    grupo = g;
    filtros.querySelectorAll<HTMLButtonElement>('button[data-g]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.g === g)));
    aplicar();
  };
  filtros.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-g]');
    if (b) filtrar(b.dataset.g!);
  });
  // Enlaces de otras secciones que llevan al catálogo con un filtro puesto.
  document.querySelectorAll<HTMLAnchorElement>('a[data-filtro]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    filtrar(a.dataset.filtro!);
    irA('#catalogo');
    filtros.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus({ preventScroll: true });
  }));

  mas.querySelector('button')?.addEventListener('click', () => {
    todo = true;
    const primera = cards.find((c) => c.classList.contains('fuera'));
    aplicar();
    primera?.querySelector('button')?.focus({ preventScroll: true });
  });
}
