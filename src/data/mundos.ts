// Portada: siete «mundos», uno por lo que vende la tienda. Cada uno llena la pantalla con su color, una palabra gigante, un
// producto que cambia de tono y piezas que flotan alrededor (src/components/boutique/Mundos.astro, src/scripts/mundos.ts).
// Los tonos salen del catálogo (src/data/catalogo.ts): son de ejemplo, igual que las fotos.
import { idDe, productos } from './catalogo';

/** Lugar en un lienzo de 1440 × 900: centro (x, y), ancho y giro en grados. */
type Lugar = [x: number, y: number, ancho: number, giro: number];
/** `de` es la carpeta de src/assets. `lejos`: grande y desenfocada, en las orillas. */
export interface Pieza { de: 'recortes' | 'piezas' | 'portada'; img: string; en: Lugar; lejos?: boolean }

export interface Mundo {
  id: string;
  /** La palabra gigante y el nombre en el índice. */
  palabra: string;
  /** Ancho de la palabra en Marcellus, en em: con él se calcula su tamaño para que siempre quepa. */
  em: number;
  /** Qué más hay de esto en la tienda. */
  pie: string;
  fondo: string;
  /** Color de la palabra gigante. */
  letra: string;
  /** Con fondo oscuro, los textos de la portada y del encabezado se ven blancos. */
  oscuro?: boolean;
  /** Producto del catálogo que cambia de tono, y su foto en src/assets/tonos. */
  producto: string;
  foto: string;
  en: Lugar;
  /** `abajo`: el producto entra cortado por la orilla de abajo. `arriba`: cuelga, y `y` es su orilla de arriba. */
  borde?: 'arriba' | 'abajo';
  piezas: Pieza[];
}

export const mundos: Mundo[] = [
  {
    id: 'labiales', palabra: 'Labiales', em: 3.6, pie: 'De muchas marcas', fondo: '#4fd0cf', letra: '#ffffff',
    producto: 'Labial en barra', foto: 'labial-suelto', en: [726, 0, 372, 0], borde: 'abajo',
    piezas: [
      { de: 'portada', img: 'tono-vino', en: [486, 208, 176, -18] },
      { de: 'portada', img: 'tono-coral', en: [968, 196, 190, 24] },
      { de: 'portada', img: 'tono-naranja', en: [1010, 508, 200, 12] },
      { de: 'portada', img: 'tono-palo', en: [286, 404, 150, -14] },
      { de: 'portada', img: 'tono-cereza', en: [1398, 236, 330, 38], lejos: true },
      { de: 'portada', img: 'tono-coral', en: [24, 300, 290, -32], lejos: true },
    ],
  },
  {
    id: 'unas', palabra: 'Uñas', em: 2.2, pie: 'Cientos de tonos de esmalte', fondo: '#f9c4d1', letra: '#ffffff',
    producto: 'Esmalte brillante', foto: 'esmalte', en: [738, 470, 520, 0],
    piezas: [
      { de: 'piezas', img: 'esmalte-azul', en: [420, 268, 118, -8] },
      { de: 'piezas', img: 'esmalte-naranja', en: [1080, 262, 112, 14] },
      { de: 'piezas', img: 'esmalte-glitter', en: [1072, 500, 72, 10] },
      { de: 'piezas', img: 'esmalte-rojo', en: [22, 300, 206, -22], lejos: true },
      { de: 'piezas', img: 'esmalte-azul', en: [1408, 232, 196, 26], lejos: true },
    ],
  },
  {
    id: 'bases', palabra: 'Bases', em: 2.5, pie: 'Con polvos, rubores y brochas', fondo: '#07423d', letra: '#4fd0cf', oscuro: true,
    producto: 'Base en barra', foto: 'base', en: [734, 0, 276, 0], borde: 'abajo',
    piezas: [
      { de: 'recortes', img: 'polvo-suelto', en: [442, 216, 232, -8] },
      { de: 'recortes', img: 'polvo-suelto', en: [1010, 512, 186, 12] },
      { de: 'recortes', img: 'brocha', en: [1428, 214, 460, -14], lejos: true },
      { de: 'piezas', img: 'brocha', en: [42, 300, 196, 24], lejos: true },
    ],
  },
  {
    id: 'aretes', palabra: 'Aretes', em: 2.9, pie: 'Collares, pulseras y anillos', fondo: '#4a1638', letra: '#f9c4d1', oscuro: true,
    producto: 'Aretes colgantes', foto: 'aretes', en: [738, 146, 236, 0], borde: 'arriba',
    piezas: [
      { de: 'piezas', img: 'arete-negro', en: [452, 236, 132, -10] },
      { de: 'piezas', img: 'arete-negro', en: [1026, 500, 118, 14] },
      { de: 'recortes', img: 'aretes-azules', en: [24, 290, 150, 14], lejos: true },
      { de: 'piezas', img: 'arete-negro', en: [1404, 236, 250, 22], lejos: true },
    ],
  },
  {
    id: 'cabello', palabra: 'Cabello', em: 3.3, pie: 'Donas, diademas y moños', fondo: '#ffcf5c', letra: '#ffffff',
    producto: 'Donas para el cabello', foto: 'dona', en: [734, 450, 500, 0],
    piezas: [
      { de: 'piezas', img: 'pinza', en: [410, 226, 170, -12] },
      { de: 'piezas', img: 'broche-carey', en: [1084, 214, 210, 16] },
      { de: 'piezas', img: 'broche-verde', en: [1076, 520, 140, 18] },
      { de: 'recortes', img: 'dona', en: [14, 296, 236, 20], lejos: true },
      { de: 'piezas', img: 'broche-verde', en: [1408, 226, 300, 34], lejos: true },
    ],
  },
  {
    id: 'lentes', palabra: 'Lentes', em: 3, pie: 'Modelos de temporada', fondo: '#ff9684', letra: '#ffffff',
    producto: 'Lentes de sol de colores', foto: 'lentes', en: [756, 436, 720, -9],
    piezas: [
      { de: 'recortes', img: 'lentes', en: [20, 286, 380, 26], lejos: true },
      { de: 'recortes', img: 'lentes', en: [1420, 226, 380, -28], lejos: true },
    ],
  },
  {
    id: 'bolsas', palabra: 'Bolsas', em: 3, pie: 'Bolsas, carteras y cosmetiqueras', fondo: '#d9f2f1', letra: '#4fd0cf',
    producto: 'Bolsa de mano', foto: 'bolsa', en: [734, 462, 510, -4],
    piezas: [
      { de: 'recortes', img: 'cosmetiquera', en: [24, 300, 300, 0], lejos: true },
      { de: 'recortes', img: 'bolsa', en: [1430, 222, 300, 18], lejos: true },
    ],
  },
];

/** El producto del catálogo de cada mundo, con sus tonos. */
export const productoDe = (m: Mundo) => {
  const p = productos.find((x) => x.nombre === m.producto);
  if (!p?.tinte) throw new Error(`«${m.producto}» no tiene tonos en el catálogo (src/data/catalogo.ts)`);
  return { id: idDe(p.nombre), nombre: p.nombre, tonos: p.tinte.tonos };
};
