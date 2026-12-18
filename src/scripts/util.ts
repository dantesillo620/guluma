import type Lenis from 'lenis';

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

export const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Espacio que ocupa la barra fija de propuestas (no existe en la página principal). */
export const anchorOff = () => (document.querySelector<HTMLElement>('.switch')?.offsetHeight ?? 0) + 16;

/** Estado compartido entre módulos. */
export const app: {
  lenis: Lenis | null;
  onSwitch: (() => void) | null;
  recolor: Array<() => void>;
} = { lenis: null, onSwitch: null, recolor: [] };

/** Desplaza suavemente a un elemento, con Lenis si está activo. */
export function irA(sel: string) {
  const el = document.querySelector<HTMLElement>(sel);
  if (!el) return;
  if (app.lenis) app.lenis.scrollTo(el, { offset: -anchorOff() });
  else el.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto' });
}
