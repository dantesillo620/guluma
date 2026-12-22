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

export const productos: { nombre: string; grupo: Grupo; foto: string; enfoque?: string }[] = [
  { nombre: 'Base en barra', grupo: 'Maquillaje', foto: 'base-barra.webp' },
  { nombre: 'Paleta de sombras nude', grupo: 'Maquillaje', foto: 'sombras-nude.webp' },
  { nombre: 'Esmaltes en tonos clásicos', grupo: 'Uñas', foto: 'esmaltes-tonos.webp' },
  { nombre: 'Lentes de sol de colores', grupo: 'Accesorios', foto: 'vit-lentes.jpg' },
  { nombre: 'Rubor compacto', grupo: 'Maquillaje', foto: 'rubor.jpg', enfoque: '60% 60%' },
  { nombre: 'Aretes colgantes', grupo: 'Accesorios', foto: 'vit-bisuteria.jpg' },
  { nombre: 'Brochas para rostro', grupo: 'Maquillaje', foto: 'brochas-vaso.jpg' },
  { nombre: 'Esmaltes con glitter', grupo: 'Uñas', foto: 'esmaltes-glitter.webp' },
  { nombre: 'Polvo suelto', grupo: 'Maquillaje', foto: 'polvo-suelto.webp' },
  { nombre: 'Polvo compacto', grupo: 'Maquillaje', foto: 'polvo-compacto.jpg' },
  { nombre: 'Paleta de rubores', grupo: 'Maquillaje', foto: 'rubores-paleta.webp' },
  { nombre: 'Paleta de sombras cálidas', grupo: 'Maquillaje', foto: 'sombras-calidas.webp' },
  { nombre: 'Paleta de sombras de colores', grupo: 'Maquillaje', foto: 'sombras-colores.webp' },
  { nombre: 'Labiales', grupo: 'Maquillaje', foto: 'lentes-labial-esmalte.webp', enfoque: '72% 50%' },
  { nombre: 'Brocha ovalada para base', grupo: 'Maquillaje', foto: 'brocha-ovalada.jpg', enfoque: '70% 50%' },
  { nombre: 'Esmaltes de colores', grupo: 'Uñas', foto: 'esmaltes-colores.webp' },
  { nombre: 'Lentes de sol transparentes', grupo: 'Accesorios', foto: 'lentes-blancos.jpg' },
  { nombre: 'Aretes de aro', grupo: 'Accesorios', foto: 'aretes-dulce.jpg' },
  { nombre: 'Aretes de piedra', grupo: 'Accesorios', foto: 'aretes-perla.jpg' },
  { nombre: 'Collar de cuentas', grupo: 'Accesorios', foto: 'collar.jpg' },
  { nombre: 'Pinzas y broches para cabello', grupo: 'Accesorios', foto: 'vit-cabello.jpg' },
  { nombre: 'Bolsa de mano', grupo: 'Accesorios', foto: 'bolsa.jpg' },
  { nombre: 'Bolsas de colores', grupo: 'Accesorios', foto: 'vit-carteras.jpg' },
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
