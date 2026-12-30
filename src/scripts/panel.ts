// Panel de demostración (/panel): agregar, cambiar y quitar productos. Se guarda en este navegador (panel-datos.ts) y el
// catálogo lo lee al abrir la página (panel-catalogo.ts). Los renglones y la vista previa salen de las fichas de verdad.
import { conPanel, nueva, vestir } from './panel-catalogo';
import { CLAVE_PANEL, esPropia, guardarPanel, leerPanel, type Ficha } from './panel-datos';

const q = <T extends HTMLElement = HTMLElement>(s: string, d: ParentNode = document) => d.querySelector<T>(s)!;
const plano = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ANCHO = 800; // de la foto guardada: alcanza para la vista en grande de un celular
const PESO = 220_000; // caracteres por foto: así caben más de veinte (Safari y Chrome guardan unos 5 millones)

/** Las 24 fichas de ejemplo, recién copiadas de la plantilla y con su tono puesto (sin esperar a la foto no parpadean). */
const fichasBase = () => {
  const copia = document.importNode(q<HTMLTemplateElement>('#fichas').content, true);
  copia.querySelectorAll('.tinte').forEach((x) => x.classList.add('cargada'));
  return [...copia.querySelectorAll<HTMLElement>('.prod')];
};
const originales = new Map(fichasBase().map((c) => [c.dataset.id!, { nombre: q('h3', c).textContent!, grupo: c.dataset.g! }]));

let fichas = leerPanel();
let filtro = 'todos';

const lista = q('[data-lista]'), busca = q<HTMLInputElement>('[data-busca]'), nada = q('[data-nada]'), reiniciar = q('[data-reiniciar]');
const filtros = [...document.querySelectorAll<HTMLButtonElement>('[data-f]')];

const fichaDe = (id: string): Ficha => ({ ...(fichas.find((f) => f.id === id) ?? { id, ...originales.get(id)! }) });

/** Guarda la lista nueva. Un producto de ejemplo que quedó como estaba ya no cuenta como cambio. */
function guardar(v: Ficha[]) {
  const limpias = v.filter((f) => {
    const o = originales.get(f.id);
    return !o || f.quitada || f.foto || f.precio || f.agotado || f.nuevo || f.nombre !== o.nombre || f.grupo !== o.grupo;
  });
  if (!guardarPanel(limpias)) return false;
  fichas = limpias;
  return true;
}
function poner(f: Ficha) {
  if (fichas.some((x) => x.id === f.id)) return guardar(fichas.map((x) => (x.id === f.id ? f : x)));
  return guardar(esPropia(f.id) ? [f, ...fichas] : [...fichas, f]);
}

// ——— Lista ———

function pintar() {
  const cards = conPanel(fichasBase(), fichas);
  const marca: Record<string, string> = { nuevos: 'data-nuevo', agotados: 'data-agotado' };
  const de = (f: string) => (marca[f] ? cards.filter((c) => c.hasAttribute(marca[f])) : cards);
  filtros.forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.f === filtro));
    q('small', b).textContent = String(de(b.dataset.f!).length);
  });
  const texto = busca.value.trim();
  const v = de(filtro).filter((c) => plano(q('h3', c).textContent!).includes(plano(texto)));
  lista.replaceChildren(...v.map(renglon));
  nada.hidden = v.length > 0;
  q('p', nada).textContent = texto ? `No hay ningún producto con «${texto}».` : filtro === 'nuevos' ? 'Ningún producto está marcado como nuevo.' : 'Ningún producto está agotado.';
  q('[data-agregar-buscado]').hidden = !texto;
  reiniciar.hidden = !fichas.length;
}

function renglon(card: HTMLElement) {
  const id = card.dataset.id!, nombre = q('h3', card).textContent!;
  const li = document.createElement('li');
  li.dataset.id = id;
  li.innerHTML = '<button type="button" class="pn-fila" data-editar><span class="mini"></span><span class="pn-txt"><strong></strong><small></small></span></button>'
    + '<button type="button" class="pn-hay" role="switch" data-hay><i></i><span></span></button>';
  // La miniatura es la foto de la ficha, con su color de fondo y su tono.
  const ph = q('.ph', card), mini = q('.mini', li);
  mini.classList.add(...[...ph.classList].filter((c) => c !== 'ph'));
  mini.style.cssText = ph.style.cssText;
  mini.innerHTML = ph.innerHTML;
  const img = q<HTMLImageElement>('img', mini);
  img.alt = '';
  img.sizes = '64px';
  q('strong', li).textContent = nombre;
  q('small', li).textContent = [card.dataset.precio || 'Sin precio', card.dataset.g, card.hasAttribute('data-nuevo') && 'Nuevo'].filter(Boolean).join(' · ');
  q('[data-editar]', li).setAttribute('aria-label', `Editar ${nombre.toLowerCase()}`);
  hay(li, nombre, !card.hasAttribute('data-agotado'));
  return li;
}
function hay(li: HTMLElement, nombre: string, si: boolean) {
  const b = q('[data-hay]', li);
  li.classList.toggle('agotado', !si);
  b.setAttribute('aria-checked', String(si));
  b.setAttribute('aria-label', `Hay ${nombre.toLowerCase()} en la tienda`);
  q('span', b).textContent = si ? 'Hay' : 'Agotado';
}

