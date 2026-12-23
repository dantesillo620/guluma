// Diseño «Boutique»: chat, formulario, catálogo y un movimiento sereno con GSAP + Lenis.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initBot, openBot, gulu } from './bot';
import { initEstado } from './estado';
import { initForm } from './form';
import { initCatalogo } from './catalogo';
import { initLista } from './lista';
import { app } from './util';

gsap.registerPlugin(ScrollTrigger);

const fino = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

initBot();
initForm();
initCatalogo();
initColores(); // antes que la lista: el labial del catálogo empieza en el tono de la portada
initLista();
initCabecera();
initTono();
initEstado();
initAsesoria();
initMarcas();
initGulu();
initAsoma();
initMovimiento();
ocultarAviso();

/** El aviso del chat se retira solo (a los 9 s o al empezar a bajar) para no tapar la portada ni el contenido. */
function ocultarAviso() {
  const t = document.getElementById('teaser');
  if (!t) return;
  const ocultar = () => {
    removeEventListener('scroll', alBajar);
    if (t.hidden) return;
    t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 300, easing: 'ease-out' }).onfinish = () => { t.hidden = true; };
  };
  const alBajar = () => { if (scrollY > 120) ocultar(); };
  addEventListener('scroll', alBajar, { passive: true });
  setTimeout(ocultar, 9000);
}

