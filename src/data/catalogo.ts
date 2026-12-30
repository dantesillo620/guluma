import { lacas } from './lacas';

// Lo que vende Guluma. Los iconos son símbolos de src/components/Icons.astro.

export type Icono = 'i-pal' | 'i-pol' | 'i-sun' | 'i-jew' | 'i-hair' | 'i-bag' | 'i-lip' | 'i-brush';

export const categorias: { icono: Icono; nombre: string; texto: string; pregunta: string; foto: string }[] = [
  { icono: 'i-pal', nombre: 'Maquillaje', texto: 'Labiales, delineadores, polvos, rubores, sombras y bases de muchas marcas, además de pestañas postizas, brochas y esponjas.', pregunta: '¿Qué marcas tienen?', foto: 'vit-maquillaje.jpg' },
  { icono: 'i-pol', nombre: 'Uñas', texto: 'Cientos de tonos de esmalte para elegir, además de tratamientos y accesorios de manicure.', pregunta: '¿Qué marcas de esmaltes tienen?', foto: 'esmaltes-tonos.webp' },
  { icono: 'i-sun', nombre: 'Lentes de sol', texto: 'Modelos de temporada para todos los estilos.', pregunta: '¿Tienen lentes de sol?', foto: 'vit-lentes.jpg' },
  { icono: 'i-jew', nombre: 'Bisutería', texto: 'Aretes, collares, pulseras y anillos.', pregunta: '¿Tienen bisutería?', foto: 'vit-bisuteria.jpg' },
  { icono: 'i-hair', nombre: 'Cabello', texto: 'Donas, ligas, diademas, pinzas, pasadores y moños de muchos colores.', pregunta: '¿Tienen donas y ligas?', foto: 'vit-cabello.jpg' },
  { icono: 'i-bag', nombre: 'Carteras', texto: 'Carteras y cosmetiqueras para llevar tu maquillaje a todas partes.', pregunta: '¿Tienen carteras y cosmetiqueras?', foto: 'vit-carteras.jpg' },
];

// Catálogo ilustrativo: tipos de producto que vende la tienda, sin marcas ni precios inventados.
// Las fotos son de bancos libres (src/data/fotos.ts); cambiarlas por fotos de la tienda cuando lleguen.
export type Grupo = 'Maquillaje' | 'Uñas' | 'Accesorios';
export const grupos: Grupo[] = ['Maquillaje', 'Uñas', 'Accesorios'];

/** Color de fondo de la ficha (boutique.css: .f-turquesa, .f-rosa…). */
export type Fondo = 'turquesa' | 'rosa' | 'amarillo' | 'cielo' | 'noche' | 'coral';
export interface Producto {
  nombre: string;
  grupo: Grupo;
  /** Foto completa (src/assets/catalogo). */
  foto: string;
  enfoque?: string;
  /** Producto recortado (src/assets/recortes): si existe, la ficha lo muestra sobre el color de `fondo`. */
  recorte?: string;
  fondo?: Fondo;
  /** El recorte llega hasta el borde de la ficha: abajo, esquina inferior derecha, derecha o izquierda. */
  borde?: 'abajo' | 'esquina' | 'derecha' | 'izquierda';
  /** Tonos para elegir en la ficha (de ejemplo, sin marca). */
  tinte?: Tinte;
}

/** Un producto que cambia de tono: `img` es la foto en grises de src/assets/tonos, con su `-mascara`. */
export interface Tinte {
  img: string;
  /** Con varios productos en la foto: dónde termina cada uno, en % del ancho. Cada tono lleva un color por producto. */
  cortes?: number[];
  tonos: { id: string; nombre: string; colores: string[] }[];
}

/** Identificador de un producto en la página y en «Mi lista»: el nombre sin acentos ni espacios. */
export const idDe = (nombre: string) => nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Tonos de referencia (no corresponden a ninguna marca).
export const tonos: { nombre: string; color: string; subtono: 'Frío' | 'Neutro' | 'Cálido' }[] = [
  { nombre: 'Porcelana', color: '#f6dccb', subtono: 'Frío' },
  { nombre: 'Marfil', color: '#efcfb3', subtono: 'Neutro' },
  { nombre: 'Vainilla', color: '#e8c2a0', subtono: 'Cálido' },
  { nombre: 'Arena', color: '#ddb08a', subtono: 'Neutro' },
  { nombre: 'Beige', color: '#d2a079', subtono: 'Cálido' },
  { nombre: 'Miel', color: '#c48d61', subtono: 'Cálido' },
  { nombre: 'Canela', color: '#b5794e', subtono: 'Neutro' },
  { nombre: 'Caramelo', color: '#a3673f', subtono: 'Cálido' },
  { nombre: 'Avellana', color: '#8d5534', subtono: 'Neutro' },
  { nombre: 'Cacao', color: '#72422a', subtono: 'Frío' },
  { nombre: 'Café', color: '#5b3321', subtono: 'Neutro' },
  { nombre: 'Ébano', color: '#432518', subtono: 'Frío' },
];

