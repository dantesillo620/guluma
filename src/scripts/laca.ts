// El tono de labial elegido: pinta la portada, los labios de «15 años», a Gulu y los detalles de color, y se recuerda para la
// próxima visita. Cada grupo [data-lacas] tiene un botón [data-tono] por tono (src/data/lacas.ts).
import { lacas } from '../data/lacas';

const CLAVE = 'guluma-laca';
export const LABIAL = 'labial-en-barra'; // el producto del catálogo que sigue este tono

/** Avisa que se eligió un tono de un producto fuera del catálogo; las fichas (lista.ts) lo siguen. */
export const avisarTono = (producto: string, tono: string) => document.dispatchEvent(new CustomEvent('guluma:tono', { detail: { producto, tono } }));

export function ponerLaca(id: string | undefined, elegido = true) {
  const l = lacas.find((x) => x.id === id) ?? lacas[0];
  const raiz = document.documentElement;
  raiz.style.setProperty('--laca', l.color);
  raiz.style.setProperty('--laca-tinta', l.tinta);
  raiz.dataset.laca = l.id;
  document.querySelectorAll<HTMLElement>('[data-lacas]').forEach((g) => {
    g.querySelectorAll<HTMLElement>('[data-tono]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tono === l.id)));
    g.querySelector('[data-tono-n]')!.textContent = l.nombre;
  });
  if (!elegido) return;
  try { localStorage.setItem(CLAVE, JSON.stringify({ id: l.id, color: l.color, tinta: l.tinta })); } catch { /* sin almacenamiento */ }
  avisarTono(LABIAL, l.id);
}

export function initLaca() {
  let guardado: { id?: string } | null = null;
  try { guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null'); } catch { /* sin almacenamiento */ }
  ponerLaca(guardado?.id, false);
  // La portada pone el tono desde mundos.ts, que además anima el labial.
  document.querySelectorAll<HTMLElement>('[data-lacas]:not(.mu-tonos)').forEach((g) => g.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-tono]');
    if (b) ponerLaca(b.dataset.tono);
  }));
}
