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

/** Días en que el horario suele cambiar y todavía no tenemos confirmado. */
const FESTIVOS: Record<string, string> = { '12-24': 'Nochebuena', '12-25': 'Navidad', '12-31': 'fin de año', '1-1': 'Año Nuevo' };
export const festivo = (f: Date): string | undefined => { const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', month: 'numeric', day: 'numeric' }).format(f).split('/'); return FESTIVOS[`${p[0]}-${p[1]}`]; };

export function estadoTienda(ahora = new Date()) {
  const { d, m } = diaTienda(ahora);
  const hoy = turnoDe(d);
  if (hoy && m >= minutos(hoy.abre) && m < minutos(hoy.cierra)) return { abierto: true, hora: hoy.cierra, cuando: 'hoy', texto: `Abierto ahora · cierra a las ${hoy.cierra}` };
  if (hoy && m < minutos(hoy.abre)) return { abierto: false, hora: hoy.abre, cuando: 'hoy', texto: `Cerrado · abre hoy a las ${hoy.abre}` };
  const manana = turnoDe((d + 1) % 7);
  return { abierto: false, hora: manana?.abre ?? '', cuando: 'mañana', texto: manana ? `Cerrado · abre mañana a las ${manana.abre}` : 'Cerrado' };
}

/** Lo que dice el letrero de la vitrina. En días festivos pide confirmar, porque el horario puede cambiar. */
export function letrero(ahora = new Date()) {
  const e = estadoTienda(ahora);
  const hoy = festivo(ahora), manana = festivo(new Date(ahora.getTime() + 864e5));
  const titulo = e.abierto ? 'Abierto' : 'Cerrado';
  if (hoy && e.cuando === 'hoy') return { abierto: e.abierto, titulo: `Hoy es ${hoy}`, detalle: 'Llama antes de venir' };
  if (manana && e.cuando === 'mañana') return { abierto: e.abierto, titulo, detalle: `Mañana es ${manana}: llama antes de venir` };
  return { abierto: e.abierto, titulo, detalle: e.abierto ? `Cierra a las ${e.hora}` : `Abre ${e.cuando} a las ${e.hora}` };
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
