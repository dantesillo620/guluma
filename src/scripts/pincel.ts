// Apertura «Pinta tú»: el frasco se abre solo al cargar (la tapa se desenrosca y el pincel sale). Con mouse, el pincel
// sigue al cursor y deja trazos de laca del color elegido que se desvanecen; en pantallas táctiles hace un trazo de muestra
// al abrir y cada vez que eliges un color. Solo corre con movimiento permitido (boutique.ts, dentro de matchMedia).
import gsap from 'gsap';

const PUNTA = { x: 160, y: 506 }; // punta del pincel en unidades del SVG (Apertura.astro)
// Pincel fuera del frasco, a un lado (en pantallas angostas, más abajo para no tapar los botones).
const REPOSO = { x: 190, y: -253 };
const REPOSO_ANGOSTO = { x: 250, y: -120 };
const VIDA = 1700; // ms que dura cada tramo de laca
const FIRME = 350; // ms antes de que la cola empiece a adelgazarse

export function initPincel(): () => void {
  const escena = document.querySelector<HTMLElement>('.op-escena');
  const svg = escena?.querySelector<SVGSVGElement>('.op-svg');
  const lienzo = escena?.querySelector<HTMLCanvasElement>('.op-lienzo');
  const varilla = svg?.querySelector<SVGGElement>('.op-varilla');
  const tapa = svg?.querySelector<SVGGElement>('.op-tapa');
  const pista = escena?.querySelector<HTMLElement>('[data-pista]');
  if (!escena || !svg || !lienzo || !varilla || !tapa) return () => {};
  const ctx = lienzo.getContext('2d');
  if (!ctx) return () => {};
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reposo = () => (escena.clientWidth < 860 ? REPOSO_ANGOSTO : REPOSO);
  const mano = [varilla, tapa];
  const lugarVarilla = varilla.nextElementSibling; // para devolverla detrás del vidrio al limpiar

  // Lienzo a la medida de la escena (nítido en pantallas densas).
  let dpr = 1;
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = Math.round(escena.clientWidth * dpr);
    lienzo.height = Math.round(escena.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const ro = new ResizeObserver(medir);
  ro.observe(escena);
  medir();

  // Conversión entre la pantalla y las unidades del SVG.
  const aSvg = (cx: number, cy: number) => {
    const m = svg.getScreenCTM();
    return m ? new DOMPoint(cx, cy).matrixTransform(m.inverse()) : new DOMPoint(0, 0);
  };
  const puntaEnLienzo = () => {
    const m = svg.getScreenCTM();
    const r = lienzo.getBoundingClientRect();
    const x = (gsap.getProperty(varilla, 'x') as number) + PUNTA.x;
    const y = (gsap.getProperty(varilla, 'y') as number) + PUNTA.y;
    const p = m ? new DOMPoint(x, y).matrixTransform(m) : new DOMPoint(0, 0);
    return { x: p.x - r.left, y: p.y - r.top, k: m?.a ?? 1 };
  };

  gsap.set(mano, { svgOrigin: `${PUNTA.x} ${PUNTA.y}` });
  const qx = gsap.quickTo(mano, 'x', { duration: 0.28, ease: 'power3.out' });
  const qy = gsap.quickTo(mano, 'y', { duration: 0.28, ease: 'power3.out' });
  const qr = gsap.quickTo(mano, 'rotation', { duration: 0.5, ease: 'power3.out' });

  // ——— Pintura: cada tramo se guarda y se redibuja; con el tiempo se adelgaza hasta desaparecer (cola de laca).
  interface Tramo { a: { x: number; y: number }; c: { x: number; y: number }; b: { x: number; y: number }; w: number; color: string; brillo: string; t: number }
  const tramos: Tramo[] = [];
  let pinta = false; // la punta deja laca
  let dentro = false; // el cursor está en la escena
  let prev: { x: number; y: number } | null = null;
  let medio: { x: number; y: number } | null = null;
  let ancho = 0;
  let antes: { x: number; y: number } | null = null;
  let color = 'rgb(163, 17, 43)';
  let brillo = 'rgb(220, 150, 160)';
  let activo = false;

  const leerColor = () => {
    color = getComputedStyle(document.documentElement).getPropertyValue('--laca').trim() || color;
    // El brillo es la misma laca mezclada con blanco, opaco para que no se marquen las uniones.
    const n = color.match(/[\d.]+/g)?.map(Number);
    const hex = color.match(/^#([0-9a-f]{6})$/i)?.[1];
    const rgb = hex ? [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) : n?.slice(0, 3);
    if (rgb?.length === 3) brillo = `rgb(${rgb.map((v) => Math.round(v + (255 - v) * 0.5)).join(',')})`;
  };

  function sumar(p: { x: number; y: number; k: number }) {
    if (!prev || !medio) { prev = p; medio = p; ancho = 22 * p.k; return; }
    const v = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (v < 0.6) return;
    const meta = Math.max(10, 26 - v * 0.4) * p.k;
    ancho += (meta - ancho) * 0.3;
    const m = { x: (prev.x + p.x) / 2, y: (prev.y + p.y) / 2 };
    tramos.push({ a: medio, c: prev, b: m, w: ancho, color, brillo, t: performance.now() });
    prev = p; medio = m;
  }
  const soltar = () => { prev = null; medio = null; };

  function dibujar(ahora: number) {
    while (tramos.length && ahora - tramos[0].t > VIDA) tramos.shift();
    ctx!.clearRect(0, 0, lienzo!.width / dpr, lienzo!.height / dpr);
    ctx!.lineCap = 'round';
    ctx!.lineJoin = 'round';
    const grosor = (t: Tramo) => {
      const e = ahora - t.t;
      return e < FIRME ? t.w : t.w * (1 - gsap.parseEase('power2.in')((e - FIRME) / (VIDA - FIRME)));
    };
    for (const t of tramos) {
      ctx!.strokeStyle = t.color;
      ctx!.lineWidth = grosor(t);
      ctx!.beginPath(); ctx!.moveTo(t.a.x, t.a.y); ctx!.quadraticCurveTo(t.c.x, t.c.y, t.b.x, t.b.y); ctx!.stroke();
    }
    // Brillo de laca: una línea clara y fina sobre el borde de arriba.
    for (const t of tramos) {
      const w = grosor(t);
      if (w < 5) continue;
      const dx = -w * 0.14, dy = -w * 0.2;
      ctx!.strokeStyle = t.brillo;
      ctx!.lineWidth = w * 0.13;
      ctx!.beginPath(); ctx!.moveTo(t.a.x + dx, t.a.y + dy); ctx!.quadraticCurveTo(t.c.x + dx, t.c.y + dy, t.b.x + dx, t.b.y + dy); ctx!.stroke();
    }
  }

  function tick() {
    const ahora = performance.now();
    const p = puntaEnLienzo();
    if (pinta) sumar(p); else soltar();
    dibujar(ahora);
    // El pincel se inclina según hacia dónde va, como si lo arrastraras.
    if (antes) qr(gsap.utils.clamp(-24, 24, -(p.x - antes.x) * 1.6));
    antes = p;
    if (!dentro && !pinta && !tramos.length && !demo?.isActive()) { gsap.ticker.remove(tick); activo = false; qr(0); }
  }
  const activar = () => { if (!activo) { activo = true; antes = null; gsap.ticker.add(tick); } };

  // ——— Trazo de muestra (al abrir; en táctil también al cambiar de color)
  let demo: gsap.core.Timeline | null = null;
  function muestra() {
    if (demo?.isActive()) return;
    leerColor();
    const w = escena!.clientWidth, h = escena!.clientHeight;
    const r = escena!.getBoundingClientRect();
    const angosta = w < 860;
    // Curva en fracciones de la escena: por debajo del frasco, de izquierda a derecha.
    const c = angosta
      ? [[0.08, 0.84], [0.3, 0.7], [0.62, 0.98], [0.93, 0.8]]
      : [[0.54, 0.9], [0.66, 0.74], [0.82, 1.02], [0.96, 0.82]];
    const punto = (t: number) => {
      const u = 1 - t;
      const f = (i: 0 | 1) => u * u * u * c[0][i] + 3 * u * u * t * c[1][i] + 3 * u * t * t * c[2][i] + t * t * t * c[3][i];
      const s = aSvg(r.left + f(0) * w, r.top + f(1) * h);
      return { x: s.x - PUNTA.x, y: s.y - PUNTA.y };
    };
    const ini = punto(0);
    const prog = { t: 0 };
    activar();
    demo = gsap.timeline()
      .to(mano, { x: ini.x, y: ini.y, duration: 0.6, ease: 'power2.inOut' })
      .add(() => { pinta = true; })
      .to(prog, { t: 1, duration: 1.1, ease: 'power1.inOut', onUpdate: () => { const p = punto(prog.t); gsap.set(mano, p); } })
      .add(() => { pinta = false; })
      .to(mano, { x: () => reposo().x, y: () => reposo().y, duration: 0.7, ease: 'power2.inOut' });
  }

  // ——— Abrir el frasco
  let abierto = false;
  const abrir = gsap.timeline({ delay: 1, onComplete: () => {
    abierto = true;
    svg.insertBefore(varilla, tapa); // fuera del frasco, el pincel va delante del vidrio
    muestra();
    if (pista) {
      pista.textContent = mouse ? 'Pasa el cursor por aquí: el pincel pinta con tu color.' : 'Toca un color y el pincel lo prueba.';
      pista.hidden = false;
      gsap.fromTo(pista, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6, delay: 2.2, ease: 'power3.out' });
    }
  } })
    .to('#op-estrias', { attr: { x: -132 }, duration: 0.9, ease: 'power1.inOut' }, 0)
    .to(mano, { y: -16, duration: 0.9, ease: 'power1.inOut' }, 0)
    .to(mano, { y: -250, duration: 0.8, ease: 'power2.inOut' })
    .to(mano, { x: () => reposo().x, y: () => reposo().y, duration: 0.7, ease: 'power2.inOut' });

  // ——— Con mouse: el pincel en tu mano. No pinta sobre botones ni enlaces.
  const mover = (e: PointerEvent) => {
    if (!abierto || demo?.isActive() || e.pointerType !== 'mouse') return;
    dentro = true;
    activar();
    const s = aSvg(e.clientX, e.clientY);
    qx(s.x - PUNTA.x); qy(s.y - PUNTA.y);
    const sobreControl = !!(e.target as Element).closest('a, button');
    if (!pinta && !sobreControl) leerColor();
    pinta = !sobreControl;
  };
  const salir = () => {
    dentro = false; pinta = false;
    if (abierto && !demo?.isActive()) { const r = reposo(); qx(r.x); qy(r.y); }
  };
  if (mouse) {
    escena.addEventListener('pointermove', mover);
    escena.addEventListener('pointerleave', salir);
  }
  // En táctil, cada color nuevo se prueba con un trazo.
  const alColor = (e: Event) => {
    if (!abierto || mouse) return;
    if ((e.target as Element).closest('button[data-laca]')) setTimeout(muestra, 120);
  };
  document.querySelector('.op-colores')?.addEventListener('click', alColor);

  return () => {
    abrir.kill(); demo?.kill();
    gsap.ticker.remove(tick);
    ro.disconnect();
    escena.removeEventListener('pointermove', mover);
    escena.removeEventListener('pointerleave', salir);
    document.querySelector('.op-colores')?.removeEventListener('click', alColor);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    gsap.set(mano, { clearProps: 'all' });
    gsap.set('#op-estrias', { attr: { x: 0 } });
    if (lugarVarilla) svg.insertBefore(varilla, lugarVarilla);
    if (pista) pista.hidden = true;
  };
}
