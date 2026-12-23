// Tonos del catálogo: la foto va en grises (src/assets/tonos) y encima una capa con máscara, `.pinta`, le da el color.
// Lo usan las fichas, la vista rápida y las miniaturas de «Mi lista» (src/scripts/lista.ts).
import { motionOK } from './util';

export interface Tono { id: string; nombre: string; frase: string; pinta: string }

export const tonosDe = (grupo: Element): Tono[] => [...grupo.querySelectorAll<HTMLElement>('[data-tono]')].map((b) => ({
  id: b.dataset.tono!, nombre: b.dataset.nombre!, frase: b.dataset.frase!, pinta: b.dataset.pinta!,
}));

/** Pone un tono en la foto: el color nuevo sube desde la base y cubre al anterior. */
export function aplicarTono(caja: Element, t: Tono, anima = true) {
  const capa = caja.querySelector('.pinta');
  if (!capa) return;
  const color = document.createElement('i');
  color.style.background = t.pinta;
  const habia = capa.childElementCount > 0;
  capa.append(color);
  const limpiar = () => { if (color.parentNode === capa) while (capa.firstElementChild !== color) capa.firstElementChild!.remove(); };
  if (!anima || !habia || !motionOK()) { limpiar(); return; }
  color.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.2,1)' }).onfinish = limpiar;
}

/** Marca el tono elegido en un grupo de muestras y escribe su nombre. */
export function marcarTono(grupo: Element, t: Tono) {
  grupo.querySelectorAll<HTMLElement>('[data-tono]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tono === t.id)));
  const n = grupo.querySelector('[data-tono-n]');
  if (n) n.textContent = t.nombre;
}
