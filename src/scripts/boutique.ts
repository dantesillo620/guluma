// Diseño «Boutique»: chat, formulario, catálogo y un movimiento sereno con GSAP + Lenis.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initBot } from './bot';
import { initForm } from './form';
import { initCatalogo } from './catalogo';
import { app } from './util';

gsap.registerPlugin(ScrollTrigger);

initBot();
initForm();
initCatalogo();
initCabecera();
initTono();
initMas();
initMovimiento();
ocultarAviso();

/** El aviso del chat se retira solo para no tapar el contenido. */
function ocultarAviso() {
  const t = document.getElementById('teaser');
  if (!t) return;
  setTimeout(() => {
    if (t.hidden) return;
    t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 300, easing: 'ease-out' }).onfinish = () => { t.hidden = true; };
  }, 9000);
}

/** Fondo al bajar; se esconde al bajar y vuelve al subir. */
function initCabecera() {
  const head = document.getElementById('cabecera');
  if (!head) return;
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    head.classList.toggle('solid', y > 30);
    head.classList.toggle('hide', y > last && y > 500 && !head.contains(document.activeElement));
    last = y;
  }, { passive: true });
}

/** Encuentra tu tono: el subtono elegido muestra sus tonos. */
function initTono() {
  const pick = document.querySelector('.bq-tono-pick');
  const items = document.querySelectorAll<HTMLElement>('#tonos li');
  if (!pick) return;
  pick.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-sub]');
    if (!b) return;
    pick.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const vis: HTMLElement[] = [];
    items.forEach((li) => {
      const on = li.dataset.sub === b.dataset.sub;
      li.hidden = !on;
      if (on) vis.push(li);
    });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(vis, { y: 16, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out', stagger: 0.06, clearProps: 'transform,opacity' });
    }
  });
}

/** Lista de categorías: la foto de la derecha sigue a la fila activa. */
function initMas() {
  const lista = document.querySelector('.bq-mas-lista');
  const fotos = document.querySelectorAll<HTMLElement>('.bq-mas-foto img');
  if (!lista) return;
  const botones = lista.querySelectorAll<HTMLButtonElement>('button');
  const activar = (i: string) => {
    fotos.forEach((f) => f.classList.toggle('on', f.dataset.i === i));
    botones.forEach((b) => b.classList.toggle('on', b.dataset.i === i));
  };
  botones.forEach((b) => {
    b.addEventListener('pointerenter', () => activar(b.dataset.i!));
    b.addEventListener('focus', () => activar(b.dataset.i!));
  });
  activar('0');
}

function initMovimiento() {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -90 }, autoRaf: false });
    app.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    const E = 'power3.out';

    // Apertura: el título sube por líneas y el arco se abre desde abajo.
    gsap.timeline({ defaults: { ease: E } })
      .from('.bq-title span', { yPercent: 40, opacity: 0, duration: 1.1, stagger: 0.12 })
      .from('.bq-lead, .bq-open .bq-actions, .bq-facts', { y: 18, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=.7')
      .fromTo('.arco', { clipPath: 'inset(100% 0 0 0 round 999px 999px 18px 18px)' }, { clipPath: 'inset(0% 0 0 0 round 999px 999px 18px 18px)', duration: 1.4, ease: 'power3.inOut' }, 0.1)
      .from('.arco img', { scale: 1.15, duration: 1.8, ease: E }, 0.1);
    gsap.to('.arco img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.bq-open', start: 'top top', end: 'bottom top', scrub: true } });

    // Títulos de sección: aparecen suavemente.
    gsap.utils.toArray<HTMLElement>('.bq-h2:not([data-entra]), .bq-big').forEach((h) => {
      gsap.from(h, { y: 32, opacity: 0, duration: 1, ease: E, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });

    // Mesa de esmaltes: los frascos se acomodan en ola desde el centro.
    gsap.from('.mesa i', { y: 40, opacity: 0, duration: 0.8, ease: E, stagger: { amount: 1.2, grid: 'auto', from: 'center' }, scrollTrigger: { trigger: '.mesa', start: 'top 85%', once: true } });

    // Letrero: el título entra desde un lado y el letrero se enciende.
    gsap.from('.bq-llegada [data-entra]', { x: -60, opacity: 0, duration: 1.1, ease: E, scrollTrigger: { trigger: '.bq-llegada', start: 'top 75%', once: true } });
    gsap.from('.letrero', { opacity: 0.25, filter: 'drop-shadow(0 0 0 rgb(255 255 255/0)) drop-shadow(0 0 0 rgb(60 50 40/0))', duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: '.fachada', start: 'top 80%', once: true } });

    // Reseñas y bloques: suben en cascada.
    const cascada = gsap.utils.toArray<HTMLElement>('.bq-quote, .bq-hist-txt, .bq-visita dl div, .bq-mas-lista li');
    gsap.set(cascada, { y: 24, opacity: 0 });
    ScrollTrigger.batch(cascada, {
      start: 'top 92%', once: true,
      onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, duration: 0.8, ease: E, stagger: 0.08, clearProps: 'transform,opacity' }),
    });

    document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => { gsap.ticker.remove(raf); lenis.destroy(); app.lenis = null; };
  });
}