export const productos: Producto[] = [
  { nombre: 'Labial en barra', grupo: 'Maquillaje', foto: 'lentes-labial-esmalte.webp', enfoque: '74% 50%', tinte: { img: 'labial', tonos: lacas.map((l) => ({ id: l.id, nombre: l.nombre, colores: [l.color] })) } },
  { nombre: 'Donas para el cabello', grupo: 'Accesorios', foto: 'donas.webp', recorte: 'dona', fondo: 'amarillo', tinte: { img: 'dona', tonos: [
    { id: 'vino', nombre: 'Vino', colores: ['#8a1c40'] },
    { id: 'rosa', nombre: 'Rosa', colores: ['#fbb2c6'] },
    { id: 'mostaza', nombre: 'Mostaza', colores: ['#dc962a'] },
    { id: 'lila', nombre: 'Lila', colores: ['#a08ad0'] },
    { id: 'verde', nombre: 'Verde', colores: ['#2f7d62'] },
  ] } },
  { nombre: 'Esmalte brillante', grupo: 'Uñas', foto: 'esmalte-coral.webp', recorte: 'esmalte-coral', fondo: 'cielo', tinte: { img: 'esmalte', tonos: [
    { id: 'coral', nombre: 'Coral', colores: ['#f2482c'] },
    { id: 'rojo', nombre: 'Rojo', colores: ['#b20d24'] },
    { id: 'rosa', nombre: 'Rosa', colores: ['#ee8fb4'] },
    { id: 'lila', nombre: 'Lila', colores: ['#a58ad8'] },
    { id: 'azul', nombre: 'Azul', colores: ['#1c55b8'] },
  ] } },
  { nombre: 'Lentes de sol de colores', grupo: 'Accesorios', foto: 'vit-lentes.jpg', recorte: 'lentes', fondo: 'coral', tinte: { img: 'lentes', tonos: [
    { id: 'amarillo', nombre: 'Amarillo', colores: ['#ffd21f'] },
    { id: 'rojo', nombre: 'Rojo', colores: ['#d92740'] },
    { id: 'rosa', nombre: 'Rosa', colores: ['#ff86b4'] },
    { id: 'verde', nombre: 'Verde', colores: ['#1f8f8a'] },
    { id: 'morado', nombre: 'Morado', colores: ['#7a4fc4'] },
  ] } },
  { nombre: 'Labiales', grupo: 'Maquillaje', foto: 'labiales.webp', recorte: 'labiales', fondo: 'rosa', tinte: { img: 'labiales', cortes: [27.5, 42.9, 57.9, 71.5, 85.7], tonos: [
    { id: 'surtidos', nombre: 'Surtidos', colores: ['#e2452f', '#b32a86', '#ee6f77', '#b01f1f', '#c02468', '#f0705c'] },
    { id: 'rojos', nombre: 'Rojos', colores: ['#c8102e', '#e03a2f', '#a50f2e', '#d4213d', '#8f1020', '#ea4a3a'] },
    { id: 'rosas', nombre: 'Rosas', colores: ['#e8638c', '#d63a78', '#f08fa8', '#c2286a', '#ee7a9c', '#b83a74'] },
    { id: 'nude', nombre: 'Nude', colores: ['#c58a76', '#b5725f', '#d49c86', '#a4634f', '#ca8470', '#dba892'] },
    { id: 'vino', nombre: 'Vino', colores: ['#6a1a24', '#4f1420', '#7d2436', '#5c1a30', '#8a2a3a', '#421018'] },
  ] } },
  { nombre: 'Brochas para rostro', grupo: 'Maquillaje', foto: 'brochas-madera.webp', recorte: 'brochas', fondo: 'turquesa', borde: 'abajo' },
  { nombre: 'Base en barra', grupo: 'Maquillaje', foto: 'base-barra.webp', recorte: 'base-barra', fondo: 'noche', borde: 'abajo', tinte: { img: 'base', tonos: ['Arena', 'Marfil', 'Miel', 'Avellana', 'Café'].map((n) => ({ id: idDe(n), nombre: n, colores: [tonos.find((t) => t.nombre === n)!.color] })) } },
  { nombre: 'Esmaltes de colores', grupo: 'Uñas', foto: 'esmaltes-colores.webp', recorte: 'esmaltes-trio', fondo: 'cielo', tinte: { img: 'esmaltes', cortes: [35, 68], tonos: [
    { id: 'vivos', nombre: 'Vivos', colores: ['#35b8d0', '#dc3f5e', '#f3a021'] },
    { id: 'pastel', nombre: 'Pastel', colores: ['#f3b6c6', '#b9a7e0', '#a9dcc6'] },
    { id: 'nude', nombre: 'Nude', colores: ['#e3b9a2', '#c98f7a', '#a96a58'] },
    { id: 'tierra', nombre: 'Tierra', colores: ['#a8452f', '#7a3b2c', '#c98a3d'] },
    { id: 'noche', nombre: 'Noche', colores: ['#1f2a5a', '#4b1d4d', '#17403c'] },
  ] } },
  { nombre: 'Aretes colgantes', grupo: 'Accesorios', foto: 'vit-bisuteria.jpg', recorte: 'aretes-azules', fondo: 'rosa', tinte: { img: 'aretes', tonos: [
    { id: 'azul', nombre: 'Azul', colores: ['#2c6c94'] },
    { id: 'granate', nombre: 'Granate', colores: ['#a3182c'] },
    { id: 'turquesa', nombre: 'Turquesa', colores: ['#2fb3ad'] },
    { id: 'rosa', nombre: 'Rosa', colores: ['#eba3b0'] },
    { id: 'morado', nombre: 'Morado', colores: ['#8a5cb0'] },
  ] } },
  { nombre: 'Esmaltes con glitter', grupo: 'Uñas', foto: 'esmaltes-glitter.webp', recorte: 'esmaltes-glitter', fondo: 'amarillo' },
  { nombre: 'Paleta de sombras nude', grupo: 'Maquillaje', foto: 'sombras-nude.webp' },
  { nombre: 'Bolsa de mano', grupo: 'Accesorios', foto: 'bolsa.jpg', recorte: 'bolsa', fondo: 'cielo', tinte: { img: 'bolsa', tonos: [
    { id: 'camel', nombre: 'Camel', colores: ['#b9592b'] },
    { id: 'negro', nombre: 'Negro', colores: ['#2c2a2c'] },
    { id: 'vino', nombre: 'Vino', colores: ['#6a1a24'] },
    { id: 'verde', nombre: 'Verde', colores: ['#1f5a4a'] },
    { id: 'rosa', nombre: 'Rosa', colores: ['#e8879d'] },
  ] } },
  { nombre: 'Polvo suelto', grupo: 'Maquillaje', foto: 'polvo-suelto.webp', recorte: 'polvo-suelto', fondo: 'rosa' },
  { nombre: 'Rubor compacto', grupo: 'Maquillaje', foto: 'rubor.jpg', enfoque: '60% 60%' },
  { nombre: 'Pinzas y broches para cabello', grupo: 'Accesorios', foto: 'vit-cabello.jpg', recorte: 'broches', fondo: 'turquesa' },
  { nombre: 'Paleta de sombras de colores', grupo: 'Maquillaje', foto: 'sombras-colores.webp' },
  { nombre: 'Cosmetiqueras', grupo: 'Accesorios', foto: 'cosmetiquera.webp', recorte: 'cosmetiquera', fondo: 'amarillo', borde: 'izquierda' },
  { nombre: 'Paleta de rubores', grupo: 'Maquillaje', foto: 'rubores-paleta.webp' },
  { nombre: 'Aretes de piedra', grupo: 'Accesorios', foto: 'aretes-perla.jpg', recorte: 'aretes-negros', fondo: 'coral' },
  { nombre: 'Esmaltes en tonos clásicos', grupo: 'Uñas', foto: 'esmaltes-tonos.webp', recorte: 'esmaltes-clasicos', fondo: 'rosa' },
  { nombre: 'Brocha para polvo', grupo: 'Maquillaje', foto: 'brocha-ovalada.jpg', enfoque: '70% 50%', recorte: 'brocha', fondo: 'coral', borde: 'derecha' },
  { nombre: 'Polvo compacto', grupo: 'Maquillaje', foto: 'polvo-compacto.jpg' },
  { nombre: 'Lentes de sol transparentes', grupo: 'Accesorios', foto: 'lentes-blancos.jpg' },
  { nombre: 'Bolsas de colores', grupo: 'Accesorios', foto: 'vit-carteras.jpg' },
];

// Lo que distingue a la tienda (banda «Nosotras»).
export const valores = [
  { titulo: 'Todas las marcas', texto: 'Bases, rubores, labiales y esmaltes de las marcas que ya conoces, en un solo lugar.' },
  { titulo: 'Accesorios para tu look', texto: 'Lentes de sol, bisutería, carteras y todo para el cabello: donas, ligas, diademas y pinzas.' },
  { titulo: 'Te ayudamos a elegir', texto: 'Te orientamos con tu tono y tu tipo de piel antes de comprar.' },
];
