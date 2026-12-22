// Diseño «Boutique»: chat, formulario, catálogo y un movimiento sereno con GSAP + Lenis.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initBot, openBot, gulu } from './bot';
import { initEstado } from './estado';
import { initForm } from './form';
import { initCatalogo } from './catalogo';
import { app } from './util';

gsap.registerPlugin(ScrollTrigger);

const fino = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;


initBot();
initForm();
initCatalogo();
initCabecera();
initTono();
initMas();
initEstado();
initProbador();
initAsesoria();
initRepisa();
initGulu();
initAsoma();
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

/** Probador de esmalte: tocar un frasco o una familia pinta las uñas 3D (o la uña dibujada si no hay WebGL). */
function initProbador() {
  const mesa = document.getElementById('mesa');
  const caja = document.getElementById('probador');
  const una = document.getElementById('una');
  const nom = document.getElementById('probador-nom');
  const preg = document.getElementById('probador-preg');
  const canvas = document.getElementById('una3d') as HTMLCanvasElement | null;
  const fams = document.querySelectorAll<HTMLButtonElement>('.familias button');
  if (!mesa || !caja || !una || !nom || !preg || !canvas) return;
  const frascos = [...mesa.querySelectorAll<HTMLElement>('i')];
  const estado = { color: una.style.fill || '#d11a29', forma: 'almendra', acabado: 'brillante' };
  let vista: import('./una3d').Una3D | null = null;

  const pinta = (color: string, familia: string, sel?: HTMLElement) => {
    estado.color = color;
    una.style.fill = color;
    vista?.color(color);
    nom.textContent = familia;
    preg.dataset.say = `¿Tienen esmaltes ${familia.toLowerCase()}?`;
    fams.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === familia)));
    frascos.forEach((f) => f.classList.toggle('sel', f === sel));
  };
  mesa.addEventListener('click', (e) => {
    const f = (e.target as HTMLElement).closest<HTMLElement>('i');
    if (!f) return;
    frascos.forEach((x) => x.classList.remove('apagado'));
    pinta(f.dataset.c!, f.dataset.f!, f);
    if (!quieto()) gsap.fromTo(f, { y: 0 }, { y: -14, duration: 0.18, ease: 'power2.out', yoyo: true, repeat: 1 });
    // En celular la mesa queda arriba del probador: lleva la vista a las uñas.
    if (innerWidth < 861) caja.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'center' });
  });
  fams.forEach((b) => b.addEventListener('click', () => {
    mesa.classList.add('filtrando');
    frascos.forEach((x) => x.classList.toggle('apagado', x.dataset.f !== b.dataset.f));
    pinta(b.dataset.c!, b.dataset.f!);
  }));
  caja.querySelectorAll<HTMLElement>('.probador-chips').forEach((g) => g.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-v]');
    if (!b) return;
    g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const v = b.dataset.v!;
    if (g.dataset.opcion === 'forma') { estado.forma = v; vista?.forma(v as never); } else { estado.acabado = v; vista?.acabado(v as never); }
  }));

  // Three.js se descarga solo cuando el probador se acerca a la pantalla.
  const soporta = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  if (!soporta) return;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    import('./una3d').then(({ montar }) => {
      vista = montar(canvas, estado as never, !quieto());
      caja.classList.add('listo');
    }).catch(() => { /* se queda la uña dibujada */ });
  }, { rootMargin: '400px 0px' }).observe(caja);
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
  addEventListener('resize', inicial);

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

