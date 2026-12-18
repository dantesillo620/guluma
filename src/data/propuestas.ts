// Las cinco propuestas de diseño que se presentan a la dueña en /propuestas.
export const propuestas = [
  { id: 'turquesa', nombre: 'Turquesa Guluma', color: '#0b7c6d', descripcion: 'Basada en la tienda real: el turquesa de sus muros, el bronce de sus vitrinas y toques dorados. La más fiel a la identidad actual.' },
  { id: 'noir', nombre: 'Noir rosé', color: '#d7263d', descripcion: 'Lujo y sofisticación: negro profundo, nude rosado y rojo labial, con tipografía Bodoni al estilo de una maison de belleza.' },
  { id: 'pop', nombre: 'Rosa pop', color: '#e0115f', descripcion: 'Joven y divertida: rosa intenso con amarillo, formas redondas, sombras marcadas y tipografía gruesa. Pensada para redes sociales.' },
  { id: 'natural', nombre: 'Piel natural', color: '#f2d6c4', descripcion: 'Fresca y cercana: blanco, durazno nude y coral, con arcos suaves y tipografía ligera, al estilo de una marca de skincare.' },
  { id: 'editorial', nombre: 'Editorial lila', color: '#cdbdff', descripcion: 'Como revista de moda: fondo lila, tinta ciruela y lima, títulos serif grandes en cursiva y líneas finas.' },
] as const;

export type PropuestaId = (typeof propuestas)[number]['id'];
export const temaPorDefecto: PropuestaId = 'turquesa';
