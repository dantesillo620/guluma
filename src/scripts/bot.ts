// La ventana del chat de Gulu, la asesora virtual. Lo que entiende y contesta está en src/scripts/gulu-cerebro.ts.
import gsap from 'gsap';
import { tienda } from '../data/tienda';
import { pensar, memoriaNueva, INICIO, type Opcion, type Respuesta } from './gulu-cerebro';
import { $, motionOK, irA } from './util';

let panel: HTMLElement, msgs: HTMLElement, teaser: HTMLElement, botBtn: HTMLElement, chatIn: HTMLInputElement;
let started = false;
const memoria = memoriaNueva();

function add(text: string, who: 'b' | 'u') {
  const d = document.createElement('div');
  d.className = 'm ' + who;
  d.textContent = text;
  msgs.appendChild(d);
  msgs.scrollTop = msgs.scrollHeight;
  return d;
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

function chips(list: Opcion[]) {
  if (!list.length) return;
  const d = document.createElement('div');
  d.className = 'chips';
  list.forEach((c) => {
    if (typeof c === 'string') {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c;
      b.onclick = () => say(c);
      d.appendChild(b);
      return;
    }
    const a = document.createElement('a');
    a.href = c.href;
    a.textContent = c.texto;
    if (c.href.startsWith('http')) { a.target = '_blank'; a.rel = 'noopener'; }
    d.appendChild(a);
  });
  msgs.appendChild(d);
}

export function openBot() {
  const was = panel.hidden;
  panel.hidden = false;
  if (was && motionOK()) gsap.fromTo(panel, { opacity: 0, y: 10, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: 'power3.out', transformOrigin: '100% 100%', clearProps: 'transform,opacity' });
  teaser.hidden = true;
  botBtn.setAttribute('aria-expanded', 'true');
  if (!started) {
    started = true;
    add(`¡Hola! Soy Gulu, la asesora virtual de ${tienda.nombre}. Pregúntame por productos, tonos, horario o cómo llegar.`, 'b');
    gulu('saluda', '.panel .gulu');
    chips(INICIO);
  }
  chatIn.focus();
}

function closeBot() {
  botBtn.setAttribute('aria-expanded', 'false');
  botBtn.focus();
  if (motionOK()) gsap.to(panel, { opacity: 0, y: 6, scale: 0.98, duration: 0.15, ease: 'power2.in', transformOrigin: '100% 100%', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'transform,opacity' }); } });
  else panel.hidden = true;
}

/** Lleva al formulario con lo que buscaba ya escrito, y cierra el chat para no taparlo. */
function alFormulario({ producto, detalle }: NonNullable<Respuesta['formulario']>) {
  const pon = (id: string, v: string) => { const f = $<HTMLInputElement>(id); if (f && v && !f.value) f.value = v; };
  pon('f-prod', producto);
  pon('f-msg', detalle);
  closeBot();
  // Con el chat abierto el celular no deja mover la página: espera a que termine de cerrarse.
  setTimeout(() => irA('#pregunta'), motionOK() ? 220 : 0);
  setTimeout(() => ['f-nombre', 'f-tel', 'f-prod'].map((id) => $<HTMLInputElement>(id)).find((f) => f && !f.value)?.focus({ preventScroll: true }), 900);
}

function reply(q: string) {
  const r = pensar(q, memoria);
  msgs.querySelectorAll('.chips').forEach((c) => c.remove());
  const desde = r.textos.map((t) => add(t, 'b'))[0];
  chips(r.opciones);
  // Si la respuesta es larga, se ve desde su principio.
  msgs.scrollTop = Math.min(msgs.scrollHeight, desde.offsetTop - msgs.offsetTop - 60);
  if (r.formulario) setTimeout(() => alFormulario(r.formulario!), 900);
}

let turno = 0;
export function say(q: string) {
  msgs.querySelectorAll('.chips').forEach((c) => c.remove());
  msgs.querySelectorAll('.escribe').forEach((c) => c.remove());
  add(q, 'u');
  const t = escribiendo();
  const este = ++turno;
  // Si llega otra pregunta mientras escribe, las contesta en orden.
  setTimeout(() => { if (este === turno) t.remove(); reply(q); if (este !== turno) msgs.appendChild(msgs.querySelector('.escribe')!); gulu('habla'); }, motionOK() ? 650 : 0);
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
