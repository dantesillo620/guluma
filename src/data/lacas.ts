// Tonos de labial de la portada. Cada uno es un trazo real fotografiado (src/assets/portada/tono-*.webp); el que elijas
// pinta el labial de la foto y los detalles de color de la página.
// color: el labial · tinta: el color del texto encima de ese tono (con buen contraste).
export interface Laca { id: string; nombre: string; color: string; tinta: string }

export const lacas: Laca[] = [
  { id: 'cereza', nombre: 'Cereza', color: '#b5121f', tinta: '#ffffff' },
  { id: 'naranja', nombre: 'Naranja', color: '#ee4a3a', tinta: '#2b0906' },
  { id: 'coral', nombre: 'Coral', color: '#f58374', tinta: '#2b0f0b' },
  { id: 'palo', nombre: 'Rosa palo', color: '#d2685f', tinta: '#250b08' },
  { id: 'vino', nombre: 'Vino', color: '#6a1a24', tinta: '#ffffff' },
];