/** Asesoría rápida: pestañas (con flechas del teclado) y sus cuatro herramientas. */
function initAsesoria() {
  const lista = document.querySelector<HTMLElement>('.bq-tabs');
  if (!lista) return;
  const tabs = [...lista.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const marca = lista.querySelector<HTMLElement>('.bq-tabs-marca')!;
  const mover = (t: HTMLElement) => { marca.style.width = `${t.offsetWidth}px`; marca.style.transform = `translateX(${t.offsetLeft}px)`; };
  const elegir = (t: HTMLButtonElement, foco = false) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(x.getAttribute('aria-controls')!)!;
      panel.hidden = !on;
      if (on && !quieto()) gsap.fromTo(panel, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', clearProps: 'all' });
    });
    mover(t);
    if (foco) t.focus();
    t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(t));
    t.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : -2;
      if (n === -2) return;
      e.preventDefault();
      elegir(tabs[(n + tabs.length) % tabs.length], true);
    });
  });
  const inicial = () => mover(tabs.find((t) => t.getAttribute('aria-selected') === 'true')!);
  inicial();
  document.fonts.ready.then(inicial);
  new ResizeObserver(inicial).observe(lista);

  const grupo = (h: string, fn: (b: HTMLButtonElement) => void) => {
    const g = document.querySelector<HTMLElement>(`[data-herramienta="${h}"]`);
    g?.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
      if (!b) return;
      g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      fn(b);
    });
  };
  const aparece = (el: Element | null) => { if (el && !quieto()) gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }); };

  grupo('piel', (b) => {
    const t = document.querySelector<HTMLTemplateElement>(`template[data-piel="${b.dataset.id}"]`)!;
    document.querySelector<HTMLElement>('.esfera')!.dataset.acabado = t.dataset.acabado;
    document.getElementById('piel-acabado')!.textContent = t.dataset.acabado!;
    document.getElementById('piel-txt')!.textContent = t.dataset.texto!;
    const ul = document.getElementById('piel-lista')!;
    ul.replaceChildren(...t.dataset.buscar!.split('|').map((x) => Object.assign(document.createElement('li'), { textContent: x })));
    aparece(document.getElementById('piel-acabado'));
    if (!quieto()) gsap.from(ul.children, { opacity: 0, y: 8, stagger: 0.06, duration: 0.4, ease: 'power3.out' });
  });

  grupo('rostro', (b) => {
    document.getElementById('rostro-forma')!.setAttribute('d', b.dataset.forma!);
    const [cx, cy, rx, ry, g] = b.dataset.rubor!.split(',').map(Number);
    const pon = (id: string, x: number, giro: number) => {
      const el = document.getElementById(id)!;
      Object.entries({ cx: x, cy, rx, ry }).forEach(([k, v]) => el.setAttribute(k, String(v)));
      el.setAttribute('transform', `rotate(${giro} ${x} ${cy})`);
    };
    pon('rubor-i', cx, g);
    pon('rubor-d', 200 - cx, -g);
    document.getElementById('rubor-nom')!.textContent = b.querySelector('strong')!.textContent;
    document.getElementById('rubor-txt')!.textContent = b.dataset.texto!;
    aparece(document.getElementById('rubor-nom'));
    if (!quieto()) gsap.fromTo('.rostro .rubor', { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' });
  });

  grupo('kit', (b) => {
    const ol = document.getElementById('kit-lista')!;
    ol.replaceChildren(...b.dataset.cosas!.split('|').map((x) => {
      const li = document.createElement('li');
      li.innerHTML = '<span class="kit-check" aria-hidden="true"></span>';
      li.append(x);
      return li;
    }));
    document.getElementById('kit-nom')!.textContent = b.dataset.nombre!;
    document.getElementById('kit-preg')!.dataset.say = `Quiero armar un kit ${b.dataset.nombre!.toLowerCase()}`;
    if (!quieto()) {
      gsap.from(ol.children, { opacity: 0, x: -14, stagger: 0.08, duration: 0.45, ease: 'power3.out' });
      gsap.from(ol.querySelectorAll('.kit-check'), { scale: 0.4, stagger: 0.08, duration: 0.5, ease: 'back.out(3)' });
    }
  });
}

/** Marcas: pestañas por categoría (con flechas del teclado). */
function initMarcas() {
  const lista = document.querySelector<HTMLElement>('.bq-marcas-cats');
  if (!lista) return;
  const tabs = [...lista.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const elegir = (i: number, foco = false) => {
    tabs.forEach((t, j) => {
      const on = j === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')!)!.hidden = !on;
    });
    if (foco) tabs[i].focus();
    tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (!quieto()) gsap.fromTo(`#mp-${i} .logos li`, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out', clearProps: 'opacity,transform' });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => elegir(i));
    t.addEventListener('keydown', (e) => {
      const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (n === null) return;
      e.preventDefault();
      elegir((n + tabs.length) % tabs.length, true);
    });
  });
}

/** Tonos de labial: el elegido pinta el labial de la foto y los detalles de color, y se recuerda para la próxima visita. */
function initColores() {
  const caja = document.querySelector<HTMLElement>('.op-tonos');
  if (!caja) return;
  const nombre = caja.querySelector<HTMLElement>('[data-nombre]')!;
  const botones = [...caja.querySelectorAll<HTMLButtonElement>('button[data-laca]')];
  const poner = (b: HTMLButtonElement) => {
    botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const st = document.documentElement.style;
    st.setProperty('--laca', b.dataset.laca!);
    st.setProperty('--laca-tinta', b.dataset.tinta!);
    nombre.textContent = b.dataset.nombre!;
  };
  // Al pasar de la foto horizontal a la vertical (girar el teléfono), el color espera a que cargue la nueva foto.
  const foto = document.querySelector<HTMLImageElement>('.op-foto img');
  matchMedia('(max-width: 760px)').addEventListener('change', () => foto?.closest('.op-foto')?.classList.remove('lista'));
  let guardado: { id?: string } | null = null;
  try { guardado = JSON.parse(localStorage.getItem('guluma-laca') ?? 'null'); } catch { /* sin almacenamiento */ }
  poner(botones.find((b) => b.dataset.id === guardado?.id) ?? botones[0]);
  botones.forEach((b) => b.addEventListener('click', () => {
    poner(b);
    try { localStorage.setItem('guluma-laca', JSON.stringify({ id: b.dataset.id, color: b.dataset.laca, tinta: b.dataset.tinta })); } catch { /* sin almacenamiento */ }
  }));
}

/** Gulu a mitad de página: escribe su saludo, sigue el cursor con la mirada y saluda al tocarlo. */
function initGulu() {
  const dice = document.getElementById('gulu-dice');
  const grande = document.querySelector<HTMLButtonElement>('.gulu-grande');
  const frases = ['¡Hola! Soy Gulu.', 'Pregúntame por tu tono de base.', '¿Buscas un esmalte en especial?', 'Te digo el horario y cómo llegar.'];
  if (dice) {
    if (quieto()) dice.textContent = frases[0];
    else {
      let i = 0;
      const escribe = (txt: string, fin: () => void) => {
        let n = 0;
        const t = setInterval(() => { dice.textContent = txt.slice(0, ++n); if (n >= txt.length) { clearInterval(t); setTimeout(fin, 2200); } }, 45);
      };
      const siguiente = () => escribe(frases[i++ % frases.length], siguiente);
      let empezo = false;
      new IntersectionObserver(([e], o) => { if (e.isIntersecting && !empezo) { empezo = true; o.disconnect(); siguiente(); } }, { threshold: 0.4 }).observe(dice);
    }
  }
  grande?.addEventListener('click', () => gulu('saluda', '.gulu-grande .gulu'));
  // La mirada de todos los Gulu sigue al cursor.
  if (!fino() || quieto()) return;
  const miradas = [...document.querySelectorAll<SVGGElement>('.gulu .g-mira')];
  addEventListener('pointermove', (e) => {
    miradas.forEach((m) => {
      const r = m.ownerSVGElement!.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.6);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300);
      m.style.transform = `translate(${(dx / d) * 4 * k}px, ${(dy / d) * 3 * k}px)`;
    });
  }, { passive: true });
}

