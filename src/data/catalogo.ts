// Lo que vende Guluma. Los iconos son símbolos de src/components/Icons.astro.

export type Icono = 'i-pal' | 'i-pol' | 'i-sun' | 'i-jew' | 'i-hair' | 'i-bag' | 'i-lip' | 'i-brush';

export const categorias: { icono: Icono; nombre: string; texto: string; pregunta: string }[] = [
  { icono: 'i-pal', nombre: 'Maquillaje', texto: 'Bases, rubores, labiales, sombras, rímel y más, de todas las marcas.', pregunta: '¿Qué marcas tienen?' },
  { icono: 'i-pol', nombre: 'Uñas', texto: 'Esmaltes de muchas marcas y colores, tratamientos y accesorios de manicure.', pregunta: '¿Qué marcas de esmaltes tienen?' },
  { icono: 'i-sun', nombre: 'Lentes de sol', texto: 'Modelos de temporada para todos los estilos.', pregunta: '¿Tienen lentes de sol?' },
  { icono: 'i-jew', nombre: 'Bisutería', texto: 'Aretes, collares, pulseras y anillos.', pregunta: '¿Tienen bisutería?' },
  { icono: 'i-hair', nombre: 'Cabello', texto: 'Donas, ligas, diademas, pinzas y moños.', pregunta: '¿Tienen donas y ligas?' },
  { icono: 'i-bag', nombre: 'Carteras', texto: 'Carteras y accesorios para complementar tu look.', pregunta: '¿Tienen carteras?' },
];

// Productos y precios de EJEMPLO: la página lo indica. Reemplazar con datos de la tienda.
export const productos: { icono: Icono; nombre: string; precio: string }[] = [
  { icono: 'i-lip', nombre: 'Labial mate larga duración', precio: '$189' },
  { icono: 'i-sun', nombre: 'Lentes de sol', precio: '$249' },
  { icono: 'i-jew', nombre: 'Collar con dije', precio: '$159' },
  { icono: 'i-brush', nombre: 'Set de brochas 10 piezas', precio: '$459' },
];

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

// Lo que distingue a la tienda (banda «Nosotras»).
export const valores = [
  { titulo: 'Todas las marcas', texto: 'Bases, rubores, labiales y esmaltes de las marcas que ya conoces, en un solo lugar.' },
  { titulo: 'Accesorios para tu look', texto: 'Lentes de sol, bisutería, carteras y todo para el cabello: donas, ligas, diademas y pinzas.' },
  { titulo: 'Te ayudamos a elegir', texto: 'Te orientamos con tu tono y tu tipo de piel antes de comprar.' },
];
