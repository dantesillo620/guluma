// Gulu, la asesora virtual, con respuestas predefinidas. Guluma es una tienda: vende cosméticos y accesorios,
// no ofrece servicios de maquillaje.
import gsap from 'gsap';
import { tienda, horarioFrase, pagoFrase } from '../data/tienda';
import { kits } from '../data/asesoria';
import { marcas, categoriaDe, marcaDe } from '../data/marcas';
import { $, motionOK, irA } from './util';

const MAIN = ['Encontrar mi base', '¿Qué marcas tienen?', 'Ver accesorios', 'Buscar un producto', 'Horario y ubicación'];

const FIN: Record<string, string> = {
  grasa: 'Para tu piel te va mejor un acabado mate, con primer matificante y polvo traslúcido en la zona T.',
  seca: 'Para tu piel te va mejor una base hidratante de acabado luminoso; prepárala antes con sérum o crema.',
  mixta: 'Para tu piel te va mejor un acabado satinado, matificando solo la zona T.',
  normal: 'Tu piel acepta cualquier acabado; el satinado es el más versátil para diario.',
};
const TONE: Record<string, string> = {
  calido: 'Busca tonos con subtono dorado o amarillo.',
  frio: 'Busca tonos con subtono rosado.',
  neutro: 'Busca tonos de subtono neutro, ni muy rosados ni muy amarillos.',
};

let panel: HTMLElement, msgs: HTMLElement, teaser: HTMLElement, botBtn: HTMLElement, chatIn: HTMLInputElement;
let step: 'skin' | 'tone' | null = null;
let skin = 'normal';
let started = false;
/** Último producto del catálogo por el que preguntaron: se copia al formulario. */
let producto = '';

function add(text: string, who: 'b' | 'u') {
  const d = document.createElement('div');
  d.className = 'm ' + who;
  d.textContent = text;
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
}

/** Gulu reacciona: «habla» al responder, «saluda» al abrir el chat. */
export function gulu(accion: 'habla' | 'saluda' | 'brinca', donde = '.panel .gulu, .bot-btn .gulu') {
  document.querySelectorAll<SVGElement>(donde).forEach((g) => {
    g.classList.remove(accion);
    void g.getBoundingClientRect();
    g.classList.add(accion);
    setTimeout(() => g.classList.remove(accion), 1700);
  });
}

function escribiendo() {
  const d = document.createElement('div');
  d.className = 'm b escribe';
  d.setAttribute('aria-label', 'Gulu está escribiendo');
  d.innerHTML = '<i></i><i></i><i></i>';
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
  return d;
}

function chips(list: string[]) {
  const d = document.createElement('div');
  d.className = 'chips';
  list.forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c;
    b.onclick = () => { d.remove(); say(c); };
    d.appendChild(b);
  });
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
}

export function openBot() {
  const was = panel.hidden;
  panel.hidden = false;
  if (was && motionOK()) gsap.fromTo(panel, { opacity: 0, y: 10, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: 'power3.out', transformOrigin: '100% 100%', clearProps: 'transform,opacity' });
  teaser.hidden = true;
  botBtn.setAttribute('aria-expanded', 'true');
  if (!started) {
    started = true;
    add(`¡Hola! Soy Gulu, la asesora virtual de ${tienda.nombre}. Te ayudo a encontrar tu base ideal, te cuento qué marcas y accesorios tenemos y te doy el horario y la ubicación.`, 'b');
    gulu('saluda', '.panel .gulu');
    chips(MAIN);
  }
  chatIn.focus();
}

function closeBot() {
  botBtn.setAttribute('aria-expanded', 'false');
  botBtn.focus();
  if (motionOK()) gsap.to(panel, { opacity: 0, y: 6, scale: 0.98, duration: 0.15, ease: 'power2.in', transformOrigin: '100% 100%', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'transform,opacity' }); } });
  else panel.hidden = true;
}

