// «Arma tu look»: por ocasión, qué productos del catálogo salen en la escena y dónde van. Al cambiar el tono de labial,
// el esmalte, los aretes, la dona y la bolsa cambian a un tono que combina. Productos y tonos son de ejemplo, como en el catálogo.
import { kits } from './asesoria';
import { idDe, productos, type Fondo } from './catalogo';

export type Pieza = 'labial' | 'esmalte' | 'aretes' | 'dona' | 'bolsa' | 'glitter' | 'cosmetiquera';

/** Producto del catálogo de cada pieza. `tono`: foto en grises de src/assets/tonos; `recorte`: foto con su color. */
const fuentes: Record<Pieza, { producto: string; tono?: string; recorte?: string }> = {
  cosmetiquera: { producto: 'Cosmetiqueras', recorte: 'cosmetiquera' },
  bolsa: { producto: 'Bolsa de mano', tono: 'bolsa' },
  dona: { producto: 'Donas para el cabello', tono: 'dona' },
  aretes: { producto: 'Aretes colgantes', tono: 'aretes' },
  glitter: { producto: 'Esmaltes con glitter', recorte: 'esmaltes-glitter' },
  esmalte: { producto: 'Esmalte brillante', tono: 'esmalte' },
  labial: { producto: 'Labial en barra', tono: 'labial-suelto' },
};
/** En el orden en que se dibujan: el labial va al frente. */
export const piezas = (Object.keys(fuentes) as Pieza[]).map((id) => {
  const f = fuentes[id];
  const p = productos.find((x) => x.nombre === f.producto);
  if (!p) throw new Error(`«${f.producto}» no está en el catálogo (src/data/catalogo.ts)`);
  return { id, ...f, clave: idDe(p.nombre), tonos: p.tinte?.tonos ?? [] };
});

/** Lugar en la escena: centro (x, y) en % del ancho y del alto, ancho en % del alto y giro en grados. */
type Lugar = [x: number, y: number, ancho: number, giro: number];
interface Escena { id: (typeof kits)[number]['id']; titulo: string; tono: string; piezas: Partial<Record<Pieza, Lugar>> }

const escenas: Escena[] = [
  { id: 'diario', titulo: 'Look de diario', tono: 'coral', piezas: { labial: [30, 66, 36, 0], aretes: [51, 27, 14, 0], dona: [77, 27, 34, 8], esmalte: [74, 74, 38, 5] } },
  { id: 'oficina', titulo: 'Look de oficina', tono: 'palo', piezas: { labial: [27, 66, 36, 0], aretes: [48, 27, 13, 0], bolsa: [76, 31, 42, 4], esmalte: [71, 78, 34, 5] } },
  { id: 'fiesta', titulo: 'Look de fiesta', tono: 'cereza', piezas: { aretes: [17, 36, 18, 0], labial: [45, 64, 38, 0], esmalte: [78, 28, 36, 8], glitter: [80, 76, 37, -4] } },
  { id: 'regalo', titulo: 'Para regalar', tono: 'vino', piezas: { cosmetiquera: [18, 27, 44, 0], labial: [37, 66, 36, 0], aretes: [58, 28, 14, 0], dona: [82, 27, 30, 8], esmalte: [76, 76, 36, 5] } },
];
const enLista = new Intl.ListFormat('es', { type: 'conjunction' });
export const looks = escenas.map((e) => {
  const kit = kits.find((k) => k.id === e.id)!;
  return { ...e, nombre: kit.nombre, pista: kit.pista, completa: enLista.format(kit.cosas.filter((c) => !/labial|esmalte|aretes|cosmetiquera/i.test(c)).map((c) => c[0].toLowerCase() + c.slice(1))) };
});

/** Con cada labial (src/data/lacas.ts), los tonos del catálogo que le combinan y el color de la escena. */
export const combinaciones: Record<string, { fondo: Fondo } & Partial<Record<Pieza, string>>> = {
  cereza: { fondo: 'turquesa', esmalte: 'rojo', dona: 'vino', aretes: 'granate', bolsa: 'negro' },
  naranja: { fondo: 'noche', esmalte: 'coral', dona: 'mostaza', aretes: 'turquesa', bolsa: 'camel' },
  coral: { fondo: 'amarillo', esmalte: 'coral', dona: 'rosa', aretes: 'turquesa', bolsa: 'camel' },
  palo: { fondo: 'cielo', esmalte: 'rosa', dona: 'rosa', aretes: 'rosa', bolsa: 'rosa' },
  vino: { fondo: 'coral', esmalte: 'lila', dona: 'vino', aretes: 'morado', bolsa: 'vino' },
};