/** Después del catálogo, Gulu se asoma una vez para recordar que puedes preguntarle. */
function initAsoma() {
  const a = document.getElementById('asoma');
  const panel = document.getElementById('panel');
  if (!a || !panel || sessionStorage.getItem('gulu-asomo')) return;
  const ancla = document.querySelector('.bq-hist');
  if (!ancla) return;
  const cerrar = () => {
    sessionStorage.setItem('gulu-asomo', '1');
    if (quieto()) { a.hidden = true; return; }
    gsap.to(a, { y: 30, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => { a.hidden = true; } });
  };
  // Aparece después del catálogo, si el chat sigue cerrado, y se quita antes de la asesoría para no taparla.
  const st = ScrollTrigger.create({
    trigger: ancla, start: 'center 60%', once: true,
    onEnter: () => {
      if (!panel.hidden || sessionStorage.getItem('gulu-asomo')) return;
      document.getElementById('teaser')!.hidden = true;
      a.hidden = false;
      if (!quieto()) {
        gsap.fromTo(a.querySelector('.gulu'), { y: 90, rotate: -12 }, { y: 0, rotate: 0, duration: 0.8, ease: 'back.out(1.6)' });
        gsap.fromTo(a.querySelector('.asoma-txt'), { opacity: 0, scale: 0.92, x: -10 }, { opacity: 1, scale: 1, x: 0, duration: 0.4, delay: 0.35, ease: 'power3.out', transformOrigin: '0% 100%' });
      }
      gulu('saluda', '#asoma .gulu');
      setTimeout(() => { if (!a.hidden) cerrar(); }, 8000);
    },
  });
  ScrollTrigger.create({ trigger: '#tono', start: 'top 55%', onEnter: () => { st.kill(); if (!a.hidden) cerrar(); } });
  document.getElementById('asoma-abrir')?.addEventListener('click', () => { cerrar(); openBot(); });
  a.querySelector('.asoma-x')?.addEventListener('click', cerrar);
  document.getElementById('botBtn')?.addEventListener('click', () => { if (a.hidden) st.kill(); else cerrar(); });
}

