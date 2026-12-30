// Lo que Gulu entiende y contesta. Aquí no se toca la página: entra una pregunta y sale una respuesta, así que se puede
// probar sola (npm run prueba:gulu). La ventana del chat está en src/scripts/bot.ts.
//
// Reglas de la casa:
// · Contesta primero lo que preguntaron y con datos de src/data. Lo que la tienda no ha confirmado, lo dice y da el teléfono.
// · Si preguntan dos cosas, contesta las dos. Si interrumpen la prueba de base, contesta y retoma la prueba.
// · Recuerda el último producto: «¿y cuánto cuesta?», «¿y en rojo?».
import { tienda, horarioFrase, pagoFrase, telefonoLink } from '../data/tienda';
import { kits, pieles, rostros } from '../data/asesoria';
import { marcas, marcasDeEjemplo } from '../data/marcas';
import { productos } from '../data/catalogo';
import { estadoTienda, turnoDe, diaTienda, festivo } from './estado';
import { pesos, type Ficha } from './panel-datos';

export type Opcion = string | { texto: string; href: string };
export interface Respuesta {
  textos: string[];
  opciones: Opcion[];
  /** Abre el formulario de la página con esto escrito. */
  formulario?: { producto: string; detalle: string };
  /** De qué contestó (para las pruebas). */
  temas: string[];
}
type Paso = 'piel' | 'venas' | 'rostro' | 'ocasion' | 'buscar';
type Subtono = 'calido' | 'frio' | 'neutro';
export interface Memoria {
  paso: Paso | null;
  para: 'base' | 'labial';
  piel?: string;
  subtono?: Subtono;
  producto?: Producto;
  detalle: string;
  /** Cómo lo pidió: «aretes de plata». Va tal cual al formulario. */
  frase?: { id: string; texto: string };
  /** Lo que Gulu acaba de ofrecer: un «sí» lo acepta. */
  ofrece?: string;
  dudas: number;
  ultima: string;
  /** Su última respuesta, para «no entendí» o «repite». */
  dicho?: Respuesta;
  /** El último producto del panel del que hablaron. */
  puesto?: string;
  /** Cuántas veces ya avisó que el surtido cambia, para no repetirlo igual. */
  avisos: number;
}
export const memoriaNueva = (): Memoria => ({ paso: null, para: 'base', detalle: '', dudas: 0, ultima: '', avisos: 0 });

// ——— Texto ———

/** Minúsculas y sin acentos; la ñ se conserva para distinguir «uñas» de «unas». */
const plano = (s: string) => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ');
const ATAJOS: Record<string, string> = {
  q: 'que', k: 'que', ke: 'que', qe: 'que', xq: 'por que', pq: 'por que', porq: 'por que', x: 'por', d: 'de', tmb: 'tambien', tb: 'tambien', hr: 'hora', hrs: 'horas', tel: 'telefono', cel: 'telefono',
  wa: 'whatsapp', whats: 'whatsapp', wats: 'whatsapp', whatsap: 'whatsapp', wsp: 'whatsapp', wasap: 'whatsapp', guats: 'whatsapp', guatsap: 'whatsapp', ola: 'hola', ntp: 'gracias', grax: 'gracias', grcs: 'gracias', xfa: 'por favor', info: 'informacion',
  ahorita: 'ahora', manana: 'mañana', nina: 'niña', cumpleanos: 'cumpleaños', bano: 'baño', banos: 'baños', monos: 'moños', pestanas: 'pestañas', pestana: 'pestañas', ano: 'año', anos: 'años',
};
// Palabras que Gulu conoce: sirven para corregir errores de dedo («lviales» → «labiales»).
const VOCABULARIO = ('labial labiales lipstick base bases corrector correctores polvo polvos rubor rubores sombra sombras paleta paletas delineador delineadores rimel mascara pestañas brocha brochas esponja esponjas esmalte esmaltes '
  + 'lentes aretes collar collares pulsera pulseras anillo anillos bisuteria dona donas ligas diadema diademas pinza pinzas pasador pasadores broches cartera carteras cosmetiquera cosmetiqueras bolsa bolsas accesorios maquillaje cosmeticos '
  + 'crema cremas limpiador perfume perfumes shampoo iluminador horario horarios abren cierran abierto cerrado domingo domingos sabado sabados ubicacion direccion donde llegar tarjeta tarjetas efectivo credito debito transferencia telefono whatsapp '
  + 'precio precios cuesta cuestan cuanto promocion promociones descuento descuentos oferta ofertas envio envios mayoreo factura devolucion devoluciones cambios marca marcas tono tonos regalo regalos fiesta oficina recomiendas recomiendan recomendar '
  + 'tienen venden manejan estacionamiento gracias grasa mixta normal sensible verdes azules moradas apartar apartado vacante trabajo maquillista maquillan servicio servicios cita clases coral vino rojo rojos rosa rosas glitter mate').split(' ');
const CONOCIDAS = new Set(VOCABULARIO);
const COMUNES = new Set('hacen hacer tiene tengo queda quedan busco quiero quisiera puedo puede puedes pueden venir vienen viene tarde tardes noche noches buena buenas bueno buenos cosas gusta gustan ahora todos todas algun alguna algunos algunas otros otras mucho muchas muchos poco cara caro caros caras barato baratos sobre estan estoy mejor mayor menor largo larga corto corta grande chico color colores tipo tipos clase linea trato comprar compra venta ventas persona personas tienda tiendas plaza local lugar favor ayuda ayudan ayudas ayudar piel ojos labios cabello morena blanca clara oscura casa carro mama hija amiga novia abuela hermana suegra cuantos cuantas cuanta cual cuales cuando como entre desde hasta tambien porque dentro lleva llevo venas verde azul morado morada cuartea cuartean probar probarme servir sirve sirven quitar quito compre vendieron roto graduacion envoltura calidad nuevas nuevos novedades rojas negro negra negros negras blanco blancos blancas dorado dorada dorados doradas plateado plateada plateados plateadas moradas morados cafe cafes ojeras plumon natural combina'.split(' '));

