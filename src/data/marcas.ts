// MARCAS DE EJEMPLO (inventadas) para la propuesta. Cuando la dueña pase su lista real,
// se reemplazan aquí con el mismo formato y todo lo demás (sección, chat) se actualiza solo:
//   { nombre: 'Nombre de la marca', logo: 'didone' }   ← o, más adelante, logo: '/marcas/archivo.svg'
// Estilos de logotipo disponibles: didone, cursiva, geometrica, fina, serif, grotesca.

export type EstiloLogo = 'didone' | 'cursiva' | 'geometrica' | 'fina' | 'serif' | 'grotesca';
export interface Marca { nombre: string; logo: EstiloLogo }
export interface CategoriaMarcas { categoria: string; foto: string; enfoque?: string; marcas: Marca[] }

export const marcasDeEjemplo = true;

export const marcas: CategoriaMarcas[] = [
  { categoria: 'Bases y correctores', foto: 'base-barra.webp', marcas: [
    { nombre: 'Velara', logo: 'didone' }, { nombre: 'Piel Nácar', logo: 'cursiva' }, { nombre: 'bruma studio', logo: 'geometrica' }, { nombre: 'Tono Uno', logo: 'fina' },
  ] },
  { categoria: 'Rubores', foto: 'rubores-paleta.webp', marcas: [
    { nombre: 'Coralia', logo: 'serif' }, { nombre: 'Amapola & Co.', logo: 'cursiva' }, { nombre: 'mejilla', logo: 'geometrica' },
  ] },
  { categoria: 'Labiales', foto: 'lentes-labial-esmalte.webp', enfoque: '72% 50%', marcas: [
    { nombre: 'Rouge Mía', logo: 'didone' }, { nombre: 'Pétala', logo: 'serif' }, { nombre: 'BESO LAB', logo: 'grotesca' }, { nombre: 'Carmín', logo: 'fina' },
  ] },
  { categoria: 'Sombras', foto: 'sombras-calidas.webp', marcas: [
    { nombre: 'Duna', logo: 'fina' }, { nombre: 'Ónix & Oro', logo: 'didone' }, { nombre: 'iris', logo: 'geometrica' },
  ] },
  { categoria: 'Pestañas y delineadores', foto: 'sombras-nude.webp', marcas: [
    { nombre: 'Plumé', logo: 'cursiva' }, { nombre: 'TRAZO FINO', logo: 'grotesca' }, { nombre: 'Mirada', logo: 'serif' },
  ] },
  { categoria: 'Esmaltes', foto: 'esmaltes-colores.webp', marcas: [
    { nombre: 'Lacca Bella', logo: 'cursiva' }, { nombre: 'gloss mía', logo: 'geometrica' }, { nombre: 'UÑITA', logo: 'grotesca' }, { nombre: 'Esmalta', logo: 'didone' },
  ] },
  { categoria: 'Brochas y esponjas', foto: 'brochas-vaso.jpg', enfoque: '54% 58%', marcas: [
    { nombre: 'Cerda Suave', logo: 'serif' }, { nombre: 'PINCEL ROSA', logo: 'fina' }, { nombre: 'blend', logo: 'geometrica' },
  ] },
  { categoria: 'Cuidado de la piel', foto: 'polvo-suelto.webp', marcas: [
    { nombre: 'Rocío', logo: 'cursiva' }, { nombre: 'ALOE CLARA', logo: 'fina' }, { nombre: 'Olivo', logo: 'serif' },
  ] },
];

const sinAcentos = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** Busca una categoría por palabra clave («rubor», «labial», «base»…). */
export function categoriaDe(texto: string) {
  const t = sinAcentos(texto);
  return marcas.find((c) => sinAcentos(c.categoria).split(/[ ,]+/).filter((w) => w.length > 3).some((w) => t.includes(w.replace(/es$|s$/, ''))));
}
/** Busca una marca por nombre dentro del texto. */
export function marcaDe(texto: string) {
  const t = sinAcentos(texto);
  for (const c of marcas) for (const m of c.marcas) if (t.includes(sinAcentos(m.nombre))) return { marca: m, categoria: c };
  return null;
}
