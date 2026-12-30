// «Mi lista» y vista rápida del catálogo. La lista vive en localStorage (solo en el teléfono de quien visita):
// se enseña en tienda a pantalla completa o se manda por WhatsApp a quien ella elija.
import gsap from 'gsap';
import { app, motionOK } from './util';
import { aplicarTono, marcarTono, tonosDe, type Tono } from './tonos';
import { LABIAL } from './laca';

const CLAVE = 'guluma-lista';

interface Prod { id: string; nombre: string; grupo: string; img: HTMLImageElement | null; card: HTMLElement; tonos: Tono[]; tono: Tono | null; /** Solo si vienen del panel (panel-catalogo.ts). */ precio: string; agotado: boolean; propia: boolean }

/** Lo que otras partes de la página pueden hacer con la lista. Cada clave es «producto» o «producto:tono». */
export interface Lista { tiene(clave: string): boolean; agregar(claves: string[], origenes: Element[]): void; abrir(): void; alCambiar(fn: () => void): void }

export function initLista(): Lista | undefined {
  const lista = document.getElementById('mi-lista') as HTMLDialogElement | null;
  const vista = document.getElementById('vista-prod') as HTMLDialogElement | null;
  const abrir = document.querySelector<HTMLButtonElement>('[data-abrir-lista]');
  const cards = [...document.querySelectorAll<HTMLElement>('.prod[data-id]')];
  if (!lista || !vista || !abrir || !cards.length) return;

  const prods = new Map<string, Prod>(cards.map((card) => [card.dataset.id!, {
    id: card.dataset.id!,
    nombre: card.querySelector('h3')?.textContent?.trim() ?? '',
    grupo: card.dataset.g ?? '',
    img: card.querySelector('img'),
    card,
    tonos: tonosDe(card),
    tono: tonosDe(card)[0] ?? null,
    precio: card.dataset.precio ?? '',
    agotado: 'agotado' in card.dataset,
    propia: 'propia' in card.dataset,
  }]));
  // En la lista, un producto con tonos se guarda como «producto:tono»: así caben dos tonos del mismo labial.
  const clave = (p: Prod) => (p.tono ? `${p.id}:${p.tono.id}` : p.id);
  const leer = (k: string) => {
    const [id, tono] = k.split(':');
    const p = prods.get(id);
    if (!p) return null;
    return { p, tono: p.tonos.find((t) => t.id === tono) ?? p.tonos[0] ?? null };
  };
  let ids: string[] = [];
  try { ids = (JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as string[]).flatMap((k) => { const x = leer(k); return x ? [x.tono ? `${x.p.id}:${x.tono.id}` : x.p.id] : []; }); ids = [...new Set(ids)]; } catch { /* sin almacenamiento */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(ids)); } catch { /* sin almacenamiento */ } };

  const q = <T extends Element = HTMLElement>(d: Element, sel: string) => d.querySelector<T & HTMLElement>(sel)!;
  const cuenta = q(abrir, '[data-num-lista]');
  const items = q<HTMLUListElement>(lista, '[data-items]');
  const vacia = q(lista, '[data-vacia]');
  const acciones = q(lista, '[data-acciones]');
  const wa = q<HTMLAnchorElement>(lista, '[data-wa]');
  let actual: Prod | null = null; // producto abierto en la vista rápida
  const avisos: (() => void)[] = [];

  /** Clases de la ficha que la miniatura y la vista rápida repiten: recorte, color de fondo y borde. */
  const aspecto = (p: Prod) => [...(p.card.querySelector('.ph')?.classList ?? [])].filter((c) => c !== 'ph' && c !== 'cargada').join(' ');
  const mascara = (p: Prod) => p.card.querySelector<HTMLElement>('.ph')?.style.getPropertyValue('--m') ?? '';
  /** El color espera a su foto: si no, se vería una mancha sola. */
  const alCargar = (caja: Element, img: HTMLImageElement) => {
    caja.classList.remove('cargada');
    if (img.complete && img.naturalWidth) caja.classList.add('cargada');
    else img.addEventListener('load', () => caja.classList.add('cargada'), { once: true });
  };
  const pregunta = (p: Prod) => (p.agotado ? `¿Cuándo vuelven a tener ${p.nombre.toLowerCase()}?` : `¿Tienen ${p.nombre.toLowerCase()}${p.tono ? ` ${p.tono.frase}` : ''} en tienda?`);
  const fuente = (p: Prod) => p.img?.currentSrc || p.img?.src || '';

  function pintar() {
    const n = ids.length;
    cuenta.textContent = String(n);
    cuenta.hidden = n === 0;
    abrir!.setAttribute('aria-label', `Mi lista, ${n} ${n === 1 ? 'producto' : 'productos'}`);
    prods.forEach((p) => p.card.querySelector('[data-guardar]')?.setAttribute('aria-pressed', String(ids.includes(clave(p)))));
    vacia.hidden = n > 0;
    acciones.hidden = n === 0 || lista!.classList.contains('en-tienda');
    items.replaceChildren(...ids.map((id) => {
      const { p, tono } = leer(id)!;
      const li = document.createElement('li');
      const img = document.createElement('img');
      img.src = fuente(p); img.alt = '';
      const mini = document.createElement('div');
      mini.className = `mini ${aspecto(p)}`;
      mini.append(img);
      if (tono) {
        const capa = document.createElement('span');
        capa.className = 'pinta';
        mini.append(capa);
        mini.style.setProperty('--m', mascara(p));
        aplicarTono(mini, tono, false);
        alCargar(mini, img);
      }
      const txt = document.createElement('div');
      const h = document.createElement('p'); h.className = 'li-n'; h.textContent = p.nombre;
      const g = document.createElement('p'); g.className = 'li-g'; g.textContent = [tono ? `${p.grupo}, ${tono.frase.replace('en ', '')}` : p.grupo, p.precio, p.agotado && 'Agotado'].filter(Boolean).join(' · ');
      txt.append(h, g);
      const quitar = document.createElement('button');
      quitar.type = 'button'; quitar.className = 'li-x'; quitar.dataset.quitar = id;
      quitar.textContent = 'Quitar';
      quitar.setAttribute('aria-label', `Quitar ${p.nombre.toLowerCase()}${tono ? ` ${tono.frase}` : ''} de mi lista`);
      li.append(mini, txt, quitar);
      return li;
    }));
    const texto = `Hola, esta es mi lista de Guluma Cosmetics (Plaza Fiesta Arboledas, local D 6A):\n${ids.map((id) => { const { p, tono } = leer(id)!; return `• ${p.nombre}${tono ? ` ${tono.frase}` : ''}${p.precio && ` (${p.precio})`}`; }).join('\n')}`;
    wa.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    if (actual) estadoVista();
    avisos.forEach((fn) => fn());
  }

  function estadoVista() {
    const b = q(vista!, '[data-guardar-vista]');
    const dentro = !!actual && ids.includes(clave(actual));
    b.setAttribute('aria-pressed', String(dentro));
    q(vista!, '[data-guardar-t]').textContent = dentro ? 'En tu lista' : 'Guardar en mi lista';
  }

  // Un corazoncito vuela desde el producto hasta «Mi lista».
  function vuela(desde: Element, espera = 0) {
    if (!motionOK()) return;
    document.getElementById('cabecera')?.classList.remove('hide');
    const a = desde.getBoundingClientRect(), b = abrir!.getBoundingClientRect();
    const c = document.createElement('div');
    c.className = 'vuelo';
    c.innerHTML = '<svg aria-hidden="true"><use href="#i-corazon"/></svg>';
    document.body.append(c);
    const x0 = a.left + a.width / 2 - 14, y0 = a.top + a.height / 2 - 14;
    const x1 = b.left + 10, y1 = b.top + b.height / 2 - 14;
    gsap.set(c, { x: x0, y: y0 });
    gsap.timeline({ delay: espera, onComplete: () => c.remove() })
      .to(c, { x: x1, duration: 0.7, ease: 'power1.inOut' }, 0)
      .to(c, { y: Math.min(y0, y1) - 80, duration: 0.3, ease: 'power2.out' }, 0)
      .to(c, { y: y1, duration: 0.4, ease: 'power2.in' }, 0.3)
      .to(c, { scale: 0.5, opacity: 0, duration: 0.15 }, 0.62)
      .fromTo(abrir, { scale: 1 }, { scale: 1.12, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, 0.62);
  }

  function alternar(id: string, origen?: Element) {
    const i = ids.indexOf(id);
    if (i >= 0) ids.splice(i, 1);
    else {
      ids.push(id);
      if (origen) {
        if (!origen.closest('dialog')) vuela(origen); // dentro de un diálogo el vuelo quedaría detrás
        if (motionOK()) gsap.fromTo(origen, { scale: 0.75 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      }
    }
    guardar();
    pintar();
  }

  // Elegir un tono cambia la foto, el corazón y la pregunta a Gulu, en la ficha y en la vista rápida.
  const muestras = q(vista, '[data-tonos-vista]');
  function elegirTono(p: Prod, id?: string) {
    const t = p.tonos.find((x) => x.id === id);
    if (!t || t === p.tono) return;
    p.tono = t;
    aplicarTono(p.card.querySelector('.ph')!, t);
    marcarTono(p.card.querySelector('[data-tonos]')!, t);
    p.card.querySelector<HTMLElement>('.preg')!.dataset.say = pregunta(p);
    if (actual === p) {
      aplicarTono(q(vista!, '.vista-ph'), t);
      marcarTono(muestras, t);
      q(vista!, '[data-preguntar]').dataset.say = pregunta(p);
    }
    pintar();
  }
  muestras.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-tono]');
    if (b && actual) elegirTono(actual, b.dataset.tono);
  });
  // Los tonos elegidos en la portada pasan a su ficha, hasta que se toca uno en la ficha misma. El labial empieza en el recordado.
  const propios = new Set<Prod>();
  const labial = prods.get(LABIAL);
  if (labial) elegirTono(labial, document.documentElement.dataset.laca);
  document.addEventListener('guluma:tono', (e) => {
    const { producto, tono } = (e as CustomEvent<{ producto: string; tono: string }>).detail;
    const p = prods.get(producto);
    if (p && !propios.has(p)) elegirTono(p, tono);
  });
  muestras.addEventListener('click', () => { if (actual) propios.add(actual); });

  // Abrir y cerrar diálogos: Lenis se detiene mientras están abiertos.
  const mostrar = (d: HTMLDialogElement) => {
    d.showModal();
    app.lenis?.stop();
    if (motionOK()) gsap.fromTo(q(d, '.dlg-in'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
  };
  [lista, vista].forEach((d) => {
    d.addEventListener('close', () => {
      if (!lista.open && !vista.open) app.lenis?.start();
      if (d === lista) salirTienda();
      if (d === vista) actual?.card.querySelector<HTMLElement>('[data-ver]')?.focus({ preventScroll: true });
    });
    d.addEventListener('click', (e) => {
      if (e.target === d || (e.target as Element).closest('[data-cerrar]')) d.close();
    });
  });

  // «Mostrar en tienda»: la lista a pantalla completa y con letra grande, para enseñarla a quien atiende.
  function salirTienda() {
    lista!.classList.remove('en-tienda');
    q(lista!, '[data-titulo]').textContent = 'Mi lista';
    q(lista!, '[data-texto]').textContent = 'Guarda lo que te interesa y enséñalo en tienda o mándatelo por WhatsApp.';
    q(lista!, '[data-volver]').hidden = true;
    pintar();
  }
  q(lista, '[data-tienda]').addEventListener('click', () => {
    lista.classList.add('en-tienda');
    q(lista, '[data-titulo]').textContent = 'Busco esto';
    q(lista, '[data-texto]').textContent = 'Enséñale esta pantalla a quien te atiende en Guluma.';
    q(lista, '[data-volver]').hidden = false;
    pintar();
    q(lista, '[data-salir-tienda]').focus();
  });
  q(lista, '[data-salir-tienda]').addEventListener('click', () => { salirTienda(); q(lista, '[data-tienda]').focus(); });
  q(lista, '[data-vaciar]').addEventListener('click', () => { ids = []; guardar(); pintar(); q(lista, '[data-cerrar]').focus(); });
  items.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-quitar]');
    if (b) { alternar(b.dataset.quitar!); (items.querySelector('[data-quitar]') as HTMLElement | null ?? q(lista, '[data-cerrar]')).focus(); }
  });
  abrir.addEventListener('click', () => mostrar(lista));

  // Vista rápida: la foto crece desde su tarjeta.
  function ver(p: Prod) {
    actual = p;
    const caja = q(vista!, '.vista-ph');
    caja.className = `vista-ph ${aspecto(p)}`;
    const img = q<HTMLImageElement>(vista!, '[data-img]');
    img.removeAttribute('srcset');
    img.src = fuente(p);
    if (p.img?.srcset) { img.srcset = p.img.srcset; img.sizes = '(max-width: 700px) 90vw, 440px'; }
    img.alt = p.nombre;
    img.style.objectPosition = p.img?.style.objectPosition ?? '';
    q(caja, '.pinta').replaceChildren();
    muestras.hidden = !p.tono;
    muestras.innerHTML = p.card.querySelector('[data-tonos]')?.innerHTML ?? '';
    muestras.setAttribute('aria-label', `Tonos de ${p.nombre.toLowerCase()}`);
    if (p.tono) {
      caja.style.setProperty('--m', mascara(p));
      aplicarTono(caja, p.tono, false);
      alCargar(caja, img);
    }
    q(vista!, '[data-grupo]').textContent = `${p.grupo} · ${p.precio || 'Precio en tienda'}`;
    q(vista!, '[data-nombre]').textContent = p.nombre;
    q(vista!, '[data-nota]').textContent = [
      p.agotado ? 'Agotado por ahora.' : p.precio || p.propia ? 'Disponible en tienda.' : p.tono ? 'Precio y existencias en tienda.' : 'Precio, tonos y existencias en tienda.',
      p.propia ? '' : p.tono ? 'La foto y los tonos son de ejemplo.' : 'La foto es ilustrativa.',
    ].filter(Boolean).join(' ');
    q(vista!, '[data-preguntar]').textContent = p.agotado ? 'Preguntar a Gulu cuándo llega' : 'Preguntar a Gulu si lo tienen';
    q(vista!, '[data-preguntar]').dataset.say = pregunta(p);
    estadoVista();
    vista!.showModal();
    app.lenis?.stop();
    if (!motionOK()) return;
    const ph = q(vista!, '.vista-ph');
    const de = p.card.querySelector('.ph')!.getBoundingClientRect(), a = ph.getBoundingClientRect();
    gsap.fromTo(ph,
      { x: de.left - a.left, y: de.top - a.top, scale: de.width / a.width, transformOrigin: '0 0' },
      { x: 0, y: 0, scale: 1, duration: 0.6, ease: 'power3.inOut', clearProps: 'transform' });
    gsap.from(vista!.querySelectorAll('.vista-txt > *, .dlg-x'), { y: 16, opacity: 0, duration: 0.5, stagger: 0.05, delay: 0.25, ease: 'power3.out' });
  }
  q(vista, '[data-guardar-vista]').addEventListener('click', (e) => { if (actual) alternar(clave(actual), e.currentTarget as Element); });
  // Preguntar a Gulu: se cierra la vista y el chat (bot.ts escucha data-say en el documento) abre con la pregunta.
  q(vista, '[data-preguntar]').addEventListener('click', () => vista.close());

  document.getElementById('prods')?.addEventListener('click', (e) => {
    const t = e.target as Element;
    const card = t.closest<HTMLElement>('.prod[data-id]');
    if (!card) return;
    const p = prods.get(card.dataset.id!)!;
    const corazon = t.closest('[data-guardar]');
    const tono = t.closest<HTMLElement>('[data-tono]');
    if (tono) { propios.add(p); elegirTono(p, tono.dataset.tono); }
    else if (corazon) alternar(clave(p), corazon);
    else if (t.closest('[data-ver]')) ver(p);
  });

  pintar();

  return {
    tiene: (k) => ids.includes(k) || !leer(k), // lo que se quitó en el panel no cuenta como pendiente
    agregar(claves, origenes) {
      const nuevas = claves.filter((k) => !ids.includes(k) && leer(k));
      nuevas.forEach((k) => vuela(origenes[claves.indexOf(k)], nuevas.indexOf(k) * 0.09));
      ids.push(...nuevas);
      guardar();
      pintar();
    },
    abrir: () => mostrar(lista),
    alCambiar: (fn) => { avisos.push(fn); },
  };
}