/** ¿A una errata de distancia? (cambiar, quitar, poner o intercambiar letras) */
function cerca(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  const f: number[][] = [Array.from({ length: b.length + 1 }, (_, j) => j)];
  for (let i = 1; i <= a.length; i++) {
    f[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      f[i][j] = Math.min(f[i - 1][j] + 1, f[i][j - 1] + 1, f[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) f[i][j] = Math.min(f[i][j], f[i - 2][j - 2] + 1);
    }
  }
  return f[a.length][b.length] <= max;
}
function corrige(w: string) {
  if (w.length < 5 || CONOCIDAS.has(w) || COMUNES.has(w) || /\d/.test(w)) return w;
  const max = w.length >= 8 ? 2 : 1;
  for (let m = 1; m <= max; m++) {
    const c = VOCABULARIO.find((v) => v.length >= 5 && v[0] === w[0] && cerca(w, v, m));
    if (c) return c;
  }
  return w;
}
const palabrasDe = (q: string) => plano(q).replace(/(.)\1{2,}/g, '$1').replace(/[^a-z0-9ñ&]+/g, ' ').trim();
export function entender(q: string) {
  return palabrasDe(q).split(' ').map((w) => corrige(ATAJOS[w] ?? w)).join(' ');
}
const mayus = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lista = (v: readonly string[]) => v.join(', ').replace(/, ([^,]*)$/, ' y $1');

// ——— Productos ———

interface Producto {
  id: string; art: 'los' | 'las'; nombre: string; re: RegExp;
  /** false: la tienda no lo ha confirmado. */
  hay: boolean;
  /** Algo útil y cierto sobre ese producto en la tienda. */
  dato?: string;
  /** Categoría de src/data/marcas.ts. */
  marca?: string;
}
const P = (id: string, art: 'los' | 'las', nombre: string, re: RegExp, dato = '', marca = '', hay = true): Producto => ({ id, art, nombre, re, hay, dato, marca });
// El orden importa: primero lo más específico.
const PRODUCTOS: Producto[] = [
  P('lamparas', 'las', 'lámparas para uñas', /\blamparas?\b/, '', '', false),
  P('gloss', 'los', 'brillos labiales', /\b(lip ?gloss|gloss|brillos? (labial(es)?|de labios))\b/, '', '', false),
  P('pinceles-uñas', 'los', 'pinceles para uñas', /\b(pincel(es)?|brochas?) (para|de) (las |mis )?(uñas|unas)\b/, '', '', false),
  P('bolsas-regalo', 'las', 'bolsas de regalo', /\b(bolsas?|bolsitas?|cajas?|cajitas?|papel) (de|para) regalos?\b/, '', '', false),
  P('pupilentes', 'los', 'pupilentes', /\b(pupilentes?|lentes? de contacto)\b/, '', '', false),
  P('postizas', 'las', 'uñas postizas', /\b(uñas|unas) (postizas?|acrilicas?|de gel|press on)\b|\bpress on\b/, '', '', false),
  P('quitaesmalte', 'los', 'quitaesmaltes', /\b(quita ?esmaltes?|acetona|removedor(es)?)\b/, '', '', false),
  P('rizador', 'los', 'rizadores de pestañas', /\b(enchinador(es)?|rizador(es)?)\b/, '', '', false),
  P('cejas', 'los', 'productos para cejas', /\bcejas?\b/, '', '', false),
  P('perfumes', 'los', 'perfumes', /\b(perfumes?|fragancias?|colonias?|body mist)\b/, '', '', false),
  P('tintes', 'los', 'tintes para el cabello', /\b(tintes?|decolorante|matizador(es)?)\b/, '', '', false),
  P('capilar', 'los', 'productos para lavar o peinar el cabello', /\b(shampoos?|champus?|acondicionador(es)?|planchas?|secadoras?|tenazas?|keratina|extensiones|pelucas?|aceite para el cabello)\b/, '', '', false),
  P('mascara', 'las', 'máscaras de pestañas', /\b(rimel(es)?|mascaras? (de|para) (las )?pestañas)\b/, '', 'Pestañas y delineadores'),
  P('rubores', 'los', 'rubores', /\b(rubor(es)?|blush|colorete|chapitas)\b/, 'Los hay compactos y en paleta.', 'Rubores'),
  P('labiales', 'los', 'labiales', /\b(labial(es)?|lipsticks?|biles?|pintalabios|tintas? (de|para) (los )?labios)\b/, '', 'Labiales'),
  P('brochas', 'las', 'brochas', /\b(brochas?|pincel(es)?)\b/, 'Hay para rostro, polvo y ojos.', 'Brochas y esponjas'),
  P('esponjas', 'las', 'esponjas', /\b(esponjas?|esponjitas?|beauty blender)\b/, '', 'Brochas y esponjas'),
  P('delineadores', 'los', 'delineadores', /\b(delineador(es)?|eyeliner|lapiz (de|para) (los )?ojos)\b/, '', 'Pestañas y delineadores'),
  P('pestañas', 'las', 'pestañas postizas', /\bpestañas?\b/, '', 'Pestañas y delineadores'),
  P('sombras', 'las', 'sombras', /\b(sombras?|paletas?)\b/, 'Hay paletas nude y de colores.', 'Sombras'),
  P('correctores', 'los', 'correctores', /\b(corrector(es)?|concealer|ojeras)\b/, '', 'Bases y correctores'),
  P('primers', 'los', 'primers', /\b(primers?|prebase)\b/),
  P('iluminadores', 'los', 'iluminadores', /\b(iluminador(es)?|highlighter)\b/),
  P('polvos', 'los', 'polvos', /\bpolvos?\b/, 'Hay sueltos y compactos.'),
  P('bases', 'las', 'bases', /(?<!\ben )\bbases?\b(?! a\b)|\b(bb cream|maquillaje liquido|cushion)\b/, 'Hay líquidas y en barra.', 'Bases y correctores'),
  P('esmaltes', 'los', 'esmaltes', /\b(esmaltes?|barniz(es)?|barnices|pinta ?uñas|gelish)\b/, 'Son cientos de tonos, en acabado brillante, mate y con glitter.', 'Esmaltes'),
  P('uñas', 'los', 'productos para uñas', /\buñas?\b|\b(las|mis|para|mis) unas\b|\bmanicur[ae]\b/, 'Hay esmaltes en cientos de tonos, tratamientos y accesorios de manicure.', 'Esmaltes'),
  P('piel', 'los', 'productos de cuidado de la piel', /(?<!\ben )\bcremas?\b|\b(skin ?care|cuidado (de la piel|facial)|serums?|hidratantes?|limpiador(es)?|mascarillas?|bloqueador(es)?|protector(es)? solar(es)?|tonicos?|desmaquillantes?|agua micelar)\b/, '', 'Cuidado de la piel'),
  P('lentes', 'los', 'lentes de sol', /\b(lentes?|gafas?)\b/, 'Son modelos de temporada, para distintos estilos.'),
  P('aretes', 'los', 'aretes', /\b(aretes?|arracadas?|pendientes)\b/, 'Hay colgantes y de piedra, entre otros.'),
  P('collares', 'los', 'collares', /\b(collar(es)?|cadenas?|gargantillas?|dijes?)\b/),
  P('pulseras', 'las', 'pulseras', /\b(pulseras?|brazaletes?)\b/),
  P('anillos', 'los', 'anillos', /\banillos?\b/),
  P('bisuteria', 'los', 'accesorios de bisutería', /\b(bisuteria|joyeria|joyas?)\b/, 'Hay aretes, collares, pulseras y anillos.'),
  P('donas', 'las', 'donas para el cabello', /\b(donas?|scrunchies?|coleteros?)\b/),
  P('ligas', 'las', 'ligas para el cabello', /\bligas?\b/),
  P('diademas', 'las', 'diademas', /\b(diademas?|balacas?)\b/),
  P('moños', 'los', 'moños para el cabello', /\bmoños?\b/),
  P('pinzas', 'las', 'pinzas y broches para el cabello', /\b(pinzas?|broches?|pasador(es)?|prendedor(es)?|caimanes|ganchitos)\b/),
  P('cosmetiqueras', 'las', 'cosmetiqueras', /\b(cosmetiqueras?|neceser(es)?|estuches?)\b/),
  P('carteras', 'las', 'carteras', /\b(carteras?|monederos?)\b/),
  P('bolsas', 'las', 'bolsas', /\b(bolsas?|bolsos?|mochilas?)\b/),
  P('cabello', 'los', 'accesorios para el cabello', /\b(cabello|pelo|peinados?)\b/, 'Hay donas, ligas, diademas, pinzas, pasadores y moños.'),
  P('accesorios', 'los', 'accesorios', /\baccesorios?\b/, 'Hay lentes de sol, bisutería, carteras, cosmetiqueras y todo para el cabello: donas, ligas, diademas, pinzas y moños.'),
  P('maquillaje', 'los', 'productos de maquillaje', /\b(maquillajes?|cosmeticos?|pinturas?)\b/, 'Hay bases, rubores, labiales, sombras, delineadores, polvos, pestañas postizas, brochas y esponjas.'),
];
const productosEn = (s: string) => {
  let resto = s;
  const v: Producto[] = [];
  for (const p of PRODUCTOS) {
    const x = p.re.exec(resto);
    if (!x) continue;
    v.push(p.hay ? p : { ...p, nombre: x[0].endsWith('s') ? x[0].replace('unas', 'uñas').replace('lampara', 'lámpara') : p.nombre });
    resto = resto.replace(new RegExp(p.re.source, 'g'), (t) => ' '.repeat(t.length));
  }
  // En el orden en que los nombraron.
  v.sort((a, b) => s.search(a.re) - s.search(b.re));
  // «accesorios para el cabello» es una cosa, no dos; «cabello» sobra si ya dijeron «donas para el cabello».
  const general = new Set(['accesorios', 'maquillaje', 'cabello', 'uñas', 'bisuteria']);
  const concretos = v.filter((p) => !general.has(p.id));
  if (concretos.length) return concretos;
  return v.length > 1 ? v.filter((p) => p.id !== 'accesorios') : v;
};

// ——— Productos del panel ———

// Lo que se puso en el panel de demostración: ahí sí hay precio y existencias. En la página de siempre está vacío.
let panel: Ficha[] = [];
export const conocerPanel = (v: Ficha[]) => { panel = v.filter((x) => !x.quitada); };
const conPrecio = (f: Ficha) => `${f.nombre}${f.precio ? ` (${pesos(f.precio)})` : ''}`;
const igual = (a: string, b: string) => a === b || [a, b].some((x, i) => [`${x}s`, `${x}es`].includes(i ? a : b));
/** El producto del panel que nombran: basta con casi todo su nombre («labial mate» para «Labial mate rosa»). */
function puestoEn(s: string) {
  const dichas = s.split(' ');
  return panel.map((f) => {
    const suyas = entender(f.nombre).split(' ').filter((w) => !/^(de|del|para|con|en|la|las|el|los|y|a|al)$/.test(w));
    const n = suyas.filter((w) => dichas.some((x) => igual(x, w))).length;
    return { f, n, va: n > 0 && (n === suyas.length || (n >= 2 && n / suyas.length >= 0.6)) };
  }).filter((x) => x.va).sort((a, b) => b.n - a.n)[0]?.f;
}

const COLORES = /\b(roj[oa]s?|rosas?|rosad[oa]s?|vinos?|nudes?|corales|coral|naranjas?|durazno|moka|cafes?|marron(es)?|negr[oa]s?|blanc[oa]s?|azul(es)?|verdes?|morad[oa]s?|lilas?|fiushas?|fucsias?|amarill[oa]s?|dorad[oa]s?|platead[oa]s?|gris(es)?|beige|pastel|neon|transparentes?|cereza|terracota|bronce)\b/g;
const ACABADOS = /\b(mates?|matte|brillantes?|brillosos?|con brillo|glitter|con glitter|metalic[oa]s?|satinad[oa]s?|cremos[oa]s?|liquid[oa]s?|en barra|en crema|en polvo|en gel|de larga duracion|larga duracion|a prueba de agua|contra agua|waterproof|indelebles?|veganos?|hipoalergenic[oa]s?|sin crueldad|cruelty free|para piel (grasa|seca|mixta|sensible)|grandes?|chic[oa]s?|para niñ[oa]s?|para hombres?|para bebes?|para mujer(es)?|para adult[oa]s?|polarizados?|en plumon|coreanos?|coreanas?|que no se (quiten?|corran?|transfieran?|borren?)|que duren?( mucho)?)\b/g;
const ACENTOS: Record<string, string> = { cafe: 'café', cafes: 'cafés', neon: 'neón', liquido: 'líquido', liquidos: 'líquidos', liquida: 'líquida', liquidas: 'líquidas', metalico: 'metálico', metalicos: 'metálicos', duracion: 'duración', economicos: 'económicos', hipoalergenico: 'hipoalergénico', hipoalergenicos: 'hipoalergénicos', matte: 'mate', plumon: 'plumón' };
const detalleEn = (s: string, q = '') => {
  const t = s.replace(/\b(para el|del) (cabello|pelo)\b/g, ' ');
  const v = [...t.matchAll(COLORES), ...t.matchAll(ACABADOS)].sort((a, b) => a.index - b.index).map((m) => m[0]);
  const unicos = v.filter((x, i) => v.indexOf(x) === i && !v.some((y) => y !== x && y.includes(x)));
  const modelo = q.trim().match(/\s((?:[A-ZÁÉÍÓÚ][\wáéíóúñ’']+)(?:\s[A-Z][\w’']+)*)/)?.[1];
  if (!unicos.length && modelo) return `«${modelo}»`;
  return (unicos.length > 1 ? unicos.map((x) => (x.startsWith('que ') ? `y ${x}` : x)).sort((a, b) => Number(a.startsWith('y ')) - Number(b.startsWith('y '))) : unicos).join(' ').split(' ').map((w) => ACENTOS[w] ?? w).join(' ').trim();
};

const SOBRA = /^(por|favor|porfa|porfavor|gracias|hoy|ahorita|ahora|disponibles?|en|tienda|tienen|tienes|hay|venden|manejan|de|venta|ustedes|ahi|aqui|todavia|y|o|pero|para|la|el|mi)$/;
const OBVIO = /^((de|para) (el |la |los |las |mi )?(maquillaje|maquillarme|maquillar|cabello|pelo|ojos|cara|rostro|mano|labios|uñas|mujer|dama|sol|pestañas|piel|mejillas)|postizas|labiales)$/;
/** Lo que dijeron desde el producto en adelante, con sus palabras: «aretes de plata». `extra` es lo que agrega al nombre. */
function fraseDe(q: string, p: Producto) {
  const w = q.replace(/[«»"¿¡()]/g, '').split(/[?!.,;]|\s(?:y|pero|porque)\s(?=(?:a |qu[eé]|cu[aá]n|c[oó]mo|d[oó]nde|si |hasta|aceptan|hacen|tienen))/i).find((x) => p.re.test(entender(x)))?.trim().split(/\s+/) ?? [];
  for (let i = w.length - 1; i >= 0; i--) {
    const x = p.re.exec(entender(w.slice(i).join(' ')));
    if (x?.index !== 0) continue;
    const v = w.slice(i).map((t, k) => { const c = corrige(plano(t)); return c !== plano(t) ? c : k && /^[A-ZÁÉÍÓÚ]/.test(t) ? t : t.toLowerCase(); });
    const n = x[0].split(' ').length;
    while (v.length > n && SOBRA.test(plano(v[v.length - 1]))) v.pop();
    const extra = v.slice(n).join(' ');
    return OBVIO.test(plano(extra)) || v.length > 12 || /\b(esta|estan|es|son|se me|me (va|van|queda\w*|recom\w*|sirve\w*|pongo|gusta\w*)|te|va|van|(?<!no )se)\b/.test(plano(extra)) ? null : { texto: v.join(' '), extra };
  }
  return null;
}

// ——— Marcas ———

const MARCAS_CONOCIDAS: [RegExp, string][] = ([
  ['maybelline|maybeline|maibelin|meibelin', 'Maybelline'], ['l ?oreal|loreal', 'L’Oréal'], ['revlon', 'Revlon'], ['cover ?girl', 'CoverGirl'], ['mac', 'MAC'], ['nyx', 'NYX'], ['bissu|bisu', 'Bissú'], ['pink ?up', 'Pink Up'],
  ['beauty creations?', 'Beauty Creations'], ['amor us', 'Amor Us'], ['city color', 'City Color'], ['italia deluxe', 'Italia Deluxe'], ['prosa', 'Prosa'], ['saniye', 'Saniye'], ['elf', 'e.l.f.'], ['milani', 'Milani'], ['wet n wild', 'Wet n Wild'],
  ['essence', 'Essence'], ['catrice', 'Catrice'], ['rimmel', 'Rimmel'], ['neutrogena', 'Neutrogena'], ['nivea', 'Nivea'], ['opi', 'OPI'], ['essie', 'Essie'], ['mia secret', 'Mia Secret'], ['ruby rose', 'Ruby Rose'], ['huda( beauty)?', 'Huda Beauty'],
  ['too faced', 'Too Faced'], ['nars', 'NARS'], ['clinique', 'Clinique'], ['dior', 'Dior'], ['chanel', 'Chanel'], ['lancome', 'Lancôme'], ['estee lauder', 'Estée Lauder'], ['avon', 'Avon'], ['natura', 'Natura'], ['mary kay', 'Mary Kay'], ['jafra', 'Jafra'],
  ['yanbal', 'Yanbal'], ['personi', 'Personi'], ['garnier', 'Garnier'], ['cerave', 'CeraVe'], ['fenty( beauty)?', 'Fenty Beauty'], ['rare beauty', 'Rare Beauty'], ['ray ban', 'Ray-Ban'], ['vogue', 'Vogue'], ['sheglam', 'SHEGLAM'], ['yuya', 'Yuya'], ['kleancolor', 'Kleancolor'],
] as [string, string][]).map(([r, n]) => [new RegExp(`\\b(${r})\\b`), n]);
function marcaEn(s: string) {
  for (const c of marcas) for (const m of c.marcas) {
    const n = plano(m.nombre).replace(/[^a-z0-9ñ&]+/g, ' ').trim();
    // Varias son palabras de todos los días («mirada», «blend»): solo cuentan si preguntan por una marca.
    if (new RegExp(`(\\b(productos? de|marcas?|la marca|tienen|manejan|venden|de la|algo de|hay) |^)${n}( en tienda)?$|\\bmarca ${n}\\b`).test(s)) return { nombre: m.nombre, categoria: c.categoria };
  }
  return null;
}
const categoriaMarca = (p?: Producto) => marcas.find((c) => c.categoria === p?.marca);
const avisoMarcas = marcasDeEjemplo ? ' Por ahora es una lista de ejemplo: la definitiva la confirma la tienda.' : '';

// ——— Botones ———

const LLAMAR: Opcion = { texto: 'Llamar a la tienda', href: telefonoLink };
const MAPA: Opcion = { texto: 'Abrir el mapa', href: tienda.mapa };
const FORMULARIO = 'Dejar mi pregunta';
export const INICIO: Opcion[] = ['Encontrar mi base', '¿Qué venden?', '¿Qué labial me queda?', 'Armar un kit', 'Horario y ubicación'];
const PIELES = ['Grasa o con brillo', 'Seca o tirante', 'Mixta (zona T)', 'Normal', 'No sé'];
const VENAS = ['Verdes', 'Azules o moradas', 'De los dos colores', 'No sé'];

// ——— Horario ———

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const deA = (d: number) => { const t = turnoDe(d); return t ? `de ${t.abre} a ${t.cierra}` : ''; };

const e0 = (ahora: Date) => (estadoTienda(ahora).abierto ? 'Ahora está abierto.' : 'Ahora está cerrado.');
function horario(s: string, ahora: Date) {
  const { d } = diaTienda(ahora);
  const confirma = `Confírmalo antes de venir al ${tienda.telefono}.`;
  if (/\b(estaba|estaban|encontre|encontramos|seguia) (todo )?cerrad/.test(s)) return `Qué pena la vuelta. El horario que tengo es ${horarioFrase}, pero puede haber cambios. Antes de volver, llama al ${tienda.telefono}.`;
  const nombrado = s.match(/\b(nochebuena|navidad|fin de año|año nuevo|semana santa|festivos?|puente|24 de diciembre|25 de diciembre|31 de diciembre|1 de enero|primero de enero|dia de reyes)\b/)?.[0]
    ?? (festivo(new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit' }).format(ahora)}-${s.match(/\bel (24|25|31)\b/)?.[1] ?? '15'}T12:00:00-06:00`)) || undefined)?.toLowerCase();
  if (nombrado) return `En días festivos el horario puede cambiar y todavía no tengo el de${/festivo|puente/.test(nombrado) ? ' esas fechas' : /^\d/.test(nombrado) ? `l ${nombrado}` : ` ${nombrado.replace('navidad', 'Navidad').replace('nochebuena', 'Nochebuena').replace('año nuevo', 'Año Nuevo')}`}. ${confirma}`;
  if (/\b(medio ?dia|a comer|corrido)\b/.test(s)) return `El horario que tengo es ${horarioFrase}, sin pausa a mediodía registrada.`;
  const dia = DIAS.findIndex((x) => new RegExp(`\\b${plano(x)}s?\\b`).test(s));
  // «¿A las 7 pm todavía los encuentro?»
  const h = s.match(/\b(?:a|como a|despues de|antes de)? ?las? (\d{1,2})(?: (\d{2}))?(?: (am|pm|a m|p m|de la mañana|de la tarde|de la noche))?\b/) ?? s.match(/\b(\d{1,2})()(?: )?(am|pm)\b/);
  if (h && Number(h[1]) >= 1 && Number(h[1]) <= 23) {
    const n = Number(h[1]), min = Number(h[2] || 0), am = /^a|mañana/.test(h[3] ?? '');
    const pedido = (n < 12 && !am && (h[3] || n < 9) ? n + 12 : n) * 60 + min;
    const pas = /\bpasado mañana\b/.test(s), man = /\bmañana\b/.test(s.replace(/(de|en|por) la mañana/g, ''));
    const que = dia >= 0 ? dia : (d + (pas ? 2 : man ? 1 : 0)) % 7, t = turnoDe(que);
    if (t) {
      const min60 = (x: string) => { const [a, b] = x.split(':').map(Number); return a * 60 + b; };
      const hora = `${Math.floor(pedido / 60)}:${String(pedido % 60).padStart(2, '0')}`, cuando = dia >= 0 ? `El ${DIAS[que]}` : pas ? 'Pasado mañana' : man ? 'Mañana' : 'Hoy';
      const ok = pedido >= min60(t.abre) && pedido < min60(t.cierra);
      return `${cuando} a las ${hora} ${ok ? 'sí está abierto' : pedido < min60(t.abre) ? 'todavía no abrimos' : 'ya está cerrado'}. El horario de ese día es de ${t.abre} a ${t.cierra}.`;
    }
  }
  if (/\b(descans\w*|que dias|todos los dias|diario abren)\b/.test(s)) return `Abrimos todos los días: ${horarioFrase}.`;
  if (/\bfin(es)? de semana\b/.test(s)) return `El sábado abrimos ${deA(6)} y el domingo ${deA(0)}.`;
  const dias = DIAS.map((_, i) => i).filter((i) => new RegExp(`\\b${plano(DIAS[i])}s?\\b`).test(s));
  if (dias.length > 1) return `${mayus(lista(dias.sort((a, b) => (a || 7) - (b || 7)).map((i) => `${DIAS[i]} ${deA(i)}`)))}.`;
  if (/\b(puedo|podemos) (ir|pasar|llegar)\b/.test(s) && dia < 0 && !/\bmañana\b/.test(s)) return `Hoy abrimos ${deA(d)}. ${e0(ahora)}`;
  if (dia >= 0) return `${dia === 0 || dia === 6 ? `Los ${DIAS[dia]}${dia === 0 || dia === 6 ? 's' : ''}` : `Los ${DIAS[dia]}`} abrimos ${deA(dia)}.`;
  if (/\bmañana\b/.test(s) && !/\b(en|por|de) la mañana\b/.test(s)) {
    const f = festivo(new Date(ahora.getTime() + 864e5)), m = (d + 1) % 7;
    return `Mañana es ${DIAS[m]} y normalmente abrimos ${deA(m)}.${f ? ` Pero es ${f} y el horario puede cambiar. ${confirma}` : ''}`;
  }
  const e = estadoTienda(ahora), f = festivo(ahora);
  const hoy = f ? ` Hoy es ${f} y puede cambiar. ${confirma}` : '';
  if (/\b(hoy|ahora|ya|todavia|aun|sigue|siguen|estan abiertos|esta abiert[oa]|abiertos?|abierta|a que hora (cierran|abren)|hasta que hora)\b/.test(s)) {
    const t = e.abierto ? `Ahora está abierto y cerramos a las ${e.hora}.` : `Ahora está cerrado. Abrimos ${e.cuando} a las ${e.hora}.`;
    const general = /\ba que hora|hasta que hora\b/.test(s) && !/\b(hoy|ahora)\b/.test(s) ? ` El horario es ${horarioFrase}.` : '';
    return (/\b(a que hora|hasta que hora)\b/.test(s) ? t.replace('Ahora está abierto y cerramos', 'Hoy cerramos') : t) + general + hoy;
  }
  return `Abrimos ${horarioFrase}.${e.abierto ? ` Ahora está abierto.` : ''}${hoy}`;
}

// ——— Consejos ———

const SUBTONO: Record<Subtono, { base: string; labial: string }> = {
  calido: { base: 'Busca bases con subtono dorado o amarillo.', labial: 'Con subtono cálido te favorecen el coral, el naranja, el rojo ladrillo y los nude durazno.' },
  frio: { base: 'Busca bases con subtono rosado.', labial: 'Con subtono frío te favorecen el cereza, el rosa, el vino y los nude rosados.' },
  neutro: { base: 'Busca bases de subtono neutro, ni muy rosadas ni muy amarillas.', labial: 'Con subtono neutro te queda casi todo; el rosa palo y el rojo clásico son una apuesta segura.' },
};
const TEZ: [RegExp, string][] = [
  [/\b(moren[ao]|morenita|trigueñ[ao]|bronceada|canela)\b/, 'En piel morena lucen mucho el vino, el cereza, el ladrillo y los nude caramelo.'],
  [/\b(oscur[ao]|negr[ao] de piel|piel negra)\b/, 'En piel oscura lucen mucho el vino, el ciruela, el rojo intenso y los nude café.'],
  [/\b(clar[ao]|blanc[ao]|palid[ao]|guer[ao]|guerit[ao])\b/, 'En piel clara lucen mucho el rosa, el coral, el durazno y el cereza.'],
  [/\b(apiñonad[ao]|media|medio)\b/, 'En piel apiñonada lucen mucho el coral, el rosa palo y el rojo clásico.'],
];
const OCASIONES: [RegExp, string][] = [
  [/\b(look|maquill\w*|arregl\w*)\b.*\b(navidad|nochebuena|fin de año|año nuevo)\b/, 'fiesta'],
  [/\b(regal\w*|cumpleaños|dia de (las|la) madres?|10 de mayo|diez de mayo|dia del amor|navidad|navideñ\w*|reyes|14 de febrero|san valentin|intercambio|aguinaldo|obsequio)\b/, 'regalo'],
  [/\b(fiestas?|bodas?|casar(me)?|me caso|graduacion(es)?|xv|quinceañera|quince años|antro|noche|posada|eventos?|salir)\b/, 'fiesta'],
  [/\b(oficina|trabajo|entrevista|junta)\b/, 'oficina'],
  [/\b(diario|escuela|uni|universidad|prepa|secundaria|natural|basico|empezar|empezando|principiante|primera vez)\b/, 'diario'],
];
const ocasionEn = (s: string) => kits.find((k) => k.id === OCASIONES.find(([r]) => r.test(s))?.[1]);
const RUBOR_TEZ = ['terracota, el ciruela y el durazno intenso', 'ciruela, el vino y el terracota', 'rosa y el durazno claro', 'durazno, el coral y el rosa medio'];
const OJOS: [RegExp, string][] = [
  [/\bojos (color )?(cafes?|marrones|miel)\b/, 'Con ojos cafés lucen el bronce, el dorado, el ciruela y el azul.'],
  [/\bojos (color )?verdes?\b/, 'Con ojos verdes lucen el vino, el ciruela y el cobre.'],
  [/\bojos (color )?azules?\b/, 'Con ojos azules lucen el durazno, el cobre y los cafés.'],
  [/\bojos (color )?(negros?|oscuros?)\b/, 'Con ojos negros luce casi todo; el plateado y el morado resaltan mucho.'],
];
/** Qué es, cómo se usa y cómo elegir cada producto. */
const SABER: Record<string, { que: string; como?: string; elige?: string }> = {
  bases: { que: 'La base empareja el tono de toda la cara.', como: 'Pon poca en el centro de la cara y difumina hacia afuera con esponja húmeda o brocha. Baja un poco al cuello y agrega otra capa solo donde haga falta.' },
  correctores: { que: 'El corrector cubre zonas pequeñas, como ojeras y manchas.', como: 'Pon el corrector después de la base, a toques y sin tallar. Para ojeras, usa uno apenas más claro que tu base.', elige: 'Para ojeras, uno ligero y apenas más claro que tu base; para manchas o granitos, uno más cubriente y de tu mismo tono.' },
  primers: { que: 'El primer va antes de la base: alisa la piel y ayuda a que el maquillaje dure.', como: 'Después de la crema y antes de la base, pon una capa delgada en nariz, frente y mejillas.', elige: 'Matificante si tu piel brilla; hidratante si es seca.' },
  polvos: { que: 'El polvo fija la base y quita el brillo.', como: 'Con brocha grande, sacude el exceso y presiona en frente, nariz y barbilla.', elige: 'Suelto para fijar en casa y compacto para retocar fuera. El traslúcido no cambia el tono de tu base.' },
  rubores: { que: 'El rubor les da color a las mejillas.', elige: 'En polvo dura más si tu piel es grasa; en crema luce mejor si es seca. De color: rosa o durazno en piel clara, coral en piel media, y terracota o ciruela en piel morena.' },
  iluminadores: { que: 'El iluminador les da luz a los puntos altos de la cara.', como: 'Pon poquito en los pómulos, el puente de la nariz y el arco del labio.', elige: 'Champaña en piel clara y dorado en piel media o morena.' },
  sombras: { que: 'Las sombras dan color y profundidad a los párpados.', como: 'Un tono claro en todo el párpado, uno medio en el pliegue y el oscuro en la orilla de afuera. Difumina entre cada uno.', elige: 'Para empezar, una paleta nude con tonos mate y uno o dos con brillo.' },
  delineadores: { que: 'El delineador marca la línea de las pestañas.', elige: 'En plumón, para trazos finos; en lápiz, para un look suave; en gel, para líneas intensas.' },
  mascara: { que: 'La máscara les da color, largo y volumen a las pestañas.', como: 'Empieza en la raíz, mueve el cepillo en zigzag y sube. Dos capas delgadas se ven mejor que una gruesa.', elige: 'Depende de lo que busques: a prueba de agua si te lloran los ojos o hace calor, cepillo delgado para alargar y grueso para dar volumen.' },
  labiales: { que: 'El labial da color a los labios: mate dura más y cremoso hidrata más.', como: 'Hidrata tus labios, delinea el borde, rellena del centro hacia afuera y quita el exceso con un pañuelo.' },
  pestañas: { que: 'Las pestañas postizas dan largo y volumen al momento, y se quitan al final del día.', elige: 'Para diario, unas cortas y ligeras; para fiesta, más tupidas.' },
  brochas: { que: 'La grande y esponjada es para polvo; la mediana o en ángulo, para rubor; la plana y firme, para base; las chicas, para sombras.', como: 'Toma poco producto, sacude el exceso y difumina con movimientos cortos.', elige: 'Para empezar bastan cuatro: una para polvo, una para rubor, una para base y una para difuminar sombras.' },
  esponjas: { que: 'La esponja difumina la base y el corrector con un acabado natural.', como: 'Mójala, exprímela bien y da toquecitos; no la arrastres.' },
  esmaltes: { que: 'El esmalte da color y brillo a las uñas.' },
  piel: { que: 'Lo básico para cuidar tu piel son tres cosas: limpiador, crema y protector solar.', como: 'De día: limpia, hidrata y pon protector solar. De noche: desmaquilla, limpia e hidrata.', elige: 'Ligero o en gel si tu piel es grasa; más cremoso si es seca.' },
  lentes: { que: 'Los lentes de sol cuidan tus ojos y completan el look.', elige: 'Si tu rostro es redondo, busca armazones angulares; si es cuadrado, redondeados; si es ovalado, te quedan casi todos.' },
  aretes: { que: 'Los aretes enmarcan la cara y completan el look.', elige: 'Los largos estilizan un rostro redondo; los redondeados suavizan uno cuadrado.' },
};
/** Orden en que se aplican. */
const UNO: Record<string, string> = { piel: 'la crema', primers: 'el primer', bases: 'la base', correctores: 'el corrector', polvos: 'el polvo', rubores: 'el rubor', iluminadores: 'el iluminador', cejas: 'las cejas', sombras: 'las sombras', delineadores: 'el delineador', mascara: 'la máscara de pestañas', pestañas: 'las pestañas postizas', labiales: 'el labial' };
const ORDEN = ['piel', 'primers', 'bases', 'correctores', 'polvos', 'rubores', 'iluminadores', 'cejas', 'sombras', 'delineadores', 'mascara', 'pestañas', 'labiales'];
const ROPA: [RegExp, string][] = [
  [/\broj[oa]\b/, 'Con rojo: labial del mismo rojo o un nude, y ojos sencillos. En uñas, rojo igual o nude.'],
  [/\bverdes?\b/, 'Con verde lucen el vino, el rojo ladrillo y los nude. En uñas, nude, dorado o vino.'],
  [/\bnegr[oa]\b/, 'Con negro va todo: rojo o vino si quieres resaltar, nude si llevas los ojos cargados. En uñas, rojo, vino o plateado.'],
  [/\bazul(es)?\b/, 'Con azul lucen el rosa, el cereza y los nude rosados. En uñas, plateado, nude o rojo.'],
  [/\b(rosa|fiusha|fucsia)\b/, 'Con rosa: labial rosa un tono más suave o un nude. En uñas, nude, blanco o rosa claro.'],
  [/\b(blanc[oa]|beige)\b/, 'Con blanco o beige lucen el coral, el rojo y el durazno. En uñas, el tono que más te guste.'],
  [/\b(amarill[oa]|dorad[oa]|naranja)\b/, 'Con amarillo, naranja o dorado lucen el coral, el durazno y el nude cálido. En uñas, nude o coral.'],
  [/\b(morad[oa]|lila)\b/, 'Con morado lucen el ciruela, el rosa y los nude rosados. En uñas, lila, plateado o nude.'],
];
const LABIAL_OCASION: Record<string, string> = {
  fiesta: 'Para un evento conviene uno de larga duración. Rojo o vino si quieres que resalte; rosa o nude rosado si llevas los ojos cargados.',
  oficina: 'Para la oficina, un rosado o un nude un poco más intenso que tus labios.',
  diario: 'Para diario, un nude rosado o un bálsamo con color: se retoca sin espejo.',
};
const CUIDADOS: [RegExp, string][] = [
  [/\bbase\b.*\b(naranja|anaranjad\w*|amarill\w*|se oxida)\b/, 'Si se ve naranja, el subtono es muy cálido para ti o la base se oxida. Prueba una de subtono neutro o rosado y espera diez minutos antes de decidir: algunas cambian de color al secar.'],
  [/\bbase\b.*\b(muy |mas )?(blanc\w*|clara|gris|ceniz\w*|fantasma|rosad\w*)\b/, 'Si te ves blanca o grisácea, la base es más clara que tu piel o el subtono es muy rosado. Busca medio tono más y pruébala en la mandíbula con luz natural.'],
  [/\bbase\b.*\b(oscura|cafe|manchada|mascara|parches|pesada)\b/, 'Prueba medio tono más claro, pon menos cantidad y difumínala con esponja húmeda hacia el cuello, para que no se note el corte.'],
  [/\b(moreton(es)?|moretes?|tatuajes?|ojeras (muy )?(marcadas|moradas|oscuras))\b/, 'Primero un corrector durazno o naranja, que apaga lo morado; encima, corrector de tu tono a toques, y polvo para fijarlo.'],
  [/\b(piel|cutis|cara) (es |muy |la tengo |algo )*(sensible|delicad[ao])\b/, 'Con piel sensible busca productos sin perfume y prueba primero en una zona pequeña, como detrás de la oreja. Si te arde o se enrojece, no lo uses. Los ingredientes vienen en cada empaque.'],
  [/\blabios\b.*\b(sec[oa]s?|resec\w*|partidos?|agrietad\w*|cuarte\w*)\b/, 'Hidrata antes de pintarlos y espera unos minutos. Elige un labial cremoso o satinado; el mate marca más la resequedad.'],
  [/\b(mas joven|rejuvene\w*|arrugas|lineas de expresion|piel madura|patas de gallo)\b/, 'Menos es más: hidrata bien, usa una base ligera y poco polvo, porque el exceso marca las líneas. Un rubor durazno o rosa, puesto hacia la sien, levanta la cara.'],
  [/\b(manchas|paño|melasma|cicatri\w*)\b/, 'Para disimularlas, pon base ligera y encima corrector cubriente solo donde haga falta, a toques. El protector solar diario evita que se oscurezcan más.'],
];
const TRUCOS: [RegExp, string][] = [
  [/\b(caducan?|vencen?|se echa a perder)\b|^(?=.*\bdura\w*\b)(?=.*\babiert[oa]s?\b)/, 'Ya abiertos: máscara y delineador líquido, de 3 a 6 meses; base y corrector, alrededor de un año; labiales, de uno a dos; polvos y sombras, unos dos. En el empaque viene un frasquito con el número de meses. Si cambia de olor o textura, tíralo.'],
  [/^(?=.*\b(tarda\w*|secar|seque|secado)\b)(?=.*\b(esmalte|uñas|unas|barniz)\b)/, 'Con capas delgadas, unos 10 minutos para tocar sin marcarlo y de una a dos horas para que endurezca bien. Espera un par de minutos entre capa y capa.'],
  [/\b(ahumad\w*|smokey|smoky)\b/, 'Pon un tono medio en el pliegue, uno oscuro pegado a las pestañas y difumina hacia arriba hasta que no se note el corte. Repite abajo con poquito, delinea y termina con máscara. Haz los ojos antes que la base, por si cae sombra.'],
  [/^(?=.*\b(frances|francesa|french)\b)(?=.*\b(uñas|unas|hago|hacer|como)\b)/, 'Pon base transparente y una capa rosa o nude; deja secar. Dibuja la punta con esmalte blanco y pincel delgado, o con una guía adhesiva, y termina con brillo.'],
  [/\briz(o|a|ar|arme|arlas|adas?)\b/, 'Con el rizador, antes de la máscara: aprieta suave en la raíz unos segundos, luego a la mitad, y suelta sin jalar. Nunca lo uses con la máscara ya puesta.'],
  [/^(?=.*\b(lentes|gafas)\b)(?=.*\b(protegen?|uv|uv400|filtro|proteccion)\b)/, 'Revisa que la etiqueta diga UV400 o 100 % UV: lo oscuro del cristal no es lo que protege. Si no la trae, pregúntalo en la tienda antes de comprar.'],
  [/^(?=.*\b(quit\w*|remov\w*|retir\w*)\b)(?=.*\b(gel|gelish|acrilic\w*|semipermanente)\b)/, 'El de gel no sale con un quitaesmalte normal: lima el brillo, pon algodón con acetona envuelto en aluminio de 10 a 15 minutos y empuja con palito, sin arrancarlo. Si no afloja, mejor que te lo retiren en un salón de uñas.'],
  [/^(?=.*\b(uñas|unas)\b)(?=.*\b(rompe\w*|quiebra\w*|debil\w*|crec\w*|fuertes?|fortalec\w*|amarill\w* de)\b)/, 'Tráelas cortas unas semanas, lima en un solo sentido y pon crema en manos y cutícula. Entre esmalte y esmalte dales días de descanso, y usa siempre una base antes del color. En la tienda hay tratamientos para uñas.'],
  [/^(?=.*\blabios\b)(?=.*\b(delgados?|finos?|chicos?|pequeños?|gruesos?|carnosos?|volumen|grandes?)\b)/, 'Para que se vean más gruesos: delinea apenas por fuera del borde natural, usa un tono claro o cremoso en vez de uno oscuro mate y pon un toque de brillo al centro.'],
  [/^(?=.*\bojos\b)(?=.*\b(pequeños?|chicos?|chiquitos?|grandes?|caidos?|rasgados?|encapotad\w*)\b)/, 'Para que se vean más grandes: sombra clara en el párpado y el lagrimal, un tono medio apenas arriba del pliegue, delineado delgado solo en la mitad de afuera y pestañas bien rizadas.'],
  [/^(?=.*\b(quit\w*|desmaquill\w*|remuev\w*|remover)\b)(?=.*\b(esmalte|uñas)\b)/, 'Con quitaesmalte y algodón: déjalo unos segundos sobre la uña y desliza, sin tallar. Después pon aceite o crema en la cutícula.'],
  [/^(?=.*\b(quit\w*|desmaquill\w*|remuev\w*|remover)\b)(?=.*\b(rimel|maquillaje|pestañas|labial|ojos|sombras?|delineador|base)\b)(?!.*\bno se quit)/, 'Con desmaquillante o agua micelar en un algodón: déjalo unos segundos y desliza sin tallar, sobre todo en los ojos. Después lava tu cara e hidrata.'],
  [/^(?=.*\b(para que (sirven?|se usan?|es)|cual (uso|sirve)|tipos?|diferencia)\b)(?=.*\b(brochas?|pincel(es)?)\b)/, 'La grande y esponjada es para polvo; la mediana o en ángulo, para rubor; la plana y firme, para base; las chicas, para sombras: una suave para difuminar y una plana para poner color.'],
  [/\b(pestañas).*\b(pon\w*|coloc\w*|peg\w*|aplic\w*|us\w*)\b|\b(pon\w*|coloc\w*|peg\w*|aplic\w*)\b.*\bpestañas\b/, 'Mide la pestaña sobre tu ojo y recorta el sobrante. Pon una línea delgada de pegamento, espera medio minuto a que se sienta pegajoso y colócala desde el centro hacia las orillas.'],
  [/^(?=.*\b(esmaltes?|uñas|unas|barniz)\b)(?=.*\b(dure|duren|durar|dura|descarapel\w*|sec(a|ar|an|que)|aplic\w*|pint\w*)\b)/, 'Para que el esmalte dure: limpia la uña con quitaesmalte, pon una base transparente, dos capas delgadas de color y un brillo al final. Deja secar bien entre capas.'],
  [/^(?=.*\b(delineador|rimel)\b)(?=.*\b(dure|duren|corr(a|e|er|erse)|manch\w*|transfier\w*)\b)/, 'Para que no se corra: párpado limpio y sin crema, un poco de polvo o sombra antes, y al final sella la línea con sombra del mismo color. Si te lloran los ojos, busca uno a prueba de agua.'],
  [/^(?=.*\b(maquillaje|base|labial|sombras?)\b)(?=.*\b(dure|duren|durar|dura|corr(a|e|er|erse)|cuarte\w*|transfier\w*)\b)/, 'Para que dure más: hidrata, usa primer, pon capas delgadas y sella con polvo solo donde brillas. En labios, delinea, aplica, quita el exceso con un pañuelo y repite.'],
  [/\b(limpi\w*|lav\w*)\b.*\b(brochas?|esponjas?|pincel(es)?)\b/, 'Lávalas una vez por semana con agua tibia y jabón suave, enjuaga hasta que salga limpia el agua y déjalas secar acostadas, sin mojar el mango.'],
  [/\b(no se maquillarme|por donde empiezo|como empiezo|aprender a maquillarme)\b|\b(orden|primero|pasos?)\b.*\b(maquill\w*|aplic\w*|pon\w*|va|empezar)\b|\bcomo (me )?maquill\w*\b/, 'Un orden que funciona: crema, primer, base, corrector, polvo, rubor, cejas, sombras, delineador, máscara de pestañas y al final el labial.'],
  [/\bdelinea(r|rme|do)\b|\b(aplic\w*|pon\w*)\b.*\bdelineador\b/, 'Apoya el codo, haz puntitos pegados a las pestañas y únelos con trazos cortos. Empieza delgado: siempre puedes engrosar la línea.'],
];

// ——— Preguntas de la tienda ———

const sinDato = (tema: string) => `No tengo confirmado ${tema}, y prefiero no inventarte. Te lo dicen en el ${tienda.telefono}.`;
interface Tema { id: string; re: RegExp; no?: RegExp; /** Calla estos temas si también coinciden. */ tapa?: string[]; di: (s: string, ahora: Date) => string; botones?: Opcion[] }
const TEMAS: Tema[] = [
  { id: 'persona', re: /\b(hablar|comunicarme|chatear) con (una |un |la |el |alguna )?(persona|alguien|humano|dueña|encargada|asesora?|vendedora?)\b|\bpersona real\b|\b(pasame|comunicame|transfiereme|quiero|necesito|hay) (con )?(un |una |la |el )?(asesora?|persona|humano|ejecutiv[oa]|encargad[oa]|dueñ[oa]|gerente)\b|\bme (atienda|conteste) alguien\b/, tapa: ['contacto'], di: (_s, a) => { const e = estadoTienda(a); return `Claro. Llama al ${tienda.telefono}${e.abierto ? `; están abiertos hasta las ${e.hora}` : `; abren ${e.cuando} a las ${e.hora}`}. También puedes dejar tu pregunta en el formulario.`; }, botones: [LLAMAR, FORMULARIO] },
  { id: 'robot', re: /\bquien te (hizo|creo|programo)\b|\b(eres|soy|hablo con) (un |una )?(robot|bot|maquina|ia|inteligencia artificial|persona|humana?|real|de verdad)\b|\bcuantos años tienes\b|\bquien eres\b|\bcomo te llamas\b/, di: () => `Soy Gulu, la asesora virtual de ${tienda.marca}. No soy una persona: contesto con los datos de la tienda, y lo que no sé te digo dónde confirmarlo.` },
  { id: 'estacionamiento', re: /\b(estacionamiento|estacionar\w*|valet|baños?|elevador|silla de ruedas|mascotas?|perros?|wifi|cajero)\b/, tapa: ['ubicacion', 'pago'], di: (s) => `Estamos dentro de Plaza Fiesta Arboledas. ${sinDato(/estaciona|valet/.test(s) ? 'cómo es el estacionamiento' : /baño/.test(s) ? 'lo de los baños' : 'si hay ese servicio')}`, botones: [LLAMAR, MAPA] },
  { id: 'envios', re: /\b(envios?|envian|enviar|mandan|a domicilio|entregan?|entregas?|paqueteria|rappi|uber (eats|flash)|(por|en) (uber|didi)|en linea|por internet|online|mercado libre|amazon|tienda virtual|carrito)\b/, tapa: ['precio', 'contacto', 'ubicacion', 'disponible'], di: () => `Desde esta página no hay compras en línea: la venta es en la tienda. Si necesitas envío, pregúntalo en el ${tienda.telefono}, porque no lo tengo confirmado.`, botones: [LLAMAR, 'Horario y ubicación'] },
  { id: 'apartado', re: /\b(apart(an|ar|ado|ados|en|arme|arlo)|reserv\w+|pedidos?|encargar|encargo|sobre pedido|recoger(lo|la)?|recojo|guard(an|arme|armelo|enme|enmelo))\b/, tapa: ['precio', 'disponible', 'lista'], di: () => `Los apartados y pedidos especiales se ven directo con la tienda, en el ${tienda.telefono}. También puedes dejar escrito qué buscas en el formulario.`, botones: [LLAMAR, FORMULARIO] },
  { id: 'mayoreo', re: /\b(mayoreo|mayorista|por mayor|revender|revendo|reventa|por docena|caja completa|pedido grande|para mi (negocio|salon|estetica|tienda|puesto))\b/, tapa: ['precio', 'disponible', 'promociones', 'apartado', 'servicios'], di: () => sinDato('si hay precio de mayoreo'), botones: [LLAMAR, FORMULARIO] },
  { id: 'promociones', re: /\b(promocion(es)?|promos?|descuentos?|ofertas?|rebajas?|2x1|liquidacion|cupon(es)?|puntos|monedero electronico|buen fin)\b/, tapa: ['precio', 'horario', 'disponible', 'pago'], di: () => sinDato('qué promociones hay hoy'), botones: [LLAMAR, '¿Qué venden?'] },
  { id: 'cambios', re: /\b(cambios?|cambiar(lo|la)?|devolucion(es)?|devolver(lo|la)?|regresar(lo|la|los)|(puedo|se puede) regresar|reembolso|garantia)\b|\b(roto|rota|dañad[oa]|quebrad[oa]|vencid[oa]|mal estado|defectuos[oa]|salio mal[oa]?)\b/, tapa: ['precio'], di: (s) => /\b(compre|vendieron|rot[oa]|dañad|quebrad|vencid|mal estado|defect|salio)/.test(s) ? `Llama al ${tienda.telefono} o lleva el producto con tu ticket para que lo revisen. Las condiciones de cambio no las tengo aquí.` : `${sinDato('cómo son los cambios')} Conviene guardar tu ticket y preguntarlo al pagar.`, botones: [LLAMAR] },
  { id: 'factura', re: /\b(factura|facturan|facturar|facturacion|rfc)\b/, tapa: ['pago'], di: () => sinDato('si facturan'), botones: [LLAMAR] },
  { id: 'empleo', re: /\b(vacantes?|empleo|contratan|contratando|solicitan personal|curriculum|cv|trabajar (con ustedes|ahi|en la tienda|en guluma))\b/, di: () => `No tengo información de vacantes. Lo mejor es preguntar en la tienda o en el ${tienda.telefono}.`, botones: [LLAMAR, MAPA] },
  { id: 'servicios', re: /\b(maquillistas?|me (maquill\w+|pueden maquillar|peinan)|maquillan|servicio de (maquillaje|uñas|unas)|citas?|agendar|clases?|cursos?|talleres|automaquillaje|enseñan|depila\w*|cortan|peinan|faciales|masajes?|perforacion(es)?|ponen (uñas|unas|pestañas)|(hacen|pintan) (las )?(uñas|unas)|servicios|salon|estetica)\b/, no: /\bclase de (producto|labial|base)/, tapa: ['disponible', 'precio', 'horario'], di: (s) => `${/uñas|unas/.test(s) ? 'No aplicamos uñas: somos tienda.' : /clase|curso|taller|enseñan/.test(s) ? 'No damos clases: somos tienda.' : `No damos ese servicio: ${tienda.marca} es una tienda de cosméticos y accesorios.`} Lo que sí hacemos es ayudarte a elegir los productos para lograr el look.`, botones: ['Armar un kit', '¿Qué venden?'] },
  { id: 'envoltura', re: /\b(envoltura|envuelven|envolver|papel de regalo|caja de regalo)\b/, di: () => sinDato('si envuelven para regalo'), botones: [LLAMAR, 'Para regalar'] },
  { id: 'tarjeta-regalo', re: /\b(tarjetas? de regalo|gift ?card|certificados? de regalo)\b/, tapa: ['pago'], di: () => sinDato('si hay tarjetas de regalo'), botones: [LLAMAR, 'Para regalar'] },
  { id: 'probar', re: /\b(probador(es)?|probar(me|lo|los|la|las)?|tester(s)?|muestras?|me lo pruebo)\b/, tapa: ['disponible'], di: () => 'Pregunta en la tienda si hay probador de ese producto; no lo tengo confirmado. Si vas a elegir una base, ven sin maquillaje y mira el tono con luz natural.', botones: ['Horario y ubicación', 'Encontrar mi base'] },
  { id: 'novedades', re: /\b(cosas nuevas|lo nuevo|nuevos productos|novedades|lo mas nuevo|recien llegad\w*|que ha llegado|que (les )?llego|nueva coleccion|temporada)\b/, di: () => { const v = panel.filter((f) => f.nuevo && !f.agotado).slice(0, 4); return v.length ? `Acaba de llegar: ${lista(v.map(conPrecio))}. Lo ves en el catálogo de esta página.` : `El surtido cambia seguido y lo más nuevo se ve en la tienda; aquí todavía no tengo la lista. Pregunta qué acaba de llegar en el ${tienda.telefono}.`; }, botones: [LLAMAR, '¿Qué venden?', 'Horario y ubicación'] },
  { id: 'atencion', re: /\b(me (atienda|atienden|ayudan|asesoran|orientan)|la señora|quien (me )?atiende)\b/, no: /\brecomiend/, tapa: ['persona', 'historia', 'horario'], di: () => `En la tienda te atiende el equipo de ${tienda.marca} y te ayuda a elegir. Si buscas a alguien en especial, llama antes al ${tienda.telefono}.`, botones: [LLAMAR, 'Horario y ubicación'] },
  { id: 'original', re: /\b(originales?|piratas?|clones?|imitacion(es)?|replicas?|caducidad|caducan|caducados?|registro sanitario|cofepris|calidad|vegan[oa]s?|cruelty free|sin crueldad|hipoalergenic[oa]s?|ingredientes)\b/, di: (s) => /calidad/.test(s) ? 'Depende de la marca, y manejamos varias. En la tienda te explican la diferencia entre una y otra.' : /vegan|cruel|hipoal|ingred/.test(s) ? 'Eso depende de cada marca y viene en el empaque. Dinos en la tienda que lo buscas así y te enseñan qué opciones hay.' : 'Puedes revisar el empaque, la caducidad y el lote de cada producto en la tienda antes de comprar. Si te interesa una marca en especial, pregunta por ella.', botones: ['¿Qué marcas tienen?', LLAMAR] },
  { id: 'niños', re: /\b(ir|llevar|entrar|pasar) (con|a) (mis? |los )?(niñ[oa]s?|bebes?|hij[oa]s?|carriola)\b/, di: () => 'Claro, estamos dentro de una plaza comercial.', botones: [MAPA, 'Horario y ubicación'] },
  { id: 'mas-vendido', re: /\b(mas vendid[oa]s?|se vende mas|producto estrella|mas popular(es)?|favorito de|mas pedid[oa]s?|esta de moda|estan de moda|tendencias?)\b/, di: () => `Ese dato no lo tengo. En la tienda te dicen qué se está llevando más; yo te puedo ayudar a elegir según tu tono o la ocasión.`, botones: ['Encontrar mi base', '¿Qué labial me queda?', 'Armar un kit'] },
  { id: 'cita', re: /\b(necesito|hago|se necesita|con|ocupo|hay que (hacer|sacar)) (una )?cita\b/, tapa: ['servicios'], di: () => `No necesitas cita: ${tienda.marca} es una tienda, pasa cuando gustes. Abrimos ${horarioFrase}.`, botones: [MAPA, '¿Qué venden?'] },
  { id: 'proveedor', re: /\b(proveedor(es|a)?|distribuidor(es|a)?|representante|ofrecerles|les ofrezco)\b/, tapa: ['persona', 'contacto'], di: () => `Para temas de proveedores habla directo con la tienda: ${tienda.telefono} o ${tienda.email}.`, botones: [LLAMAR] },
  { id: 'fabrican', re: /\b(fabrican|fabricantes?|hacen ustedes|marca propia|son de ustedes)\b/, di: () => 'No fabricamos: somos una tienda multimarca. Reunimos productos de varias marcas en un solo lugar.', botones: ['¿Qué marcas tienen?', '¿Qué venden?'] },
  { id: 'aviso', re: /\b(avis(an|en|arme|enme|ame)|notifi\w*|cuando (les )?(lleg\w*|resurt\w*|vuelv\w*)|resurten)\b/, tapa: ['novedades'], di: () => `No tengo fechas de resurtido. Deja en el formulario qué buscas y tu teléfono, o pregunta en el ${tienda.telefono}.`, botones: [FORMULARIO, LLAMAR] },
  { id: 'foto', re: /\b(fotos?|selfie|imagen|camara)\b/, no: /\b(para|en) (las )?fotos\b/, di: () => 'No puedo ver ni recibir fotos; solo platico por texto. En el catálogo de la página hay imágenes de los productos, y tu tono lo buscamos con dos preguntas.', botones: ['Encontrar mi base', '¿Qué venden?'] },
  { id: 'falla', re: /\b(no (carga|abre|funciona|sirve|me deja|puedo entrar)|se traba|error|falla) ?(la |el |esta )?(pagina|sitio|boton|formulario)?\b|\b(pagina|sitio|boton|formulario) no (carga|abre|funciona|sirve)\b/, tapa: ['horario', 'lista'], di: () => `Perdona la molestia. Vuelve a cargar la página; si sigue igual, pregunta directo en el ${tienda.telefono}.`, botones: [LLAMAR, ...INICIO.slice(1, 3)] },
  { id: 'redes', re: /\b(instagram|insta|facebook|face|tiktok|redes( sociales)?)\b/, di: () => `Todavía no tengo confirmadas las redes de la tienda. Puedes llamar al ${tienda.telefono} o escribir a ${tienda.email}.`, botones: [LLAMAR, FORMULARIO] },
  { id: 'opiniones', re: /\b(opinion(es)?|reseñas?|resenas?|calificacion|es buena la tienda|confiables?|(buen|mal) servicio|buena atencion|atienden bien)\b/, di: () => `En Google tenemos ${tienda.google.calificacion} de 5 con ${tienda.google.resenas} reseñas. Destacan la atención, lo surtido y los precios accesibles.`, botones: [MAPA, '¿Qué venden?'] },
  { id: 'historia', re: /\b(cuantos años (tienen|llevan)|desde cuando|antiguedad|quienes son|quien es la dueña|quien atiende)\b/, di: () => `${tienda.nombre} lleva ${tienda.anios} años vendiendo cosméticos y accesorios en Guadalajara. Es una tienda multimarca: aquí encuentras varias marcas en un solo lugar.`, botones: ['¿Qué venden?', 'Horario y ubicación'] },
  { id: 'lista', re: /\b(mi lista|la lista|favoritos|guardar (un )?(productos?|mis)|(como|donde) (se )?guard\w+|corazon|corazones)\b/, di: () => 'Toca el corazón de un producto del catálogo y se guarda en «Mi lista», arriba de la página. Luego la enseñas en la tienda o te la mandas por WhatsApp.' },
  { id: 'pago', re: /\b(pagos?|pagar|tarjetas?|efectivo|debito|credito|amex|american express|visa|mastercard|terminal|transferencias?|spei|meses sin intereses|msi|a meses|mercado pago|paypal|vales|dolares)\b/, di: (s) => {
    if (/\b(amex|american express)\b/.test(s)) return 'American Express no se acepta. Sí puedes pagar en efectivo o con otras tarjetas de débito y crédito.';
    if (/\b(transferencias?|spei|meses|msi|mercado pago|paypal|vales|dolares)\b/.test(s)) return `Aceptamos ${pagoFrase}. ${/meses|msi/.test(s) ? 'Los meses sin intereses' : 'Otras formas de pago'} no las tengo confirmadas; pregúntalo antes en el ${tienda.telefono}.`.replace('intereses no las tengo confirmadas', 'intereses no los tengo confirmados');
    if (/\b(comision|cargo extra|cobran (mas|extra))\b/.test(s)) return `Aceptamos ${pagoFrase}. No tengo registrada una comisión, pero confírmalo al pagar.`;
    return `Aceptamos ${pagoFrase}.`;
  }, botones: ['Horario y ubicación'] },
  { id: 'ubicacion', re: /\b(donde (estan|se encuentran|se ubican|es|quedan?|los encuentro|esta la tienda|mero)|ubicacion|ubicados?|direccion|domicilio|como (llego|llegar|le hago para llegar)|por donde|mapa|sucursal(es)?|en que (parte|plaza|zona|local|colonia)|cerca|lejos|rumbo|colonia|codigo postal|(para el|pedir) uber|planta (alta|baja)|que piso|que (camion|ruta|transporte)|(cual es el|numero de) local|donde (la|lo|las|los|puedo) (compro|consigo|encuentro|venden|comprar\w*)|zapopan|tlaquepaque|tonala|tlajomulco|guadalajara|cdmx|monterrey|otra tienda|plaza)\b/, no: /\b(por donde|como) (empiezo|empezar|inicio)\b/, di: (s) => `${/sucursal|otra tienda/.test(s) ? 'La tienda que tengo registrada es una: estamos' : /zapopan|tlaque|tonala|tlajo|cdmx|monterrey/.test(s) ? 'La tienda está en Guadalajara:' : 'Estamos'} en ${tienda.plaza}, en ${tienda.direccionCorta}. ${/\b(cerca|lejos|rumbo|camion|metro|macro|tren|coche|carro|ruta|transporte)\b/.test(s) ? 'En el mapa puedes ver la ruta y el tiempo desde donde estés.' : 'Busca el letrero plateado en la zona D.'}`, botones: [MAPA] },
  { id: 'horario', re: /\b(horarios?|a que horas?|hasta que horas?|que horas?|abren|abre|abrir|cerrar|abriran|(puedo|podemos) (ir|pasar) (hoy|mañana|ahora)|trabajan|laboran|descans\w*|que dias|todos los dias|(a|como a|despues de|antes de) las? \d{1,2}|\d{1,2} ?(am|pm)|abiertos?|abierta|cierran|cierra|cerrados?|atienden|(los |el |en )?(domingos?|sabados?|lunes|martes|miercoles|jueves|viernes)|fin(es)? de semana|nochebuena|navidad|año nuevo|fin de año|festivos?|(24|25|31) de diciembre|1 de enero|semana santa)\b/, no: /\b(regal\w*|kit|para navidad|(algo|cosas|ideas|productos) (de|para)( el| la)? (navidad|\d+)|look|fiesta|posada)\b|\bporos?\b|\babiert[oa] (el|la|un|una) |\b(rimel|maquillaje|labial|base|esmalte|crema|corrector)\b.*\babiert[oa]\b/, di: horario },
  { id: 'contacto', re: /\b(telefonos?|llamar|llamarles|llamo|numero|contacto|contactar\w*|whatsapp|correo|mail|email|mensaje|no (me )?(contesta\w*|responde\w*))\b/, no: /\bnumero de (tono|base)\b/, di: (s) => {
    if (/whatsapp/.test(s)) return tienda.whatsapp ? 'Sí, escríbenos por WhatsApp.' : `Todavía no tengo confirmado un WhatsApp de la tienda. Por teléfono es el ${tienda.telefono}.`;
    if (/\b(no (me )?(contesta\w*|responde\w*)|nadie contesta|suena ocupado)\b/.test(s)) return `Contestan en horario de tienda: ${horarioFrase}. Si no logras comunicarte, deja tu pregunta en el formulario o escribe a ${tienda.email}.`;
    if (/\b(correo|mail|email)\b/.test(s)) return `El correo es ${tienda.email}.`;
    return `El teléfono es ${tienda.telefono}. También puedes escribir a ${tienda.email}.`;
  }, botones: [...(tienda.whatsapp ? [{ texto: 'Abrir WhatsApp', href: `https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}` }] : []), LLAMAR, FORMULARIO] },
];

// ——— Respuesta ———

/** Contesta `q` y actualiza la memoria de la plática. `ahora` se puede fijar en las pruebas. */
export function pensar(q: string, m: Memoria, ahora = new Date()): Respuesta {
  const r = responder(q, m, ahora);
  if (!['repetir', 'perdon', 'formulario'].includes(r.temas[0])) m.dicho = r;
  return r;
}

function responder(q: string, m: Memoria, ahora: Date): Respuesta {
  const s = entender(q);
  const di = (temas: string | string[], textos: string | string[], opciones: Opcion[] = INICIO): Respuesta => {
    m.dudas = 0;
    return { temas: [temas].flat(), textos: [textos].flat(), opciones };
  };
  const ofrecio = m.ofrece;
  m.ofrece = undefined;
  const anterior = m.ultima;
  m.ultima = q;

  if (/\b(repite\w*|repetir|no (te |le )?enti?end\w+|no comprendo|que dijiste|otra vez\b.*\bdi\w*)\b/.test(s) && m.dicho && s.split(' ').length <= 6) return { ...m.dicho, temas: ['repetir'], textos: [`Va otra vez. ${m.dicho.textos.join(' ')}`, 'Si algo no queda claro, dime qué parte.'] };
  if (/\b(no (fue|es|era) (eso |lo que )|eso no|no (me )?(respond|contest)\w+ (a )?(lo|mi)|no pregunte eso|te equivocas|esta mal)/.test(s) && s.split(' ').length <= 9) { m.paso = null; return { temas: ['perdon'], textos: [`Perdón, te entendí mal. Dímelo con otras palabras, o pregúntale directo a la tienda en el ${tienda.telefono}.`], opciones: [LLAMAR, FORMULARIO, ...INICIO.slice(0, 3)] }; }

  // 1. A mitad de una prueba: ¿es la respuesta, quiere salir, o preguntó otra cosa?
  if (m.paso) {
    const r = seguir(s, m, di);
    if (r) return r;
    const paso = m.paso;
    if (/\b(cancel\w*|ya no|olvidalo|dejalo|salir|otra cosa|mejor no|despues)\b/.test(s)) { m.paso = null; return di('cancelar', 'Va, lo dejamos ahí. ¿Qué más necesitas?'); }
    m.paso = null;
    const color = paso === 'buscar' && m.detalle && !detalleEn(s) ? ` ${m.detalle}` : '';
    const otra = suelta(s + color, q, m, ahora, di);
    if (otra) {
      if (m.paso) return otra; // empezó otra prueba
      if (paso === 'buscar') return otra;
      m.paso = paso;
      const p = PREGUNTA[paso];
      return { ...otra, textos: [...otra.textos, `Cuando quieras seguimos: ${p.corta}`], opciones: p.opciones };
    }
    if (paso === 'buscar') return desconocido(q, m, di);
    m.paso = paso;
    m.dudas++;
    return { temas: ['repite'], textos: [`No te entendí. ${PREGUNTA[paso].corta} Puedes tocar una opción.`], opciones: PREGUNTA[paso].opciones };
  }

  // 2. «Sí» y «no» a lo que Gulu ofreció.
  if (/^(si|sii|sip|claro|va|dale|ok|okay|por favor|si por favor|si gracias|me gustaria|quiero|bueno|sale|andale|orale)$/.test(s)) {
    if (ofrecio) return pensar(ofrecio, m, ahora);
    if (m.producto && /^(si|sip|claro)/.test(s)) return di('si', `Dime el color, la marca o el modelo que buscas en ${m.producto.nombre}.`, [...(m.producto.id === 'labiales' ? ['¿Qué labial me queda?'] : []), FORMULARIO, 'Horario y ubicación']);
    return di('si', '¿Con qué te ayudo?');
  }
  if (/^(no|nop|nel|no gracias|asi esta bien|nada|nada mas|por ahora no|ninguno)( gracias)?$/.test(s)) return di('no', 'Está bien. Aquí estoy si te surge otra duda.');

  const r = suelta(s, q, m, ahora, di);
  if (r) return r;

  // 3. No lo entendió.
  if (/^[^a-zñ]*$/.test(s) || s.length < 2) return di('vacio', 'Escríbeme tu pregunta o elige una de estas.');
  m.dudas++;
  if (m.dudas >= 2) {
    const texto = anterior && !anterior.includes(q) ? `${anterior} ${q}` : q;
    m.dudas = 0;
    m.detalle = texto;
    return { temas: ['derivar'], textos: [`Esto te lo contestan mejor en la tienda. Llama al ${tienda.telefono} o deja tu pregunta y la escribo por ti en el formulario.`], opciones: [LLAMAR, FORMULARIO, ...INICIO.slice(0, 2)] };
  }
  return { temas: ['duda'], textos: ['No te entendí bien. ¿Me lo dices de otra forma? Puedo ayudarte con productos, tonos, horario, ubicación y formas de pago.'], opciones: INICIO };
}

type Di = (temas: string | string[], textos: string | string[], opciones?: Opcion[]) => Respuesta;

const PREGUNTA: Record<Paso, { corta: string; opciones: Opcion[] }> = {
  piel: { corta: '¿Cómo sientes tu piel a media tarde?', opciones: PIELES },
  venas: { corta: '¿De qué color se ven las venas de tu muñeca con luz natural?', opciones: VENAS },
  rostro: { corta: '¿Qué forma tiene tu rostro?', opciones: rostros.map((r) => r.nombre) },
  ocasion: { corta: '¿Para qué ocasión es?', opciones: kits.map((k) => k.nombre) },
  buscar: { corta: '¿Qué producto buscas?', opciones: ['Labiales', 'Esmaltes', 'Bases', 'Lentes de sol'] },
};

/** La respuesta a una pregunta de Gulu. null: no parece respuesta. */
function seguir(s: string, m: Memoria, di: Di): Respuesta | null {
  const corta = s.split(' ').length <= 7;
  const noSe = /\bno (lo |las? )?(se|estoy segura|estoy seguro|veo|distingo|identifico)\b|\bni idea\b|\bcomo (se|lo se)\b/.test(s);
  if (m.paso === 'piel') {
    const id = /\b(gras\w*|brill\w*|aceit\w*)\b/.test(s) && !/\b(zona t|frente|nariz)\b/.test(s) ? 'grasa' : /\b(mixt\w*|zona t|combinad\w*|frente|nariz)\b/.test(s) ? 'mixta' : /\b(sec[ao]s?|tirant\w*|reseca\w*|deshidrat\w*)\b/.test(s) ? 'seca' : corta && /\b(normal\w*|bien|equilibrad\w*|ninguna)\b/.test(s) ? 'normal' : null;
    if (id) { m.piel = id; m.paso = 'venas'; return di('paso-venas', `${id === 'normal' ? 'Qué suerte: te queda casi cualquier acabado' : `Piel ${id}, anotado`}. Ahora mira las venas de tu muñeca con luz natural. ¿De qué color se ven?`, VENAS); }
    if (noSe) return di('ayuda-piel', 'Fíjate así: lávate la cara, no te pongas nada y espera una hora. Si brilla toda, es grasa; si solo brillan frente y nariz, mixta; si jala, seca; si nada de eso, normal.', PIELES.slice(0, 4));
  }
  if (m.paso === 'venas') {
    const t: Subtono | null = /\b(dos|ambos|ambas|mezcla\w*|neutr\w*)\b/.test(s) || (/verde/.test(s) && /azul|morad/.test(s)) ? 'neutro' : /\b(verd\w*|dorad\w*|oro|calid\w*)\b/.test(s) ? 'calido' : /\b(azul\w*|morad\w*|violeta\w*|platead\w*|plata|rosad\w*|rosas?|fri[oa]s?)\b/.test(s) ? 'frio' : null;
    if (t) { m.subtono = t; m.paso = null; return m.para === 'labial' ? finLabial(m, di) : finBase(m, di); }
    if (noSe) return di('ayuda-venas', 'Hay otra pista: ¿qué te favorece más junto a la cara, lo dorado o lo plateado?', ['Dorado', 'Plateado', 'Los dos']);
    if (/\blos dos\b/.test(s)) { m.subtono = 'neutro'; m.paso = null; return m.para === 'labial' ? finLabial(m, di) : finBase(m, di); }
  }
  if (m.paso === 'rostro') {
    const r = rostros.find((x) => new RegExp(`\\b${plano(x.nombre).replace(/[oa]$/, '[oa]')}\\b`).test(s));
    if (r) { m.paso = null; return di('rubor-rostro', `Rostro ${r.nombre.toLowerCase()}: pon el rubor ${r.texto.charAt(0).toLowerCase()}${r.texto.slice(1)}`, ['¿Tienen rubores?', '¿Qué labial me queda?', 'Horario y ubicación']); }
    if (noSe) return di('ayuda-rostro', 'Recógete el cabello y mírate de frente. Si es más largo que ancho, alargado; si mide casi lo mismo, redondo; frente ancha y barbilla fina, corazón; mandíbula marcada, cuadrado. Si dudas, ovalado.', rostros.map((r) => r.nombre));
  }
  if (m.paso === 'ocasion') {
    const k = ocasionEn(s);
    if (k) { m.paso = null; return kit(k, di); }
  }
  return null;
}

function finBase(m: Memoria, di: Di) {
  const p = pieles.find((x) => x.id === m.piel) ?? pieles[3];
  m.producto = PRODUCTOS.find((x) => x.id === 'bases'); m.detalle = '';
  return di('base-final', [`Te va una base de acabado ${p.acabado.toLowerCase()}. ${SUBTONO[m.subtono!].base}`, `Pide en la tienda: ${p.buscar.join(', ').toLowerCase().replace('zona t', 'zona T').replace('bb', 'BB')}. Pruébala en la mandíbula con luz natural; si se pierde con tu piel, es tu tono.`], ['¿Qué labial me queda?', '¿Qué marcas de bases tienen?', 'Horario y ubicación']);
}
function finLabial(m: Memoria, di: Di) {
  m.producto = PRODUCTOS.find((x) => x.id === 'labiales'); m.detalle = '';
  return di('labial-final', `${SUBTONO[m.subtono!].labial} En la portada de la página puedes ver cinco tonos en un labial.`, ['¿Qué marcas de labiales tienen?', ...(m.piel ? [] : ['Encontrar mi base']), 'Horario y ubicación']);
}
function kit(k: (typeof kits)[number], di: Di) {
  const intro = k.id === 'regalo' ? 'Para regalar funciona muy bien' : `Para ${k.id === 'diario' ? 'diario' : k.id === 'fiesta' ? 'una fiesta o un evento' : `la ${k.id}`} te sugiero`;
  return di(`kit-${k.id}`, `${intro}: ${lista(k.cosas).toLowerCase().replace('bb', 'BB')}. ${k.id === 'regalo' ? 'Dinos en tienda tu presupuesto y te ayudamos a armarlo.' : 'En tienda te ayudamos a elegir según tu tono y tu presupuesto.'}`, [...(k.id === 'regalo' ? ['¿Qué accesorios tienen?'] : ['¿Qué labial me queda?', 'Encontrar mi base']), 'Horario y ubicación']);
}
function desconocido(q: string, m: Memoria, di: Di) {
  m.producto = undefined; m.detalle = q;
  return di('desconocido', `«${q.replace(/[¿?¡!]/g, '').trim()}» no aparece en lo que tengo registrado. Pregúntalo en el ${tienda.telefono} o déjalo en el formulario y te confirman.`, [FORMULARIO, LLAMAR, '¿Qué venden?']);
}

/** Entiende la pregunta; si le falta el producto («¿cómo se pone?»), es del que venían hablando. */
function suelta(s: string, q: string, m: Memoria, ahora: Date, di: Di): Respuesta | null {
  const antes = { ...m };
  const r = una(s, q, m, ahora, di);
  if ((r && !['no-se', 'kit', 'desconocido'].includes(r.temas[0])) || !antes.producto || s.split(' ').length > 6 || productosEn(s).length || /\b(kit|look|tienen|venden|hay)\b/.test(s)) return r;
  const luego = { ...m };
  Object.assign(m, antes);
  const n = PRODUCTOS.find((x) => x.id === antes.producto!.id)?.nombre ?? antes.producto.nombre;
  const r2 = una(`${s} ${entender(n)}`, `${q.replace(/[?!.]+$/, '')} ${n}`, m, ahora, di);
  if (r2 && r2.temas[0] !== 'no-se' && r2.temas[0] !== 'disponible') return r2;
  Object.assign(m, luego);
  return r;
}

function una(s: string, q: string, m: Memoria, ahora: Date, di: Di): Respuesta | null {
  const hallados = productosEn(s).map((x) => (x.id === 'uñas' && s.match(COLORES) ? PRODUCTOS.find((y) => y.id === 'esmaltes')! : x));
  const p = hallados[0];
  const detalle = detalleEn(s, q);
  const palabras = s.split(' ').length;

  // Botones de la página
  if (/\b(dejar mi pregunta|preguntar en el formulario|formulario)\b/.test(s)) {
    const producto = m.producto ? mayus(m.frase?.id === m.producto.id ? m.frase.texto : [m.producto.nombre, m.detalle].filter(Boolean).join(' ')) : '';
    const r = di('formulario', 'Listo, te llevo al formulario. Escribe tu nombre y teléfono, y la tienda te confirma.', INICIO.slice(0, 3));
    r.formulario = { producto, detalle: m.producto ? '' : m.detalle };
    return r;
  }
  // Un producto del panel, o «¿y cuánto cuesta?» después de hablar de él.
  const sigueConEse = !p && /^(y )?(cuanto|que precio|precio|a como|hay|lo tienen|la tienen|esta disponible|cuando)\b/.test(s) && palabras <= 5;
  const puesto = puestoEn(s) ?? (sigueConEse ? panel.find((f) => f.nombre === m.puesto) : undefined);
  if (puesto && !/(?<!\ba )\bcomo\b|\b(para que|cual|diferencia|combina\w*|recomiend\w*|dura)\b/.test(s)) {
    m.puesto = puesto.nombre; m.detalle = '';
    m.producto = { ...(p ?? P('panel', 'los', '', /^$/)), nombre: puesto.nombre.toLowerCase() };
    m.frase = { id: m.producto.id, texto: puesto.nombre };
    if (puesto.agotado) return di('panel-agotado', `«${puesto.nombre}» está agotado por ahora, y no tengo la fecha en que vuelve. Pregunta en el ${tienda.telefono} o déjalo en el formulario.`, [LLAMAR, FORMULARIO]);
    if (/\b(cuanto|cuesta\w*|precio|a como|vale)\b/.test(s)) return di('panel', puesto.precio ? `«${puesto.nombre}» cuesta ${pesos(puesto.precio)} y está disponible en la tienda.` : `El precio de «${puesto.nombre}» no lo tengo aquí; te lo dicen en el ${tienda.telefono}. Sí está disponible en la tienda.`, ['¿Aceptan tarjeta?', 'Horario y ubicación', LLAMAR]);
    return di('panel', `${puesto.nuevo ? 'Sí, y acaba de llegar' : 'Sí'}: «${puesto.nombre}» está disponible en la tienda${puesto.precio ? ` y cuesta ${pesos(puesto.precio)}` : `. El precio te lo dicen en el ${tienda.telefono}`}.`, ['Horario y ubicación', '¿Aceptan tarjeta?', LLAMAR]);
  }
  const boton = q.trim().match(/^¿?tienen (.+?) en tienda\??$/i);
  if (boton) {
    const [nombre, tono] = boton[1].split(/ en tonos? /i);
    const c = productos.find((x) => plano(x.nombre) === plano(nombre));
    if (c) {
      const u = productosEn(entender(nombre))[0];
      m.producto = u ? { ...u, nombre: nombre.toLowerCase() } : undefined;
      m.detalle = tono ? `en tono ${tono}` : '';
      const cierre = ['Dejar mi pregunta', LLAMAR, ...(u?.marca ? [`¿Qué marcas de ${categoriaMarca(u)!.categoria.toLowerCase()} tienen?`] : ['Horario y ubicación'])];
      return tono
        ? di('tono', `Sí manejamos ${nombre.toLowerCase()}, pero los tonos cambian según la marca y lo que haya llegado. Para saber si hoy está ${/surtidos|vivos/.test(tono) ? 'surtido' : `en ${tono}`}, pregúntanos por teléfono o en el formulario.`, cierre)
        : di('disponible', `Sí, es de lo que manejamos. Los modelos y marcas cambian seguido; si buscas algo en especial, dime cuál o pregúntanos antes de venir.`, cierre);
    }
  }
  if (/^(buscar un producto|busco un producto|quiero buscar algo)$/.test(s)) { m.paso = 'buscar'; return di('buscar', '¿Qué producto buscas? Escríbelo con el color o la marca si ya lo sabes.', PREGUNTA.buscar.opciones); }

  // Cortesías (solo si el mensaje es eso)
  const saluda = /^(hola|holi|buen(os|as)? (dias?|tardes?|noches?)|que tal(?! (esta|estan|es|son|queda|salen?)\b)|hey|buenas|saludos)\b/.test(s);
  const sinSaludo = s.replace(/^((hola|holi|hey|saludos|gulu|que tal|como estas|buen(os|as)? (dias?|tardes?|noches?)|buenas|disculpa|oye|una pregunta) ?)+/, '').trim();
  if (saluda && !sinSaludo) return di('saludo', '¡Hola! ¿Qué estás buscando hoy?');
  if (/\b(muchas )?gracias\b/.test(s) && palabras <= 6 && !p) return di('gracias', '¡Con gusto! Te esperamos en la tienda.', ['Horario y ubicación', '¿Qué venden?']);
  if (/^(adios|bye|hasta luego|nos vemos|chao)\b/.test(s)) return di('adios', '¡Hasta luego! Te esperamos en la tienda.', ['Horario y ubicación']);
  if (/^(ja(ja)*|je(je)*|jaja\w*|ok|okay|va|perfecto|excelente|genial|super|entendido|muy bien|que padre|que bien|wow)( gracias)?$/.test(s)) return di('ok', '¿Te ayudo con algo más?');
  if (/\b(no (sirves|entiendes|me ayudas)|inutil|tont[ao]|pesim[ao]|mala atencion|queja|mal servicio|estupid[ao])\b/.test(s)) return di('queja', `Lamento no haberte ayudado. En el ${tienda.telefono} te atiende una persona, o deja tu mensaje en el formulario.`, [LLAMAR, FORMULARIO]);

  if (/\b(te (amo|quiero|adoro)|eres (linda|lindo|bonita|genial|lo maximo|un amor)|me caes bien)\b/.test(s)) return di('cariño', '¡Gracias! Me da gusto ayudarte. ¿Qué buscamos?');
  if (/\b(chiste|cuentame algo|canta|clima|futbol)\b/.test(s)) return di('chiste', 'Eso no es lo mío, pero de labiales, esmaltes y accesorios sí sé. ¿Te ayudo a elegir algo?');
  if (/\b(do you|english|hello|where are you|how much|opening hours|are you open)\b/.test(s)) return di('ingles', `I can only chat in Spanish for now. We are at ${tienda.plaza}, Guadalajara. Hours: Mon to Sat ${tienda.horario[0].abre}–${tienda.horario[0].cierra}, Sun ${tienda.horario[1].abre}–${tienda.horario[1].cierra}. Phone: ${tienda.telefono}.`, [MAPA, LLAMAR]);

  // Alergias y problemas de piel: no es terreno de Gulu.
  if (/\b(alergi\w*|irrita\w*|roncha\w*|rosacea|dermatitis|embaraz\w*|infeccion|ardor)\b/.test(s)) return di('salud', 'Para eso consulta a tu dermatóloga o dermatólogo. En la tienda puedes revisar los ingredientes de cada empaque, y conviene probar cualquier producto en una zona pequeña antes de usarlo.', ['Encontrar mi base', LLAMAR]);

  // Trucos: «¿cómo hago para…?»
  if (/\b(como|que hago|truco|tips?|consejos?|dur(a|an|e|en)|orden|primero|pasos|para que|protegen?|uv|proteccion|caducan?|vencen?|tarda\w*|secar|por donde|no se maquillarme|se (ven?|rompen?|quiebran?)|crezcan|(labios|ojos) (delgados?|finos?|pequeños?|chicos?|chiquitos?|caidos?|grandes?)|quito|quitar(me|se)?|cuarte\w*|se me)\b/.test(s) && !/\b(piel|cara) (es |la tengo |esta )?(muy )?(sec|gras|mixt)/.test(s)) {
    const conPlatica = p || !m.producto ? s : `${s} ${plano(m.producto.nombre)}`;
    const t = TRUCOS.find(([r]) => r.test(conPlatica));
    if (t) { if (p) { m.producto = p; m.detalle = ''; } return di('truco', t[1], [...(p?.hay ? [`¿Tienen ${p.nombre}?`] : []), 'Armar un kit', 'Horario y ubicación']); }
  }

  // Temas de la tienda: puede haber más de uno en la misma pregunta.
  let temas = TEMAS.filter((t) => t.re.test(s) && !t.no?.test(s));
  const tapados = new Set(temas.flatMap((t) => t.tapa ?? []));
  temas = temas.filter((t) => !tapados.has(t.id));
  const precio = !tapados.has('precio') && /\b(precios?|cuestan?|cost(o|os|aria|arian|ara)|cuanto (me )?(sale|salen|saldria|cobran|vale|valen|es|esta|estan)|que precio|a como|valen?|(?<!\b(la|tu|mi|una|en) )car[oa]s?|barat[oa]s?|economic[oa]s?|presupuesto|\d+ (pesos|varos)|con \d{2,4})\b|^cuanto$/.test(s);

  // Recomendaciones
  const recomienda = /\b(recomiend\w*|recomendac\w*|suger\w*|aconsej\w*|me (queda\w*|va|van|favorece\w*|conviene\w*|combina\w*)|mi (tono|color)|^(y )?(que|cual) (rubor|base|labial|esmalte|sombra|corrector|iluminador|delineador|polvo|brocha|rimel|primer)(es|s)?( (uso|me pongo|compro|va))?$|(que|cual) .*\b(combina|queda|va)\b|(escoger|elegir) (un|una|mi|el|la)|cual (es mejor|me|compro|uso)|que (tono|color|me pongo|uso|compro|necesito)|ideal|adecuad[oa]|cual es mi|no se (que|cual)|ayudame a (elegir|escoger|encontrar))\b/.test(s);
  if (!temas.length && !precio) {
    if (hallados.length > 1 && /\b(primero|antes|despues|orden)\b/.test(s)) {
      const v = hallados.filter((x) => ORDEN.includes(x.id)).sort((a, b) => ORDEN.indexOf(a.id) - ORDEN.indexOf(b.id));
      if (v.length > 1) return di('orden', `Primero ${UNO[v[0].id]} y después ${lista(v.slice(1).map((x) => UNO[x.id]))}. ${SABER[v[0].id]?.que ?? ''}`.trim(), ['¿Cómo me maquillo paso a paso?', 'Encontrar mi base', 'Horario y ubicación']);
    }
    const ropa = /\b(vestido|blusa|falda|traje|ropa|outfit|playera|zapatos)\b/.test(s) && !/\b(venden|tienen|hay)\b/.test(s) ? ROPA.find(([r]) => r.test(s)) : undefined;
    if (ropa) return di('ropa', ropa[1], ['¿Qué labial me queda?', 'Armar un kit', 'Horario y ubicación']);
    if (!p && /\b(soy hombre|para (un )?hombres?|para caballeros?|para mi (novio|esposo|papa|hermano|hijo))\b/.test(s) && !/\bregal/.test(s)) return di('hombre', 'Claro: los lentes de sol, el cuidado de la piel, el corrector y el polvo le sirven a cualquiera. Si hay líneas hechas para hombre, no lo tengo confirmado.', ['¿Tienen lentes de sol?', '¿Tienen cuidado de la piel?', LLAMAR]);
    const cuida = CUIDADOS.find(([r]) => r.test(s));
    if (cuida) { if (p) { m.producto = p; m.detalle = ''; } return di('cuidado', cuida[1], [...(p?.hay ? [`¿Tienen ${p.nombre}?`] : []), 'Encontrar mi base', 'Horario y ubicación']); }
    const piel = /\b(piel|cutis|cara|rostro) (es |la tengo |esta )?(muy |algo |super |un poco |bien )?(gras\w*|sec[ao]|resec[ao]|mixt[ao]|normal)\b|\b(grasos[ao]|acne|espinillas|granitos|poros)\b|\b(piel|cara|rostro|frente|nariz)\b.*\bbrill\w*|\bbrill\w* (mucho )?(la |mi )(piel|cara|frente|nariz)\b/.exec(s);
    const tez = TEZ.find(([r]) => r.test(s) && /\b(soy|piel|tez|mujer|morena|morenita|trigueñ\w*|apiñonad\w*|guer\w*)\b/.test(s));
    const base = p?.id === 'bases' || (p?.id === 'correctores' && /\btono\b/.test(s));
    const labios = p?.id === 'labiales' || /\blabios\b/.test(s);

    const oc = ocasionEn(s);
    if (labios && oc && LABIAL_OCASION[oc.id]) { m.producto = PRODUCTOS.find((x) => x.id === 'labiales'); m.detalle = ''; return di('labial-ocasion', LABIAL_OCASION[oc.id], ['¿Qué labial me queda?', 'Armar un kit', '¿Qué marcas de labiales tienen?', 'Horario y ubicación']); }
    if (labios && (recomienda || tez)) {
      m.producto = PRODUCTOS.find((x) => x.id === 'labiales'); m.detalle = ''; m.para = 'labial';
      if (tez) { m.paso = 'venas'; return di('labial-tez', `${tez[1]} Si quieres afinar: ¿de qué color se ven las venas de tu muñeca con luz natural?`, VENAS); }
      if (m.subtono) return finLabial(m, di);
      m.paso = 'venas';
      return di('labial-venas', 'Te ayudo a elegirlo. Mira las venas de tu muñeca con luz natural: ¿de qué color se ven?', VENAS);
    }
    if (p?.id === 'correctores' && /\bojeras\b/.test(s) && !/\b(tienen|venden|hay|manejan|algo)\b/.test(s)) { m.producto = p; m.detalle = ''; return di('saber', SABER.correctores.elige!, ['¿Tienen correctores?', '¿Qué marcas de bases y correctores tienen?', 'Horario y ubicación']); }
    if (p?.id === 'rubores' && tez) { m.producto = p; m.detalle = ''; m.ofrece = '¿Dónde me pongo el rubor?'; return di('rubor-tez', `Para tu tono de piel van bien el ${RUBOR_TEZ[TEZ.indexOf(tez)]}. ¿Quieres saber dónde ponerlo según tu rostro?`, ['¿Dónde me pongo el rubor?', '¿Qué marcas de rubores tienen?', 'Horario y ubicación']); }
    const ojos = OJOS.find(([r]) => r.test(s));
    if (ojos && (!p || p.id === 'sombras' || p.id === 'delineadores')) { m.producto = PRODUCTOS.find((x) => x.id === 'sombras'); m.detalle = ''; return di('ojos', `${ojos[1]} En sombras hay paletas nude y de colores.`, ['¿Qué marcas de sombras tienen?', 'Armar un kit', 'Horario y ubicación']); }
    if (p?.id === 'rubores' && (/\b(donde|como)\b.*\b(pon\w*|va|aplic\w*|coloc\w*)\b/.test(s))) { m.producto = p; m.detalle = ''; m.paso = 'rostro'; return di('rubor', 'Depende de la forma de tu rostro. ¿Cuál se parece más al tuyo?', PREGUNTA.rostro.opciones); }
    const r = rostros.find((x) => new RegExp(`\\b(rostro|cara) (es )?${plano(x.nombre).replace(/[oa]$/, '[oa]')}\\b`).test(s));
    if (r && p && p.id !== 'rubores' && SABER[p.id]?.elige) { m.producto = p; m.detalle = ''; return di(...sobreProducto(`cual ${s}`, [p])); }
    if (r) return di('rubor-rostro', `Para rostro ${r.nombre.toLowerCase()}, pon el rubor ${r.texto.charAt(0).toLowerCase()}${r.texto.slice(1)}`, ['¿Tienen rubores?', '¿Qué labial me queda?']);
    if (piel && (!p || base || recomienda || p.id === 'maquillaje')) {
      const x = pieles.find((y) => y.id === (/gras|acne|espinill|granit|poros|brill/.test(piel[0]) ? 'grasa' : /sec/.test(piel[0]) ? 'seca' : /mixt/.test(piel[0]) ? 'mixta' : 'normal'))!;
      m.piel = x.id; m.para = 'base'; m.ofrece = 'Encontrar mi base'; m.producto = PRODUCTOS.find((y) => y.id === 'bases'); m.detalle = '';
      return di('piel', `${x.texto} Busca: ${x.buscar.join(', ').toLowerCase().replace('zona t', 'zona T').replace('bb', 'BB')}.${/acne|espinill|granit/.test(piel[0]) ? ' Si tienes brotes, consulta también a un dermatólogo.' : ''} ¿Quieres que busquemos tu tono?`, ['Encontrar mi base', '¿Qué marcas de bases tienen?', 'Horario y ubicación']);
    }
    if (/\b(encontrar (mi|la) (base|tono)|encuentra tu (base|tono)|tono de base|mi tono|mi base|que tono soy|cual es mi (tono|base)|subtono|prueba completa|base ideal|numero de (tono|base)|test|prueba de (base|tono))\b/.test(s) || (base && (recomienda || tez))) {
      m.para = 'base'; m.producto = PRODUCTOS.find((x) => x.id === 'bases'); m.detalle = '';
      if (m.piel && m.subtono && !/\b(otra vez|de nuevo|repetir)\b/.test(s)) return finBase(m, di);
      if (m.piel) { m.paso = 'venas'; return di('paso-venas', `Ya sé que tu piel es ${m.piel}. Solo falta el tono: ¿de qué color se ven las venas de tu muñeca con luz natural?`, VENAS); }
      m.paso = 'piel';
      return di('paso-piel', `${/\b([4-9]\d años|piel madura|arrugas|lineas de expresion)\b/.test(s) ? 'En piel madura luce más una base ligera e hidratante que una pesada, que marca líneas. Para el tono son' : 'Son'} dos preguntas. La primera: ¿cómo sientes tu piel a media tarde?`, PIELES);
    }
    if ((p?.id === 'esmaltes' || p?.id === 'uñas') && recomienda) {
      m.producto = PRODUCTOS.find((x) => x.id === 'esmaltes'); m.detalle = '';
      return di('esmalte-consejo', 'Para diario, nude o rosa claro: combinan con todo y no se nota si se despintan. Para salir, rojo o vino. Si quieres algo divertido, lila o azul. En el catálogo puedes ver cinco tonos en el frasco.', ['¿Tienen esmaltes con glitter?', '¿Qué marcas de esmaltes tienen?', 'Horario y ubicación']);
    }
    if (p && recomienda && SABER[p.id]?.elige && !ocasionEn(s)) { m.producto = p; m.detalle = ''; return di(...sobreProducto(`cual ${s}`, [p])); }
    // Kits y ocasiones
    const k = p?.id === 'bolsas-regalo' ? undefined : ocasionEn(s);
    if (/\b(kits?|looks?)\b/.test(s) || (k && (!p || p.id === 'maquillaje')) || (k && k.id === 'regalo') || (k && recomienda)) {
      if (k) return kit(k, di);
      m.paso = 'ocasion';
      return di('kit', '¿Para qué ocasión es?', PREGUNTA.ocasion.opciones);
    }
    if (tez) { m.producto = PRODUCTOS.find((x) => x.id === 'labiales'); m.para = 'labial'; m.paso = 'venas'; return di('labial-tez', `En labial: ${tez[1].charAt(0).toLowerCase()}${tez[1].slice(1)} Para tu base necesito saber el subtono: ¿de qué color se ven las venas de tu muñeca?`, VENAS); }
    if (recomienda && !p) { m.paso = 'ocasion'; return di('kit', 'Con gusto. ¿Para qué ocasión lo quieres?', PREGUNTA.ocasion.opciones); }
  }

  const partes: { id: string; t: string; b: Opcion[] }[] = temas.map((t) => ({ id: t.id, t: t.di(s, ahora), b: t.botones ?? [] }));
  // Solo estos temas pueden ir junto con «sí tenemos labiales»; en los demás, el producto es parte de la pregunta.
  const soloTienda = temas.some((t) => !['horario', 'ubicacion', 'contacto', 'pago', 'persona', 'estacionamiento'].includes(t.id));
  if (/\b(de que color(es)?|que (colores|tonos) (hay|tienen|manejan)|en que (colores|tonos))\b/.test(s) && !temas.length) {
    const x = p ?? m.producto;
    if (x) { m.producto = x; return di('colores', `Los colores de ${x.art} ${x.nombre} cambian según lo que llega. Para saber cuáles hay hoy, pregunta en el ${tienda.telefono}; si buscas uno en especial, dime cuál.`, [LLAMAR, FORMULARIO, 'Horario y ubicación']); }
  }
  const pideHay = /\b(tienen|tendran|tienes|tendras|hay|habra|venden|vendes|manejan|manejas|traen|quedan|busco|buscaba|buscando|ando buscando|quiero|quisiera|necesito|ocupo|encuentro|consigo|comprar|cuentan con|me interesan?|algo (de|para))\b/.test(s);
  const deOtraCosa = /\bse (me )?(rompe\w*|cae\w*|ve\w*|pone\w*|usa\w*|quita\w*|seca\w*)\b|\b(esta|estan) de moda\b|\b(que (es|son|hace|hacen)|para que|como|cual(es)?|cuant[oa]s|por que|diferencia|son|es|sirven?|puedo|puede|pueden|debo|cuando|donde|quien|mejor(es)?|conviene|que tal|buen[oa]s?|funcionan?)\b/.test(s.replace(/^buen[oa]s?( (dias?|tardes?|noches?))?/, ''));

  // Marcas
  const crudo = palabrasDe(q); // sin corregir: «Coralia» no es «coral»
  const ejemplo = marcaEn(crudo), conocida = MARCAS_CONOCIDAS.find(([r]) => r.test(crudo));
  if (ejemplo) partes.unshift({ id: 'marca', t: `${mayus(ejemplo.nombre)} está en la lista de ${ejemplo.categoria.toLowerCase()} de la página.${avisoMarcas}`, b: [FORMULARIO, LLAMAR] });
  else if (conocida) {
    partes.unshift({ id: 'marca-otra', t: `No tengo confirmado si hoy manejamos ${conocida[1]}. Somos una tienda multimarca y la lista cambia; te lo dicen en el ${tienda.telefono}.`, b: [LLAMAR, FORMULARIO, '¿Qué marcas tienen?'] });
    m.producto = p; m.detalle = [detalle, conocida[1]].filter(Boolean).join(' ');
    if (!p) m.detalle = conocida[1];
  } else if (/\bmarcas?\b/.test(s)) {
    const c = categoriaMarca(p ?? (palabras <= 5 && !/\bque marcas (tienen|manejan|venden)\b/.test(s) ? m.producto : undefined)) ?? marcas.find((x) => s.includes(plano(x.categoria)));
    if (c) partes.push({ id: 'marcas-categoria', t: `En ${c.categoria.toLowerCase()}: ${lista(c.marcas.map((x) => x.nombre))}.${avisoMarcas}`, b: [FORMULARIO, 'Horario y ubicación'] });
    else if (p ?? (palabras <= 4 ? m.producto : undefined)) partes.push({ id: 'marcas-sin-lista', t: `No tengo la lista de marcas de ${(p ?? m.producto)!.nombre}. Te la dicen en el ${tienda.telefono}.`, b: [LLAMAR, FORMULARIO] });
    else partes.push({ id: 'marcas', t: 'Somos una tienda multimarca. ¿De qué producto quieres saber las marcas?', b: marcas.slice(0, 6).map((x) => `Marcas de ${x.categoria.toLowerCase()}`) });
    if (p) { m.producto = p; m.detalle = ''; }
  }

  // Precio y existencias: del producto que nombran o del que venían hablando.
  const hablaDeEse = !p && !!m.producto && !partes.length && palabras <= 8 && !/^(que|cuales) (venden|tienen|manejan)$/.test(s);
  const sobre = p ?? (hablaDeEse ? m.producto : undefined);
  if (precio && !temas.some((t) => t.id === 'pago' && !p)) {
    if (sobre) { m.detalle = sobre === m.producto && !detalle ? m.detalle : detalle; m.producto = sobre; }
    const puestos = sobre ? panel.filter((f) => f.precio && !f.agotado && sobre.re.test(entender(f.nombre))).slice(0, 4) : [];
    if (puestos.length) partes.push({ id: 'precio', t: `En el catálogo ya tienen precio: ${lista(puestos.map(conPrecio))}. El de los demás te lo dicen en el ${tienda.telefono}.`, b: [LLAMAR, FORMULARIO] });
    else partes.push({ id: 'precio', t: `${sobre ? `El precio de ${sobre.art} ${sobre.nombre} depende ${sobre.marca ? 'de la marca' : 'del modelo'}` : 'El precio depende del producto y la marca'}, así que no lo tengo aquí. ${/\b(barat|economic|presupuesto|pesos|varos|con \d)/.test(s) ? 'En la tienda te enseñan opciones para tu presupuesto; también puedes preguntar' : sobre ? 'Te lo dicen' : 'Dime qué buscas, o pregúntalo'} en el ${tienda.telefono}.`, b: [LLAMAR, FORMULARIO] });
  } else if (sobre && !soloTienda && !partes.some((x) => x.id.startsWith('marca'))) {
    const sigue = !p;
    const f = p && hallados.length === 1 ? fraseDe(q, p) : null;
    const extra = f?.extra || detalle;
    if ((!sigue || !deOtraCosa) && (sigue ? detalle || /\b(disponibles?|existencia|otros?|otras?|mas)\b/.test(s) || pideHay : (pideHay && !/\b(cuant[oa]s|mejor(es)?|diferencia|para que sirven?|(son|es) de)\b/.test(s)) || !deOtraCosa)) {
      m.producto = sobre; m.detalle = extra;
      const texto = extra ? (f?.extra ? f.texto : `${sobre.nombre.split(' y ')[0]} ${/^(en|de|con|para|que|sin|a) /.test(detalle) || /s$|^mate$/.test(detalle) ? detalle : detalle.match(COLORES) ? `en ${detalle}` : /^\S+[aeo]$/.test(detalle) ? `${detalle}s` : detalle}`) : '';
      m.frase = texto ? { id: sobre.id, texto } : undefined;
      partes.unshift(existencia(hallados.length ? hallados : [sobre], texto, m, sigue));
    } else if (!partes.length) {
      m.producto = sobre; m.detalle = '';
      return di(...sobreProducto(s, hallados.length ? hallados : [sobre]));
    }
  }

  if (partes.length) {
    const v = partes.slice(0, 3);
    const botones = v.flatMap((x) => x.b).filter((b, i, a) => a.findIndex((c) => JSON.stringify(c) === JSON.stringify(b)) === i).slice(0, 6);
    if (saluda) v[0] = { ...v[0], t: `¡Hola! ${v[0].t}` };
    return di(v.map((x) => x.id), v.map((x) => x.t), botones.length ? botones : INICIO);
  }

  // «productos coreanos», «cosas para bebé»
  const tipo = q.replace(/[¿?¡!.]/g, '').match(/\b(?:tienen|venden|manejan|hay|busco|quiero)\s+((?:productos?|cosas|marcas?)\s+(?!(?:en|a la venta|nuev|ah[ií])\b).{3,40})$/i)?.[1];
  if (tipo) return { ...desconocido(tipo, m, di), textos: [`Manejamos varias marcas, pero no tengo confirmado si hoy hay ${tipo.toLowerCase()}. Pregúntalo en el ${tienda.telefono} o déjalo en el formulario.`] };

  // Un color sin producto: «me gusta el vino, ¿lo tienen?»
  if (detalle && !p && s.match(COLORES)) { m.paso = 'buscar'; m.detalle = detalle; return di('color', `¿En qué producto buscas ${/^(en|con|de) /.test(detalle) ? 'ese tono' : `el tono ${detalle}`}?`, ['Labiales', 'Esmaltes', 'Rubores', 'Sombras']); }

  // Qué venden, en general
  if (/\b(que (venden|tienen|manejan|hay|productos|cosas|mas (tienen|venden))|catalogo|productos|surtido|en que me (ayudas|puedes ayudar)|que haces|para que sirves|que (sabes|puedes) hacer|informacion|ayuda|menu)\b/.test(s) && palabras <= 9) {
    if (/\b(ayudas|ayudar|ayuda|sabes|puedes|menu|haces|sirves)\b/.test(s)) return di('ayuda', 'Te ayudo a encontrar tu tono de base o de labial, a armar un kit y a saber qué manejamos. También te doy horario, ubicación y formas de pago.');
    return di('que-venden', `Vendemos maquillaje de varias marcas, todo para uñas y accesorios: lentes de sol, bisutería, carteras, cosmetiqueras y cosas para el cabello. ¿Qué te interesa?`, ['Maquillaje', 'Esmaltes', 'Accesorios', '¿Qué marcas tienen?']);
  }
  // «¿Tienen X?» con algo que no está en la lista
  const x = q.replace(/[¿?¡!.]/g, '').match(/\b(?:tienen|tendr[aá]n|venden|manejan|hay|busco|quiero|necesito)\s+(?:unas?|unos?|el|la|los|las|algun[oa]?s?|algo de)?\s*(.{3,40})$/i)?.[1]?.trim();
  if (x && x.split(' ').length <= 5 && !/^(que|algo|ayuda|saber|m[aá]s|comprar|una? pregunta)\b/i.test(x)) return desconocido(x, m, di);
  return null;
}

/** Preguntan algo de un producto que no es si lo hay: qué es, cómo se usa, cuál conviene. */
function sobreProducto(s: string, v: Producto[]): [string, string, Opcion[]] {
  const p = v[0], sabe = SABER[p.id];
  const b: Opcion[] = [`¿Tienen ${p.nombre}?`, ...(['bases', 'correctores'].includes(p.id) ? ['Encontrar mi base'] : p.id === 'labiales' ? ['¿Qué labial me queda?'] : []), 'Horario y ubicación'];
  if (/\bcuant[oa]s\b/.test(s)) return ['cuantos', `No tengo el número exacto. Sí manejamos ${p.nombre}${p.marca ? ' de varias marcas' : ''}, y el surtido cambia seguido.`, b];
  if (sabe && v.length > 1 && /\b(diferencia|o|mejor|que (es|son))\b/.test(s)) { const t = v.map((x) => SABER[x.id]?.que).filter(Boolean); if (t.length > 1) return ['saber', t.join(' '), b]; }
  if (sabe?.elige && /\b(elijo|elegir|escojo|escoger)\b/.test(s)) return ['saber', sabe.elige, b];
  if (sabe?.como && /\b(como|donde (me|se|lo|la) (pon\w*|aplic\w*|va))\b/.test(s)) return ['saber', sabe.como, b];
  if (sabe?.elige && /\b(cual(es)?|mejor(es)?|conviene|recomiend\w*|que tipo)\b/.test(s)) return ['saber', sabe.elige, b];
  if (sabe && /\b(que (es|son|hace|hacen)|para que|sirven?|diferencia|por que)\b/.test(s)) return ['saber', `${sabe.que}${sabe.como ? ` ${sabe.como}` : ''}`, b];
  return ['no-se', `Eso de ${p.art} ${p.nombre} no lo tengo aquí, y prefiero no inventarte. Te lo dicen en el ${tienda.telefono}.`, [LLAMAR, FORMULARIO, ...b.slice(0, 1)]];
}

function existencia(v: Producto[], detalle: string, m: Memoria, sigue = false) {
  // «¿y en rojo?»: ya sabe que hay labiales; solo falta el tono.
  if (sigue && detalle) return { id: 'disponible', t: `Que hoy haya ${detalle} te lo confirman en el ${tienda.telefono}, porque los tonos y modelos cambian seguido. Si quieres, dejo tu pregunta escrita en el formulario.`, b: [FORMULARIO, LLAMAR] };
  const si = v.filter((x) => x.hay), no = v.filter((x) => !x.hay);
  const nombres = (l: Producto[]) => lista(l.map((x) => x.nombre));
  const b: Opcion[] = [];
  const frases: string[] = [];
  if (si.length) {
    const unico = si.length === 1 ? si[0] : null;
    frases.push(`Sí, tenemos ${nombres(si)}${unico && unico.marca ? ' de varias marcas' : ''}.${unico?.dato ? ` ${unico.dato}` : ''}`);
    const general = unico?.id === 'accesorios' || unico?.id === 'maquillaje';
    const algo = unico && !unico.marca ? 'un modelo' : 'un color o una marca';
    if (detalle) frases.push(m.avisos ? `Que hoy haya ${detalle} te lo confirman en la tienda.` : `Lo que no puedo asegurarte desde aquí es que hoy haya ${detalle}, porque el surtido cambia seguido.`);
    else if (general) frases.push('¿Buscas algo en especial?');
    else frases.push([`El surtido cambia seguido; si buscas ${algo} en especial, dime cuál.`, '¿Buscas alguno en especial?', ''][Math.min(m.avisos, 2)].replace('alguno', si.length === 1 && si[0].art === 'las' ? 'alguna' : 'alguno'));
    if (!general) m.avisos++;
    const p = si[0];
    if (['labiales'].includes(p.id)) b.push('¿Qué labial me queda?');
    if (['bases', 'correctores'].includes(p.id)) b.push('Encontrar mi base');
    if (p.id === 'rubores') b.push('¿Dónde me pongo el rubor?');
    if (p.id === 'esmaltes') b.push('¿Qué color de esmalte me recomiendas?');
    if (p.id === 'maquillaje') b.push('Labiales', 'Bases', 'Sombras');
    if (p.id === 'accesorios') b.push('Lentes de sol', 'Aretes', 'Donas para el cabello');
    if (categoriaMarca(p)) b.push(`¿Qué marcas de ${categoriaMarca(p)!.categoria.toLowerCase()} tienen?`);
  }
  if (no.length) frases.push(`${si.length ? 'En cambio, no' : 'No'} tengo confirmado si hay ${nombres(no)}: pregunta en el ${tienda.telefono} antes de venir.`);
  if (detalle || no.length) b.unshift(FORMULARIO, LLAMAR); else b.push('Horario y ubicación');
  const t = frases.filter(Boolean).join(' ');
  return { id: si.length ? 'disponible' : 'por-confirmar', t: t.charAt(0).toUpperCase() + t.slice(1), b };
}
