// «Abierto ahora»: compara la hora de Guadalajara con el horario de la tienda.
import { tienda } from '../data/tienda';

const DIAS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
/** ¿El día (0 = domingo) entra en «Mo-Sa», «Su» o «Mo-Su»? */
function aplica(schema: string, d: number) {
  const [a, b = a] = schema.split('-').map((x) => DIAS.indexOf(x));
  const dd = d === 0 && a !== 0 ? 7 : d; // domingo al final si el rango empieza en lunes
  const bb = b === 0 && a !== 0 ? 7 : b;
  return dd >= a && dd <= bb;
}
const minutos = (h: string) => { const [x, y] = h.split(':').map(Number); return x * 60 + y; };
/** Horario del día (0 = domingo). */
export const turnoDe = (d: number) => tienda.horario.find((h) => aplica(h.schema, d));

/** Día de la semana y minuto del día en Guadalajara. */
export function diaTienda(ahora = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ahora).map((x) => [x.type, x.value]));
  const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { d, m: Number(p.hour) * 60 + Number(p.minute) };
}

export function estadoTienda(ahora = new Date()) {
  const { d, m } = diaTienda(ahora);
  const hoy = turnoDe(d);
  if (hoy && m >= minutos(hoy.abre) && m < minutos(hoy.cierra)) return { abierto: true, hora: hoy.cierra, cuando: 'hoy', texto: `Abierto ahora · cierra a las ${hoy.cierra}` };
  if (hoy && m < minutos(hoy.abre)) return { abierto: false, hora: hoy.abre, cuando: 'hoy', texto: `Cerrado · abre hoy a las ${hoy.abre}` };
  const manana = turnoDe((d + 1) % 7);
  return { abierto: false, hora: manana?.abre ?? '', cuando: 'mañana', texto: manana ? `Cerrado · abre mañana a las ${manana.abre}` : 'Cerrado' };
}

export function initEstado() {
  const els = document.querySelectorAll<HTMLElement>('[data-estado]');
  if (!els.length) return;
  const pinta = () => {
    const e = estadoTienda();
    els.forEach((el) => { el.textContent = e.texto; el.classList.toggle('abierto', e.abierto); });
  };
  pinta();
  setInterval(pinta, 60_000);
}