/** Fondo al bajar; se esconde al bajar y vuelve al subir. En pantallas angostas, «Menú» abre las secciones. */
function initCabecera() {
  const head = document.getElementById('cabecera');
  if (!head) return;
  const boton = head.querySelector<HTMLButtonElement>('.bq-menu-btn');
  const menu = (abierto: boolean) => {
    head.classList.toggle('abierto', abierto);
    boton?.setAttribute('aria-expanded', String(abierto));
    if (boton) boton.textContent = abierto ? 'Cerrar' : 'Menú';
  };
  const abierto = () => head.classList.contains('abierto');
  boton?.addEventListener('click', () => menu(!abierto()));
  head.querySelectorAll('nav a').forEach((a) => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && abierto()) { menu(false); boton?.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (abierto() && !head.contains(e.target as Node)) menu(false); });
  let last = scrollY;
  const alBajar = () => {
    const y = scrollY;
    head.classList.toggle('solid', y > 30);
    head.classList.toggle('hide', y > last && y > 500 && !abierto() && !head.contains(document.activeElement));
    last = y;
  };
  addEventListener('scroll', alBajar, { passive: true });
  alBajar();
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
      gsap.fromTo(vis, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.7, ease: 'power3.inOut', stagger: 0.06, clearProps: 'clipPath' });
    }
  });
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

    // Portada: la foto se asienta y el texto y los tonos aparecen. Al bajar, la foto se queda un poco atrás.
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.op-foto', { scale: 1.08, duration: 1.8, ease: 'expo.out', clearProps: 'scale' })
      .from('.op-txt > *', { y: 28, opacity: 0, duration: 0.9, stagger: 0.08, clearProps: 'transform,opacity' }, 0.1)
      .from('.op-tonos p', { opacity: 0, duration: 0.6 }, 0.6)
      .from('.op-tonos li', { clipPath: 'inset(0 100% 0 0)', duration: 0.7, stagger: 0.09, ease: 'power2.inOut', clearProps: 'clipPath' }, 0.6);
    gsap.to('.op-foto', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.bq-open', start: 'top top', end: 'bottom top', scrub: true } });

    // Mosaico: cada producto entra a su bloque.
    gsap.utils.toArray<HTMLElement>('.cat:not(.f-foto) img').forEach((img) => {
      gsap.from(img, { yPercent: 14, opacity: 0, duration: 1, ease: E, clearProps: 'transform,translate,rotate,scale,opacity', scrollTrigger: { trigger: img.closest('.cat'), start: 'top 82%', once: true } });
    });

    // Títulos de sección.
    gsap.utils.toArray<HTMLElement>('.bq-h2, .bq-big').forEach((h) => {
      gsap.from(h, { y: 24, opacity: 0, duration: 0.6, ease: E, clearProps: 'transform,opacity', scrollTrigger: { trigger: h, start: 'top bottom', once: true } });
    });

    // 15 años: el número cuenta.
    const num = document.querySelector<HTMLElement>('[data-cuenta]');
    if (num) {
      const o = { v: 0 };
      gsap.to(o, { v: Number(num.dataset.cuenta), duration: 1.4, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: num, start: 'top 85%', once: true } });
    }
    gsap.fromTo('.hist-foto img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.bq-hist', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Vitrina: los productos se acomodan en el estante y se encienden las luces.
    gsap.from('.estante img', { yPercent: 30, opacity: 0, duration: 0.9, stagger: 0.09, ease: E, clearProps: 'transform,opacity', scrollTrigger: { trigger: '.vitrina', start: 'top 80%', once: true } });
    gsap.from('.luces i', { opacity: 0.1, duration: 0.5, stagger: 0.1, clearProps: 'opacity', scrollTrigger: { trigger: '.vitrina', start: 'top 80%', once: true } });

    // Gulu entra con un brinco y saluda.
    gsap.from('.gulu-grande', { y: 120, rotate: -10, opacity: 0, duration: 1.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.bq-gulu', start: 'top 70%', once: true }, onComplete: () => gulu('saluda', '.gulu-grande .gulu') });

    document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    return () => { gsap.ticker.remove(raf); lenis.destroy(); app.lenis = null; };
  });
}
