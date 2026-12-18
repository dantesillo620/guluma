// Catálogo: filtros por grupo y «Ver todo». Con movimiento, las tarjetas se reacomodan con GSAP Flip.
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionOK } from './util';

const VISIBLES = 8;

export function initCatalogo() {
  const grid = document.getElementById('prods');
  const filtros = document.getElementById('filtros');
  const mas = document.getElementById('mas');
  if (!grid || !filtros || !mas) return;
  gsap.registerPlugin(Flip, ScrollTrigger);
  const cards = [...grid.querySelectorAll<HTMLElement>('.prod')];
  let grupo = 'todo';
  let todo = false;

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

  const aplicar = () => {
    const anima = motionOK();
    if (anima) terminarEntrada();
    const estado = anima ? Flip.getState(cards) : null;
    let n = 0;
    cards.forEach((c) => {
      const entra = grupo === 'todo' || c.dataset.g === grupo;
      const cabe = grupo !== 'todo' || todo || n < VISIBLES;
      if (entra) n++;
      c.classList.toggle('fuera', !(entra && cabe));
    });
    mas.hidden = grupo !== 'todo' || todo;
    if (estado) {
      Flip.from(estado, {
        duration: 0.6, ease: 'power3.inOut', absolute: true, stagger: 0.02, nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out', delay: 0.15, stagger: 0.03 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.25, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    } else ScrollTrigger.refresh();
  };

  filtros.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-g]');
    if (!b || b.dataset.g === grupo) return;
    grupo = b.dataset.g!;
    filtros.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    aplicar();
  });

  mas.querySelector('button')?.addEventListener('click', () => {
    todo = true;
    const primera = cards.find((c, i) => i >= VISIBLES && c.classList.contains('fuera'));
    aplicar();
    primera?.querySelector('button')?.focus({ preventScroll: true });
  });
}