lista.addEventListener('click', (e) => {
  const li = (e.target as Element).closest<HTMLElement>('li[data-id]');
  if (!li) return;
  const f = fichaDe(li.dataset.id!);
  if ((e.target as Element).closest('[data-editar]')) { abrir(f); return; }
  if (!(e.target as Element).closest('[data-hay]')) return;
  f.agotado = !f.agotado;
  if (!poner(f)) { avisar('Este navegador no dejó guardar el cambio.'); return; }
  // Solo cambia su renglón: así la lista no se mueve bajo el dedo.
  hay(li, f.nombre, !f.agotado);
  q('small', filtros.find((b) => b.dataset.f === 'agotados')).textContent = String(fichas.filter((x) => x.agotado && !x.quitada).length);
  reiniciar.hidden = !fichas.length;
});
filtros.forEach((b) => b.addEventListener('click', () => { filtro = b.dataset.f!; pintar(); }));
busca.addEventListener('input', pintar);

// ——— Agregar y editar ———

const dlg = q<HTMLDialogElement>('#editar'), forma = q<HTMLFormElement>('[data-forma]'), previa = q('[data-previa]'), hueco = q('[data-ficha]');
const campo = (n: string) => forma.elements.namedItem(n) as HTMLInputElement & RadioNodeList;
let actual: Ficha = { id: '', nombre: '', grupo: '' };
let esNuevo = false;

/** «1,299.50» → 1299.5. Vacío: sin precio. NaN: no se entiende. */
function precio(t: string) {
  const v = t.replace(/[$\s]/g, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.');
  return v === '' ? undefined : /^\d{1,6}(\.\d{1,2})?$/.test(v) && Number(v) > 0 ? Number(v) : NaN;
}
const escrita = (): Ficha => ({
  ...actual, nombre: campo('nombre').value.trim().replace(/\s+/g, ' '), grupo: campo('grupo').value,
  precio: precio(campo('precio').value) || undefined, agotado: campo('hay').value === 'no', nuevo: campo('nuevo').checked,
});
const mal = (cual: string, texto = '') => {
  const p = q(`#mal-${cual}`);
  p.textContent = texto;
  p.hidden = !texto;
  (forma.elements.namedItem(cual) as HTMLElement | null)?.setAttribute('aria-invalid', String(!!texto));
};

/** Vuelve a armar la ficha de la vista previa (al abrir y al cambiar la foto). */
function armarPrevia() {
  const f = escrita();
  const base = f.foto || esPropia(f.id) ? nueva(f) : fichasBase().find((c) => c.dataset.id === f.id)!;
  hueco.replaceChildren(base);
  previa.classList.toggle('vacia', esPropia(f.id) && !f.foto);
  refrescar();
}
function refrescar() {
  const f = escrita();
  const card = vestir(q('.prod', hueco), f);
  if (!f.nombre) q('h3', card).textContent = 'Nombre del producto';
}

function abrir(f: Ficha, nuevo = false) {
  actual = f;
  esNuevo = nuevo;
  q('#ed-t').textContent = nuevo ? 'Producto nuevo' : 'Editar producto';
  q('[data-enviar]').textContent = nuevo ? 'Poner en la página' : 'Guardar cambios';
  q('[data-quitar]').hidden = nuevo;
  q('span', q('[data-camara]')).textContent = nuevo ? 'Tomar foto' : 'Tomar otra';
  q('span', q('[data-elegir]')).textContent = nuevo ? 'Elegir foto' : 'Elegir otra';
  campo('nombre').value = f.nombre;
  campo('precio').value = f.precio ? String(f.precio) : '';
  campo('grupo').value = f.grupo;
  campo('hay').value = f.agotado ? 'no' : 'si';
  campo('nuevo').checked = !!f.nuevo;
  ['foto', 'nombre', 'precio', 'guardar'].forEach((x) => mal(x));
  armarPrevia();
  ocultarAviso();
  dlg.showModal();
  dlg.scrollTop = 0;
}
const agregar = (nombre = '') => abrir({ id: `mio-${Date.now().toString(36)}`, nombre, grupo: 'Maquillaje', nuevo: true }, true);
q('[data-agregar]').addEventListener('click', () => agregar());
q('[data-agregar-buscado]').addEventListener('click', () => { const t = busca.value.trim(); agregar(t.charAt(0).toUpperCase() + t.slice(1)); });
q('[data-cerrar]').addEventListener('click', () => dlg.close());
forma.addEventListener('input', (e) => { const n = (e.target as HTMLInputElement).name; if (n === 'nombre' || n === 'precio') mal(n); refrescar(); });

/** Recorta la foto a la forma de la ficha (4:5, del centro) y la deja ligera. */
async function preparar(archivo: File) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = url; });
    const w = Math.min(img.naturalWidth, img.naturalHeight * 0.8), h = w / 0.8;
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.min(ANCHO, Math.round(w));
    lienzo.height = Math.round(lienzo.width / 0.8);
    const c = lienzo.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, lienzo.width, lienzo.height);
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, (img.naturalWidth - w) / 2, (img.naturalHeight - h) / 2, w, h, 0, 0, lienzo.width, lienzo.height);
    let foto = '';
    for (const calidad of [0.82, 0.7, 0.55]) { foto = lienzo.toDataURL('image/jpeg', calidad); if (foto.length <= PESO) break; }
    return foto;
  } finally { URL.revokeObjectURL(url); }
}
document.querySelectorAll<HTMLInputElement>('[data-archivo]').forEach((entrada) => entrada.addEventListener('change', async () => {
  const archivo = entrada.files?.[0];
  entrada.value = ''; // para poder elegir la misma foto otra vez
  if (!archivo) return;
  const de = actual;
  previa.classList.add('cargando');
  try {
    const foto = await preparar(archivo);
    if (de !== actual) return; // cerró o cambió de producto mientras se preparaba
    actual = { ...actual, foto };
    mal('foto');
    armarPrevia();
    q('span', q('[data-camara]')).textContent = 'Tomar otra';
    q('span', q('[data-elegir]')).textContent = 'Elegir otra';
  } catch { mal('foto', 'Esa foto no se pudo abrir. Con otra, en JPG o PNG, funciona.'); } finally { previa.classList.remove('cargando'); }
}));
// Tocar el cuadro de la foto también la pide.
previa.addEventListener('click', () => q<HTMLInputElement>('[data-elegir] input').click());

