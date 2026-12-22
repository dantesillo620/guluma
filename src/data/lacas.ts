// Colores de esmalte para el frasco de la apertura. El que elijas pinta también a Gulu y las pinceladas de la página.
// color: la laca · tinta: el color del texto encima de la laca (con buen contraste).
export interface Laca { id: string; nombre: string; color: string; tinta: string }

export const lacas: Laca[] = [
  { id: 'cereza', nombre: 'Cereza', color: '#a3112b', tinta: '#fbf8f3' },
  { id: 'rosa', nombre: 'Rosa palo', color: '#e29aa6', tinta: '#2a1a1d' },
  { id: 'nude', nombre: 'Nude', color: '#d2ab8f', tinta: '#2a1d14' },
  { id: 'coral', nombre: 'Coral', color: '#ec6a52', tinta: '#24130f' },
  { id: 'turquesa', nombre: 'Turquesa', color: '#0f6b62', tinta: '#fbf8f3' },
  { id: 'vino', nombre: 'Vino', color: '#561627', tinta: '#fbf8f3' },
];
