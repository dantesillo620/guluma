// «Mi lista» y vista rápida del catálogo. La lista vive en localStorage (solo en el teléfono de quien visita):
// se enseña en tienda a pantalla completa o se manda por WhatsApp a quien ella elija.
import gsap from 'gsap';
import { app, motionOK } from './util';

const CLAVE = 'guluma-lista';

interface Prod { id: string; nombre: string; grupo: string; img: HTMLImageElement | null; card: HTMLElement }

export function initLista() {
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
  }]));
  let ids: string[] = [];
  try { ids = (JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as string[]).filter((id) => prods.has(id)); } catch { /* sin almacenamiento */ }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(ids)); } catch { /* sin almacenamiento */ } };

  const q = <T extends Element = HTMLElement>(d: Element, sel: string) => d.querySelector<T & HTMLElement>(sel)!;
  const cuenta = q(abrir, '[data-num-lista]');
  const items = q<HTMLUListElement>(lista, '[data-items]');
  const vacia = q(lista, '[data-vacia]');
  const acciones = q(lista, '[data-acciones]');
  const wa = q<HTMLAnchorElement>(lista, '[data-wa]');
  let actual: Prod | null = null; // producto abierto en la vista rápida

  /** Clases de la ficha que la miniatura y la vista rápida repiten: recorte, color de fondo y borde. */
  const aspecto = (p: Prod) => [...(p.card.querySelector('.ph')?.classList ?? [])].filter((c) => c !== 'ph').join(' ');
  const fuente = (p: Prod) => p.img?.currentSrc || p.img?.src || '';

  function pintar() {
    const n = ids.length;
    cuenta.textContent = String(n);
    cuenta.hidden = n === 0;
    abrir!.setAttribute('aria-label', `Mi lista, ${n} ${n === 1 ? 'producto' : 'productos'}`);
    prods.forEach((p) => p.card.querySelector('[data-guardar]')?.setAttribute('aria-pressed', String(ids.includes(p.id))));
    vacia.hidden = n > 0;
    acciones.hidden = n === 0 || lista!.classList.contains('en-tienda');
    items.replaceChildren(...ids.map((id) => {
      const p = prods.get(id)!;
      const li = document.createElement('li');
      const img = document.createElement('img');
      img.src = fuente(p); img.alt = ''; img.loading = 'lazy'; img.className = aspecto(p);
      const txt = document.createElement('div');
      const h = document.createElement('p'); h.className = 'li-n'; h.textContent = p.nombre;
      const g = document.createElement('p'); g.className = 'li-g'; g.textContent = p.grupo;
      txt.append(h, g);
      const quitar = document.createElement('button');
      quitar.type = 'button'; quitar.className = 'li-x'; quitar.dataset.quitar = id;
      quitar.textContent = 'Quitar';
      quitar.setAttribute('aria-label', `Quitar ${p.nombre.toLowerCase()} de mi lista`);
      li.append(img, txt, quitar);
      return li;
    }));
    const texto = `Hola, esta es mi lista de Guluma Cosmetics (Plaza Fiesta Arboledas, local D 6A):\n${ids.map((id) => `• ${prods.get(id)!.nombre}`).join('\n')}`;
    wa.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    if (actual) estadoVista();
  }

  function estadoVista() {
    const b = q(vista!, '[data-guardar-vista]');
    const dentro = !!actual && ids.includes(actual.id);
    b.setAttribute('aria-pressed', String(dentro));
    q(vista!, '[data-guardar-t]').textContent = dentro ? 'En tu lista' : 'Guardar en mi lista';
  }

  // Un corazoncito vuela desde el producto hasta «Mi lista».
  function vuela(desde: Element) {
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
    gsap.timeline({ onComplete: () => c.remove() })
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
    q(vista!, '.vista-ph').className = `vista-ph ${aspecto(p)}`;
    const img = q<HTMLImageElement>(vista!, '[data-img]');
    img.removeAttribute('srcset');
    img.src = fuente(p);
    if (p.img?.srcset) { img.srcset = p.img.srcset; img.sizes = '(max-width: 700px) 90vw, 440px'; }
    img.alt = p.nombre;
    img.style.objectPosition = p.img?.style.objectPosition ?? '';
    q(vista!, '[data-grupo]').textContent = `${p.grupo} · Precio en tienda`;
    q(vista!, '[data-nombre]').textContent = p.nombre;
    q(vista!, '[data-preguntar]').dataset.say = `¿Tienen ${p.nombre.toLowerCase()} en tienda?`;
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
  q(vista, '[data-guardar-vista]').addEventListener('click', (e) => { if (actual) alternar(actual.id, e.currentTarget as Element); });
  // Preguntar a Gulu: se cierra la vista y el chat (bot.ts escucha data-say en el documento) abre con la pregunta.
  q(vista, '[data-preguntar]').addEventListener('click', () => vista.close());

  document.getElementById('prods')?.addEventListener('click', (e) => {
    const t = e.target as Element;
    const card = t.closest<HTMLElement>('.prod[data-id]');
    if (!card) return;
    const p = prods.get(card.dataset.id!)!;
    const corazon = t.closest('[data-guardar]');
    if (corazon) alternar(p.id, corazon);
    else if (t.closest('[data-ver]')) ver(p);
  });

  pintar();
}
