// Portada: cambia de mundo (índice, flechas, teclado, deslizando el dedo o solo, cada pocos segundos) y pinta el producto.
// El mundo que se va se recorta desde una orilla mientras el siguiente llega por detrás: sus capas recorren distancias
// distintas, y eso da la profundidad. Con «reducir movimiento» el cambio es inmediato y nada avanza solo.
import gsap from 'gsap';
import { motionOK } from './util';
import { aplicarTono, marcarTono, tonosDe } from './tonos';
import { avisarTono, LABIAL, ponerLaca } from './laca';
import type { Lista } from './lista';

const CADA = 5200; // ms entre un mundo y otro
/** Cuánto recorre cada capa al entrar, en partes del ancho. */
const RECORRE: Record<string, number> = { palabra: 0.4, producto: 0.16, cerca: 0.55, lejos: 0.75 };
/** Avance del barrido: arranca despacio, cruza rápido y se asienta con suavidad. */
const BARRIDO = [[0, 0], [0.13, 0.012], [0.28, 0.05], [0.41, 0.11], [0.5, 0.19], [0.55, 0.3], [0.59, 0.55], [0.64, 0.8], [0.7, 0.9], [0.8, 0.95], [0.9, 0.98], [1, 1]];
function barrido(t: number) {
  const i = Math.max(1, BARRIDO.findIndex(([x]) => x >= t));
  const [x0, y0] = BARRIDO[i - 1], [x1, y1] = BARRIDO[i];
  const k = (t - x0) / (x1 - x0);
  return y0 + (y1 - y0) * k * k * (3 - 2 * k);
}

