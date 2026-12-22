// Colores para la «mesa de esmaltes» (representación; no son tonos de una marca).
// Familias en HSL con variaciones de luz, en orden de arcoíris como en una mesa bien acomodada.
const familias: [number, number, number[]][] = [
  // [tono, saturación, luces]
  [0, 0, [96, 88]],              // blancos
  [24, 38, [86, 78, 70]],        // nudes
  [350, 70, [82, 72, 62, 52, 40, 30]], // rosas a vinos
  [355, 78, [56, 46, 36]],       // rojos
  [12, 80, [66, 56, 48]],        // corales
  [28, 85, [60, 50]],            // naranjas
  [46, 88, [70, 58]],            // amarillos
  [90, 45, [62, 44]],            // verdes oliva
  [150, 55, [58, 40, 28]],       // verdes
  [178, 55, [56, 38]],           // turquesas
  [205, 65, [66, 50, 36]],       // azules
  [235, 50, [64, 44, 28]],       // índigos
  [270, 45, [72, 56, 40, 28]],   // lilas y morados
  [300, 40, [62, 44]],           // ciruelas
  [20, 30, [46, 34, 24]],        // cafés
  [0, 0, [52, 32, 12]],          // grises y negro
];

// Cada tono aparece tres veces con una variación ligera, como los frascos repetidos de la mesa (138 frascos).
export const esmaltes: string[] = familias.flatMap(([h, s, ls]) =>
  ls.flatMap((l) => [-3, 0, 3].map((d, i) => `hsl(${(h + i * 4) % 360} ${s}% ${Math.min(97, Math.max(8, l + d))}%)`)),
);