function reply(q: string) {
  const s = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (step === 'skin') {
    skin = /gras|brillo/.test(s) ? 'grasa' : /seca|tirante/.test(s) ? 'seca' : /mixta|zona t/.test(s) ? 'mixta' : 'normal';
    step = 'tone';
    add('Perfecto. Ahora mira las venas de tu muñeca con luz natural: ¿de qué color se ven?', 'b');
    chips(['Verdes', 'Azules o moradas', 'De los dos colores']);
    return;
  }
  if (step === 'tone') {
    const t = /verde/.test(s) ? 'calido' : /azul|morad/.test(s) ? 'frio' : 'neutro';
    step = null;
    add(`${FIN[skin]} ${TONE[t]}`, 'b');
    add('Te recomendamos probarla en tienda con luz natural: tenemos bases de varias marcas y te ayudamos a elegir el tono exacto.', 'b');
    chips(['Horario y ubicación', '¿Qué marcas tienen?']);
    return;
  }
  // Botones «Preguntar» del catálogo: «¿Tienen <producto> en tienda?»
  const p = q.match(/^¿?tienen (.+?) en tienda\??$/i);
  if (p) {
    producto = p[1];
    // Con un tono elegido en la ficha: «esmalte brillante en tono lila».
    if (/ en tonos? /.test(producto)) {
      add(`Los tonos cambian según la marca y lo que haya llegado. Pregúntanos por ${producto} en el formulario y te confirmamos si lo tenemos hoy.`, 'b');
      chips(['Buscar un producto', 'Horario y ubicación']);
      return;
    }
    add(`Sí manejamos ${producto}, de distintas marcas, y el surtido cambia seguido. Dinos qué marca, color o tono buscas y te confirmamos si lo tenemos.`, 'b');
    chips(['Buscar un producto', 'Horario y ubicación']);
    return;
  }
  // Marcas: «¿Tienen productos de X?» y «¿Qué marcas de rubores tienen?» (lista de src/data/marcas.ts).
  const mm = marcaDe(q);
  if (mm) {
    add(`Sí, manejamos ${mm.marca.nombre} en ${mm.categoria.categoria.toLowerCase()}. Los tonos y modelos cambian seguido; dinos cuál buscas y te confirmamos si lo tenemos.`, 'b');
    chips(['Buscar un producto', 'Horario y ubicación']);
    return;
  }
  if (/marca/.test(s)) {
    const c = categoriaDe(q);
    if (c) {
      add(`En ${c.categoria.toLowerCase()} manejamos ${c.marcas.map((m) => m.nombre).join(', ')}, entre otras. Si buscas una marca que no esté en la lista, pregúntanos.`, 'b');
      chips(['Buscar un producto', 'Horario y ubicación']);
    } else {
      add(`${tienda.nombre} es una tienda multimarca. ¿De qué categoría te interesa saber las marcas?`, 'b');
      chips(marcas.slice(0, 6).map((x) => `Marcas de ${x.categoria.toLowerCase()}`));
    }
    return;
  }
  // «Quiero armar un kit fiesta» (desde la asesoría rápida).
  if (/\bkit\b/.test(s)) {
    const k = kits.find((x) => s.includes(x.nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
    if (k) add(`Para un kit ${k.nombre.toLowerCase()} te sugerimos: ${k.cosas.join(', ').toLowerCase()}. Tenemos opciones de varias marcas; en tienda te ayudamos a elegir según tu tono y tu presupuesto.`, 'b');
    else add(`Podemos armar un kit para diario, oficina, fiesta o para regalar: ${kits.map((x) => x.nombre.toLowerCase()).join(', ')}. ¿Para qué ocasión lo quieres?`, 'b');
    chips(k ? ['Horario y ubicación', 'Buscar un producto'] : kits.map((x) => `Kit ${x.nombre.toLowerCase()}`));
    return;
  }
  if (/rubor/.test(s)) {
    add('Tenemos rubores compactos, en paleta y en crema de varias marcas, en tonos rosados, durazno y terracota. En la sección de asesoría puedes ver dónde aplicarlo según la forma de tu rostro.', 'b');
    chips(['Encontrar mi base', 'Horario y ubicación']);
    return;
  }
  if (/esmalte|unas|manicure/.test(s)) {
    const c = s.match(/esmaltes? (\w+)/)?.[1];
    add(`${c && c !== 'tienen' ? `Sí, solemos tener esmaltes ${c} en varios tonos y marcas, ` : 'Tenemos cientos de tonos de esmalte, '}con brillo, mate y glitter. El surtido cambia seguido; dinos el tono que buscas y te confirmamos.`, 'b');
    chips(['Buscar un producto', 'Horario y ubicación']);
    return;
  }
  if (/base|tono|subtono/.test(s)) {
    step = 'skin';
    add('¡Vamos! ¿Cómo sientes tu piel a media tarde?', 'b');
    chips(['Grasa o con brillo', 'Seca o tirante', 'Mixta (zona T)', 'Normal']);
    return;
  }
  if (/cita|agend|maquillista|maquillaje profesional|maquillar|novia|boda|xv|quince|evento|clase|curso|servicio/.test(s)) {
    add(`${tienda.nombre} es una tienda: vendemos cosméticos y accesorios, pero no damos servicio de maquillaje ni clases. Con gusto te ayudamos a elegir los productos para tu look.`, 'b');
    chips(['Encontrar mi base', 'Horario y ubicación']);
    return;
  }
  if (/buscar un producto|formulario|pedido|apart/.test(s)) {
    add('Escribe qué producto o marca buscas en el formulario y te confirmamos si lo tenemos.', 'b');
    irA('#pregunta');
    setTimeout(() => {
      const f = $<HTMLInputElement>('f-prod');
      if (f && producto && !f.value) f.value = producto.charAt(0).toUpperCase() + producto.slice(1);
      f?.focus({ preventScroll: true });
    }, 500);
    return;
  }
  if (/horario|hora|abren|ubicacion|direccion|donde|llegar/.test(s)) {
    add(`Estamos en ${tienda.plaza} (${tienda.direccionCorta}). Abrimos ${horarioFrase}; en días festivos el horario puede cambiar. Usa el botón Cómo llegar de la página para abrir el mapa, o llámanos al ${tienda.telefono}.`, 'b');
    chips(['Ver accesorios', 'Encontrar mi base']);
    return;
  }
  if (/pestana|brocha|esponja|delineador|rizador/.test(s)) {
    add('Sí, además del maquillaje tenemos pestañas postizas, brochas, esponjas y delineadores de varias marcas. Dinos qué buscas y te confirmamos si lo tenemos.', 'b');
    chips(['Buscar un producto', 'Horario y ubicación']);
    return;
  }
  if (/accesori|lente|arete|collar|pulsera|bisuter|cabello|diadema|cartera|cosmetiquera|pasador|mono|anillo|dona|liga|pinza/.test(s)) {
    add('Además de maquillaje de todas las marcas, tenemos lentes de sol, aretes, collares, pulseras, accesorios para el cabello como donas, ligas, diademas, pasadores y moños, y carteras y cosmetiqueras. Los modelos cambian seguido, así que te recomendamos visitarnos para ver lo nuevo.', 'b');
    chips(['Horario y ubicación', 'Encontrar mi base']);
    return;
  }
  if (/telefono|llamar|llamo|numero|contacto|whats|correo|mail/.test(s)) {
    add(`Puedes llamarnos al ${tienda.telefono} o escribirnos a ${tienda.email}. Abrimos ${horarioFrase}.`, 'b');
    chips(['Buscar un producto', 'Horario y ubicación']);
    return;
  }
  if (/pago|tarjeta|efectivo|debito|credito|amex|american/.test(s)) {
    add(`Aceptamos ${pagoFrase}.`, 'b');
    chips(['Horario y ubicación', 'Ver accesorios']);
    return;
  }
  if (/opinion|resena|calificacion|recomiend/.test(s)) {
    add(`Tenemos ${tienda.google.calificacion} de calificación en Google con ${tienda.google.resenas} reseñas. Nuestras clientas destacan la atención, que la tienda está muy surtida y los precios accesibles.`, 'b');
    chips(['Horario y ubicación', 'Ver accesorios']);
    return;
  }
  if (/grasa|brillo|acne|poros/.test(s)) {
    add('Para piel grasa: limpiador en gel, hidratante ligera libre de aceites, primer matificante, base mate y polvo traslúcido en la zona T. ¿Quieres encontrar tu tono de base?', 'b');
    chips(['Encontrar mi base', 'Horario y ubicación']);
    return;
  }
  if (/precio|cuesta|costo|cuanto/.test(s)) {
    add('El precio depende del producto y de la marca. Dinos qué buscas y te lo confirmamos.', 'b');
    chips(['Buscar un producto', 'Horario y ubicación']);
    return;
  }
  if (/marca/.test(s)) {
    add(`${tienda.nombre} es una tienda multimarca: tenemos maquillaje de muchas marcas, desde bases y rubores hasta labiales y esmaltes. Si buscas una marca o un producto en específico, pregúntanos y te confirmamos si lo tenemos.`, 'b');
    chips(['Buscar un producto', 'Encontrar mi base']);
    return;
  }
  if (/disponib|tienen|hay /.test(s)) {
    add(`Te confirmamos disponibilidad: llámanos al ${tienda.telefono} o déjanos tu pregunta en el formulario de la página.`, 'b');
    chips(MAIN);
    return;
  }
  if (/hola|buen/.test(s)) {
    add('¡Hola! ¿En qué te ayudo hoy?', 'b');
    chips(MAIN);
    return;
  }
  add('No tengo una respuesta para eso; nuestro equipo te ayuda en tienda. Puedo ayudarte con tu base, marcas, accesorios u horario. Por ejemplo: «¿Tienen lentes de sol?»', 'b');
  chips(MAIN);
}

export function say(q: string) {
  add(q, 'u');
  const t = escribiendo();
  setTimeout(() => { t.remove(); reply(q); gulu('habla'); }, motionOK() ? 750 : 0);
}

export function initBot() {
  const p = $('panel'), m = $('msgs'), t = $('teaser'), b = $('botBtn'), i = $<HTMLInputElement>('chatIn');
  if (!p || !m || !t || !b || !i) return;
  panel = p; msgs = m; teaser = t; botBtn = b; chatIn = i;

  botBtn.onclick = () => (panel.hidden ? openBot() : closeBot());
  teaser.onclick = openBot;
  $('botClose')!.onclick = closeBot;
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBot(); });
  $('chatForm')!.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = chatIn.value.trim();
    if (!v) return;
    chatIn.value = '';
    msgs.querySelectorAll('.chips').forEach((c) => c.remove());
    say(v);
  });
  // Cualquier botón con data-say abre el chat con esa pregunta (vitrina, tonos, productos, cierre).
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-say]');
    if (!el?.dataset.say) return;
    openBot();
    say(el.dataset.say);
  });
}