forma.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = escrita();
  mal('guardar'); // el aviso del intento anterior no debe impedir este
  mal('foto', esPropia(f.id) && !f.foto ? 'Falta la foto.' : '');
  mal('nombre', f.nombre ? '' : 'Falta el nombre.');
  mal('precio', Number.isNaN(precio(campo('precio').value)) ? 'Solo el número, por ejemplo 129.' : '');
  const falta = forma.querySelector<HTMLElement>('.pn-mal:not([hidden])');
  if (falta) {
    falta.scrollIntoView({ block: 'center' });
    (falta.id === 'mal-foto' ? q('[data-elegir] input') : forma.querySelector<HTMLElement>('[aria-invalid=true]'))?.focus({ preventScroll: true });
    return;
  }
  if (!poner(f)) { mal('guardar', 'Ya no cabe otra foto en este dispositivo. Hay que quitar un producto de la demostración e intentarlo de nuevo.'); return; }
  dlg.close();
  if (esNuevo) { filtro = 'todos'; busca.value = ''; }
  pintar();
  const li = q(`li[data-id="${f.id}"]`);
  if (li) {
    li.classList.add('recien');
    li.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    q('[data-editar]', li).focus({ preventScroll: true });
  }
  avisar(esNuevo ? 'Listo, ya está en la página.' : 'Cambios guardados.', 'ver');
});

// ——— Quitar, reiniciar y avisos ———

const listo = q('[data-listo]');
let antes: Ficha[] | null = null, reloj = 0;
const ocultarAviso = () => { listo.hidden = true; clearTimeout(reloj); };
function avisar(texto: string, accion?: 'ver' | 'deshacer') {
  q('span', listo).textContent = texto;
  q('a', listo).hidden = accion !== 'ver';
  q('[data-deshacer]').hidden = accion !== 'deshacer';
  listo.hidden = false;
  // Se quita solo, pero no mientras alguien lo está usando.
  const luego = () => { reloj = window.setTimeout(() => { if (listo.matches(':hover,:focus-within')) luego(); else listo.hidden = true; }, 9000); };
  clearTimeout(reloj);
  luego();
}
function cambiarTodo(v: Ficha[], texto: string) {
  const previas = fichas;
  if (!guardar(v)) return;
  antes = previas;
  pintar();
  avisar(texto, 'deshacer');
}
q('[data-quitar]').addEventListener('click', () => {
  const { id } = actual, f = fichaDe(id);
  dlg.close();
  cambiarTodo(esPropia(id) ? fichas.filter((x) => x.id !== id) : [...fichas.filter((x) => x.id !== id), { id, nombre: f.nombre, grupo: f.grupo, quitada: true }], `«${f.nombre}» ya no está en la página.`);
  q('[data-deshacer]').focus({ preventScroll: true });
});
reiniciar.addEventListener('click', () => {
  cambiarTodo([], 'La demostración quedó como al principio.');
  q('[data-deshacer]').focus({ preventScroll: true });
});
q('[data-deshacer]').addEventListener('click', () => { if (antes && guardar(antes)) { antes = null; pintar(); avisar('Se deshizo el cambio.'); q('[data-agregar]').focus({ preventScroll: true }); } });
addEventListener('storage', (e) => { if (e.key === CLAVE_PANEL && !dlg.open) { fichas = leerPanel(); pintar(); } });
addEventListener('pageshow', (e) => { if (e.persisted) { fichas = leerPanel(); pintar(); } });

pintar();
