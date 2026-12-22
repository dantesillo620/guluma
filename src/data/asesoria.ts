// Asesoría rápida: orientación general de maquillaje para elegir en tienda.
// Son consejos generales, no promesas de resultado ni recomendaciones de una marca.

export const pieles = [
  { id: 'grasa', nombre: 'Grasa', pista: 'Brilla a media tarde', acabado: 'Mate', texto: 'Un acabado mate controla el brillo. Prepara con primer matificante y sella la zona T con polvo traslúcido.', buscar: ['Primer matificante', 'Base mate', 'Polvo traslúcido'] },
  { id: 'seca', nombre: 'Seca', pista: 'Se siente tirante', acabado: 'Luminoso', texto: 'Un acabado luminoso evita que la base marque líneas. Hidrata antes y elige fórmulas cremosas.', buscar: ['Primer hidratante', 'Base luminosa', 'Rubor en crema'] },
  { id: 'mixta', nombre: 'Mixta', pista: 'Brilla solo en la zona T', acabado: 'Satinado', texto: 'Un acabado satinado funciona en todo el rostro; matifica solo frente, nariz y barbilla.', buscar: ['Base satinada', 'Polvo para zona T', 'Papel matificante'] },
  { id: 'normal', nombre: 'Normal', pista: 'Ni brilla ni tira', acabado: 'Satinado', texto: 'Tu piel acepta cualquier acabado; el satinado es el más versátil para diario.', buscar: ['Base satinada o BB', 'Polvo ligero', 'Iluminador'] },
] as const;

/** cx, cy, rx, ry y giro del rubor sobre un rostro de 200 × 260. */
export const rostros = [
  { id: 'ovalado', nombre: 'Ovalado', forma: 'M100 18C150 18 176 64 176 120C176 190 140 242 100 242C60 242 24 190 24 120C24 64 50 18 100 18Z', rubor: [56, 150, 22, 13, -12], texto: 'En las manzanas de las mejillas, difuminado hacia las sienes.' },
  { id: 'redondo', nombre: 'Redondo', forma: 'M100 22C156 22 184 72 184 132C184 196 148 236 100 236C52 236 16 196 16 132C16 72 44 22 100 22Z', rubor: [52, 142, 24, 11, -30], texto: 'Un poco abajo del pómulo y en diagonal hacia las sienes, para alargar el rostro.' },
  { id: 'alargado', nombre: 'Alargado', forma: 'M100 10C144 10 164 54 164 112C164 196 136 250 100 250C64 250 36 196 36 112C36 54 56 10 100 10Z', rubor: [62, 150, 24, 12, 0], texto: 'En las manzanas y en horizontal hacia las orejas, para equilibrar el largo.' },
  { id: 'corazon', nombre: 'Corazón', forma: 'M100 22C162 22 182 64 180 106C178 160 136 224 100 244C64 224 22 160 20 106C18 64 38 22 100 22Z', rubor: [58, 158, 20, 11, -18], texto: 'Debajo del pómulo, sin subir demasiado, para suavizar una frente ancha.' },
  { id: 'cuadrado', nombre: 'Cuadrado', forma: 'M100 18C160 18 178 50 178 110C178 176 172 214 150 232C134 242 118 244 100 244C82 244 66 242 50 232C28 214 22 176 22 110C22 50 40 18 100 18Z', rubor: [58, 146, 20, 17, 0], texto: 'En las manzanas, en forma circular, para suavizar la mandíbula.' },
] as const;

export const kits = [
  { id: 'diario', nombre: 'Diario', pista: 'Rápido y natural', cosas: ['Base ligera o BB', 'Máscara de pestañas', 'Rubor', 'Bálsamo o labial nude'] },
  { id: 'oficina', nombre: 'Oficina', pista: 'Pulido y discreto', cosas: ['Base satinada', 'Sombras nude', 'Delineador café', 'Labial rosado', 'Esmalte nude'] },
  { id: 'fiesta', nombre: 'Fiesta', pista: 'Que dure toda la noche', cosas: ['Primer', 'Base de larga duración', 'Paleta de sombras con brillo', 'Pestañas postizas', 'Labial rojo', 'Esmalte con glitter'] },
  { id: 'regalo', nombre: 'Para regalar', pista: 'Algo que siempre gusta', cosas: ['Paleta de sombras', 'Esmaltes de temporada', 'Cosmetiquera', 'Aretes'] },
] as const;