export function initMundos(lista?: Lista) {
  const raiz = document.querySelector<HTMLElement>('[data-mundos]');
  if (!raiz) return;
  const todos = <T extends HTMLElement = HTMLElement>(sel: string) => [...raiz.querySelectorAll<T>(sel)];
  const mundos = todos('.mundo');
  const paneles = todos('.mu-tonos');
  const botones = todos<HTMLButtonElement>('[data-ir]');
  const corazon = raiz.querySelector<HTMLButtonElement>('[data-guardar-mundo]')!;
  const pausa = raiz.querySelector<HTMLButtonElement>('[data-pausa]')!;
  const indice = raiz.querySelector<HTMLElement>('[data-indice]')!;
  const capas = (m: HTMLElement) => [...m.querySelectorAll<HTMLElement>('.capa')];
  let actual = 0;
  let paso: gsap.core.Timeline | null = null;

  // ——— Tonos ———
  const clave = () => { const p = paneles[actual]; return `${p.dataset.producto}:${p.querySelector<HTMLElement>('[aria-pressed=true]')!.dataset.tono}`; };
  const verCorazon = () => {
    const dentro = !!lista?.tiene(clave());
    corazon.setAttribute('aria-pressed', String(dentro));
    corazon.setAttribute('aria-label', dentro ? 'Ver mi lista' : 'Guardar este tono en mi lista');
  };
  paneles.forEach((p, i) => p.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-tono]');
    if (!b) return;
    detener();
    const t = tonosDe(p).find((x) => x.id === b.dataset.tono)!;
    aplicarTono(mundos[i].querySelector('.mu-prod')!, t);
    if (p.dataset.producto === LABIAL) ponerLaca(t.id);
    else { marcarTono(p, t); avisarTono(p.dataset.producto!, t.id); }
    verCorazon();
  }));
  // El labial también se puede cambiar más abajo, en «15 años»: aquí ya aparece con ese tono.
  document.addEventListener('guluma:tono', (e) => {
    const { producto, tono } = (e as CustomEvent<{ producto: string; tono: string }>).detail;
    const t = tonosDe(paneles[0]).find((x) => x.id === tono);
    if (producto === LABIAL && t && raiz.getBoundingClientRect().bottom < 0) aplicarTono(mundos[0].querySelector('.mu-prod')!, t, false);
    verCorazon();
  });
  corazon.hidden = !lista;
  corazon.addEventListener('click', () => {
    detener();
    if (lista!.tiene(clave())) lista!.abrir();
    else lista!.agregar([clave()], [corazon]);
  });
  lista?.alCambiar(verCorazon);

  // ——— Cambio de mundo ———
  function marcar(i: number) {
    botones.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    paneles.forEach((p, k) => { p.hidden = k !== i; });
    // En el celular el índice se desliza: el elegido queda a la vista sin mover la página.
    const b = botones[i];
    if (indice.scrollWidth > indice.clientWidth) indice.scrollTo({ left: b.offsetLeft - (indice.clientWidth - b.offsetWidth) / 2, behavior: motionOK() ? 'smooth' : 'auto' });
  }
  const tinta = (i: number) => {
    const oscuro = mundos[i].dataset.oscuro !== undefined;
    raiz!.classList.toggle('oscuro', oscuro);
    document.documentElement.classList.toggle('portada-oscura', oscuro);
  };
  const reposo = () => mundos.forEach((m, k) => {
    m.classList.toggle('activo', k === actual);
    m.classList.remove('sale');
    gsap.set([m, ...capas(m)], { clearProps: 'clipPath,transform' });
  });

  function ir(i: number, dir = i > actual ? 1 : -1) {
    paso?.progress(1);
    if (i === actual) return;
    const a = mundos[actual], b = mundos[i];
    actual = i;
    mundos.forEach((m) => { m.hidden = false; });
    marcar(i);
    verCorazon();
    if (!motionOK()) { tinta(i); reposo(); return; }
    gsap.killTweensOf([...capas(a), ...capas(b)]); // la entrada de la página, si todavía corre
    gsap.set([...capas(a), ...capas(b)], { clearProps: 'transform,opacity' });
    b.classList.add('activo');
    a.classList.add('sale');
    const lado = dir > 0 ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 100%)';
    paso = gsap.timeline({ onComplete: () => { paso = null; reposo(); } })
      .fromTo(a, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: lado, duration: 0.97, ease: barrido }, 0)
      .to(capas(a), { xPercent: -14 * dir, duration: 0.97, ease: barrido }, 0)
      .add(() => tinta(i), 0.54);
    capas(b).forEach((c) => paso!.fromTo(c, { xPercent: dir * RECORRE[c.dataset.capa!] * 100 }, { xPercent: 0, duration: 0.62, ease: 'power2.out' }, 0.45));
  }
  const mover = (d: number) => ir((actual + d + mundos.length) % mundos.length, d);

  botones.forEach((b, i) => b.addEventListener('click', () => { detener(); ir(i); }));
  todos<HTMLButtonElement>('[data-paso]').forEach((b) => b.addEventListener('click', () => { detener(); mover(Number(b.dataset.paso)); }));
  indice.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    detener();
    mover(d);
    botones[actual].focus({ preventScroll: true });
  });
  // Deslizar sobre la escena: horizontal cambia de mundo, vertical sigue bajando la página.
  let x0 = 0, y0 = 0, dedo = -1;
  raiz.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('a,button,.mu-indice,.mu-tonos')) return;
    dedo = e.pointerId; x0 = e.clientX; y0 = e.clientY;
  });
  addEventListener('pointerup', (e) => {
    if (e.pointerId !== dedo) return;
    dedo = -1;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { detener(); mover(dx < 0 ? 1 : -1); }
  });
  addEventListener('pointercancel', () => { dedo = -1; });

  // ——— Avance automático: solo mientras nadie toca la portada y está a la vista ———
  let anda = false, visible = true, reloj = 0;
  const latido = () => { if (anda && visible && !document.hidden && !document.querySelector('dialog[open]')) mover(1); };
  function andar() {
    anda = true;
    clearInterval(reloj);
    reloj = window.setInterval(latido, CADA);
    pausa.classList.remove('parado');
    pausa.setAttribute('aria-label', 'Detener el cambio automático');
  }
  function detener() {
    anda = false;
    clearInterval(reloj);
    pausa.classList.add('parado');
    pausa.setAttribute('aria-label', 'Cambiar solo');
  }
  pausa.addEventListener('click', () => { if (anda) detener(); else { andar(); mover(1); } });
  // Quien llega con el teclado no debe perder lo que está leyendo.
  raiz.addEventListener('focusin', (e) => { if (anda && (e.target as Element).matches(':focus-visible') && e.target !== pausa) detener(); });
  new IntersectionObserver(([e]) => { visible = e.intersectionRatio > 0.45; raiz.classList.toggle('lejos-de-vista', !e.isIntersecting); }, { threshold: [0, 0.45] }).observe(raiz);

  // Las fotos de los demás mundos cargan cuando la página ya terminó.
  const listo = () => {
    mundos.forEach((m) => { m.hidden = false; });
    if (!motionOK()) return;
    pausa.hidden = false;
    if (pausa.classList.contains('parado')) return; // ya tocó algo
    andar();
  };
  if (document.readyState === 'complete') listo(); else addEventListener('load', listo, { once: true });

  // Con ratón, las capas se mueven un poco según su distancia (--k en boutique.css; la suavidad es una transición de CSS).
  if (motionOK() && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const escena = raiz.querySelector<HTMLElement>('.mu-esc')!;
    raiz.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      escena.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
      escena.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
    }, { passive: true });
  }

  reposo();
  marcar(0);
  verCorazon();
}