/** Repisa de la apertura: cada arco lleva al catálogo con su grupo filtrado. */
function initRepisa() {
  document.querySelectorAll<HTMLAnchorElement>('.repisa a[data-grupo]').forEach((a) => a.addEventListener('click', () => {
    document.querySelector<HTMLButtonElement>(`#filtros [data-g="${a.dataset.grupo}"]`)?.click();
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

/** Pasada la mitad de la página, Gulu se asoma una vez para recordar que puedes preguntarle. */
function initAsoma() {
  const a = document.getElementById('asoma');
  const panel = document.getElementById('panel');
  if (!a || !panel || sessionStorage.getItem('gulu-asomo')) return;
  const ancla = document.querySelector('.bq-gulu') ?? document.getElementById('tono');
  if (!ancla) return;
  const cerrar = () => {
    sessionStorage.setItem('gulu-asomo', '1');
    if (quieto()) { a.hidden = true; return; }
    gsap.to(a, { y: 30, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => { a.hidden = true; } });
  };
  // Aparece cuando la sección de Gulu ya quedó atrás, si el chat sigue cerrado.
  const st = ScrollTrigger.create({
    trigger: ancla, start: 'bottom 40%', once: true,
    onEnter: () => {
      if (!panel.hidden || sessionStorage.getItem('gulu-asomo')) return;
      document.getElementById('teaser')!.hidden = true;
      a.hidden = false;
      if (!quieto()) {
        gsap.fromTo(a.querySelector('.gulu'), { y: 90, rotate: -12 }, { y: 0, rotate: 0, duration: 0.8, ease: 'back.out(1.6)' });
        gsap.fromTo(a.querySelector('.asoma-txt'), { opacity: 0, scale: 0.92, x: -10 }, { opacity: 1, scale: 1, x: 0, duration: 0.4, delay: 0.35, ease: 'power3.out', transformOrigin: '0% 100%' });
      }
      gulu('saluda', '#asoma .gulu');
      setTimeout(() => { if (!a.hidden) cerrar(); }, 14000);
    },
  });
  document.getElementById('asoma-abrir')?.addEventListener('click', () => { cerrar(); openBot(); });
  a.querySelector('.asoma-x')?.addEventListener('click', cerrar);
  document.getElementById('botBtn')?.addEventListener('click', () => { if (a.hidden) st.kill(); else cerrar(); });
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
      .from('.bq-title .l > span', { yPercent: 110, duration: 1.2, stagger: 0.12, ease: 'expo.out' })
      .from('.pastilla', { width: 0, marginLeft: 0, marginRight: 0, duration: 1, stagger: 0.15, ease: 'expo.inOut' }, 0.5)
      .from('.pastilla img', { scale: 1.6, duration: 1.4, stagger: 0.15 }, 0.5)
      .from('.bq-lead, .bq-open .bq-actions', { y: 18, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.6)
      .from('.repisa-arco', { yPercent: 40, scaleY: 0.6, opacity: 0, duration: 1.1, stagger: { each: 0.08, from: 'center' }, ease: 'expo.out' }, 0.7)
      .from('.repisa-t, .repisa-nota, .bq-facts', { opacity: 0, y: 10, duration: 0.6, stagger: 0.04 }, 1.1);
    // Al bajar, los arcos de la repisa suben a distintas velocidades y las manchas se separan.
    gsap.utils.toArray<HTMLElement>('.repisa li').forEach((li, i) => {
      gsap.to(li, { y: -[30, 60, 90, 60, 30][i % 5], ease: 'none', scrollTrigger: { trigger: '.bq-open', start: 'top top', end: 'bottom top', scrub: true } });
    });
    gsap.to('.manchas i:nth-child(1)', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.bq-open', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.bq-title', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.bq-open', start: 'top top', end: 'bottom top', scrub: true } });

    // Líneas de fondo que se dibujan al bajar.
    document.querySelectorAll<SVGPathElement>('[data-dibuja]').forEach((p) => {
      const largo = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: largo, strokeDashoffset: largo }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: p.closest('section'), start: 'top 80%', end: 'bottom 40%', scrub: true } });
    });
    // Manchas de color y arcos: se desplazan con el scroll (parallax suave).
    gsap.utils.toArray<HTMLElement>('.gotas, .polvo, .arcos').forEach((f) => {
      gsap.fromTo(f, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: f.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Títulos de sección: aparecen suavemente.
    gsap.utils.toArray<HTMLElement>('.bq-h2:not([data-entra]), .bq-big').forEach((h) => {
      gsap.from(h, { y: 32, opacity: 0, duration: 1, ease: E, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });

    // Mesa de esmaltes: los frascos se acomodan en ola desde el centro.
    // Sin opacidad: si el disparador llega tarde, los frascos igual se ven.
    gsap.from('.mesa i', { y: 36, scaleY: 0.85, duration: 0.8, ease: E, stagger: { amount: 0.9, from: 'center' }, scrollTrigger: { trigger: '.mesa', start: 'top 90%', once: true } });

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

    // Barra de lectura bajo la cabecera.
    gsap.to('.bq-progreso', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // Cinta de productos: avanza sola y acelera con la velocidad del scroll.
    const pista = document.querySelector<HTMLElement>('.bq-cinta .pista');
    if (pista) {
      const loop = gsap.to(pista, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
      let vel = 1;
      ScrollTrigger.create({ trigger: '.bq-cinta', start: 'top bottom', end: 'bottom top', onUpdate: (st) => { vel = 1 + Math.min(6, Math.abs(st.getVelocity()) / 300); loop.timeScale(st.direction < 0 ? -vel : vel); } });
      gsap.ticker.add(() => { const t = loop.timeScale(); if (Math.abs(t) > 1.02) loop.timeScale(t * 0.94); else loop.timeScale(Math.sign(t) || 1); });
    }

    // 15 años: el número cuenta y las palabras se encienden al ritmo del scroll.
    const num = document.querySelector<HTMLElement>('[data-cuenta]');
    if (num) {
      const o = { v: 0 }, fin = Number(num.dataset.cuenta);
      gsap.to(o, { v: fin, duration: 1.6, ease: 'power2.out', onUpdate: () => { num.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: num, start: 'top 85%', once: true } });
    }
    gsap.fromTo('.bq-big .w:not(.cuenta)', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.bq-hist', start: 'top 75%', end: 'top 20%', scrub: true } });

    // Gulu entra con un brinco y su aura respira.
    gsap.from('.gulu-grande', { y: 120, rotate: -10, opacity: 0, duration: 1.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.bq-gulu', start: 'top 70%', once: true }, onComplete: () => gulu('saluda', '.gulu-grande .gulu') });
    gsap.from('.burbuja', { scale: 0.6, opacity: 0, duration: 0.5, delay: 0.5, ease: 'back.out(2)', transformOrigin: '0% 100%', scrollTrigger: { trigger: '.bq-gulu', start: 'top 70%', once: true } });
    gsap.to('.bq-gulu .aura', { scale: 1.08, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.from('.bq-gulu-preg button', { y: 18, opacity: 0, duration: 0.6, ease: E, stagger: 0.06, scrollTrigger: { trigger: '.bq-gulu-preg', start: 'top 90%', once: true } });

    // Probador: sube con un leve giro.
    gsap.from('.probador', { y: 60, rotateX: 8, transformPerspective: 1200, duration: 1.1, ease: E, scrollTrigger: { trigger: '.probador', start: 'top 90%', once: true } });

    // Esmaltes: la mesa se desliza un poco a lo ancho al bajar.
    gsap.fromTo('.mesa', { x: 30 }, { x: -30, ease: 'none', scrollTrigger: { trigger: '.mesa', start: 'top bottom', end: 'bottom top', scrub: true } });

    // Fotos del catálogo: se revelan desde abajo.
    ScrollTrigger.batch('.prod .ph', {
      start: 'top 92%', once: true,
      onEnter: (b) => gsap.fromTo(b, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power3.inOut', stagger: 0.08, clearProps: 'clipPath' }),
    });

    if (fino()) {
      // Catálogo: la foto se inclina hacia el cursor.
      document.querySelectorAll<HTMLElement>('.prod .ph').forEach((ph) => {
        const rx = gsap.quickTo(ph, 'rotationX', { duration: 0.5, ease: 'power3.out' });
        const ry = gsap.quickTo(ph, 'rotationY', { duration: 0.5, ease: 'power3.out' });
        gsap.set(ph, { transformPerspective: 800 });
        ph.addEventListener('pointermove', (e) => { const r = ph.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 10); });
        ph.addEventListener('pointerleave', () => { rx(0); ry(0); });
      });
      // Botones principales: magnéticos.
      document.querySelectorAll<HTMLElement>('.bq-btn:not(.chico)').forEach((b) => {
        const x = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3.out' }), y = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3.out' });
        b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.25); y((e.clientY - r.top - r.height / 2) * 0.35); });
        b.addEventListener('pointerleave', () => { x(0); y(0); });
      });
      // Foto de apertura: se mueve apenas con el cursor.
      const arcos = gsap.utils.toArray<HTMLElement>('.repisa-arco');
      const mueve = arcos.map((a) => ({ x: gsap.quickTo(a, 'x', { duration: 1, ease: 'power3.out' }), r: gsap.quickTo(a, 'rotation', { duration: 1, ease: 'power3.out' }) }));
      const manchas = gsap.utils.toArray<HTMLElement>('.manchas i').map((m) => gsap.quickTo(m, 'x', { duration: 2, ease: 'power3.out' }));
      document.querySelector('.bq-open')?.addEventListener('pointermove', (e) => {
        const k = (e as PointerEvent).clientX / innerWidth - 0.5;
        mueve.forEach((m, i) => { const d = 1 - Math.abs(i - 2) * 0.25; m.x(k * -24 * d); m.r(k * 2.5 * (i - 2) * 0.5); });
        manchas.forEach((m, i) => m(k * (i % 2 ? 60 : -60)));
      });
    }

    document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    return () => { gsap.ticker.remove(raf); lenis.destroy(); app.lenis = null; };
  });
}
