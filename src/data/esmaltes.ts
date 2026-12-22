// Colores para la «mesa de esmaltes» (representación; no son tonos de una marca).
// Familias en HSL con variaciones de luz, en orden de arcoíris como en una mesa bien acomodada.
export interface Familia { nombre: string; h: number; s: number; luces: number[] }

export const familias: Familia[] = [
  { nombre: 'Blancos', h: 0, s: 0, luces: [96, 88] },
  { nombre: 'Nudes', h: 24, s: 38, luces: [86, 78, 70] },
  { nombre: 'Rosas', h: 345, s: 72, luces: [84, 76, 68, 60] },
  { nombre: 'Rojos', h: 355, s: 78, luces: [56, 46, 36] },
  { nombre: 'Vinos', h: 345, s: 62, luces: [32, 24] },
  { nombre: 'Corales', h: 12, s: 80, luces: [66, 56, 48] },
  { nombre: 'Naranjas', h: 28, s: 85, luces: [60, 50] },
  { nombre: 'Amarillos', h: 46, s: 88, luces: [70, 58] },
  { nombre: 'Verdes', h: 150, s: 55, luces: [62, 44, 30] },
  { nombre: 'Turquesas', h: 178, s: 55, luces: [56, 38] },
  { nombre: 'Azules', h: 208, s: 65, luces: [66, 50, 36] },
  { nombre: 'Morados', h: 270, s: 45, luces: [72, 56, 40, 28] },
  { nombre: 'Cafés', h: 20, s: 30, luces: [46, 34, 24] },
  { nombre: 'Grises y negros', h: 0, s: 0, luces: [56, 34, 12] },
];

/** Cada tono aparece tres veces con una variación ligera, como los frascos repetidos de la mesa. */
export const esmaltes: { c: string; f: string }[] = familias.flatMap(({ nombre, h, s, luces }) =>
  luces.flatMap((l) => [-3, 0, 3].map((d, i) => ({ c: `hsl(${(h + i * 4) % 360} ${s}% ${Math.min(97, Math.max(8, l + d))}%)`, f: nombre }))),
);
