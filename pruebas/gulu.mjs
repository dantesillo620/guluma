// Pruebas de Gulu: npm run prueba:gulu (con «-- -v» muestra cada respuesta).
// Cada renglón es una plática. Un paso es [pregunta, temas esperados, texto que debe aparecer, texto que no debe aparecer].
import { runnerImport } from 'vite';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const cargar = async (f) => (await runnerImport(raiz + f, { root: raiz, configFile: false, logLevel: 'error' })).module;
const [{ pensar, memoriaNueva, conocerPanel, INICIO }, { productos }, { tienda }, { marcas }, { kits }] = await Promise.all(
  ['src/scripts/gulu-cerebro.ts', 'src/data/catalogo.ts', 'src/data/tienda.ts', 'src/data/marcas.ts', 'src/data/asesoria.ts'].map(cargar));

const MIERCOLES = new Date('2026-11-18T17:00:00-06:00'); // abierto
const NOCHE = new Date('2026-11-18T22:00:00-06:00');
const NOCHEBUENA = new Date('2026-12-24T13:00:00-06:00');
const TEL = new RegExp(tienda.telefono);

const PLATICAS = [
  // Horario
  [['¿Abren hoy?', 'horario', /abierto.*20:00/]],
  [['¿Abren hoy?', 'horario', /cerrado.*mañana.*11:00/i, null, NOCHE]],
  [['¿están abiertos?', 'horario', /puede cambiar/, null, NOCHEBUENA]],
  [['a que hora cierran', 'horario', /20:00/]],
  [['¿Abren los domingos?', 'horario', /domingos abrimos de 12:00 a 19:00/]],
  [['abren mañana?', 'horario', /jueves.*11:00/]],
  [['que horario tienen en navidad', 'horario', /puede cambiar/]],
  [['horario', 'horario', /lunes a sábado.*domingo/], ['¿y los sábados?', 'horario', /sábados abrimos de 11:00 a 20:00/]],
  // Ubicación y contacto
  [['donde estan ubicados', 'ubicacion', /Plaza Fiesta Arboledas/]],
  [['Horario y ubicación', ['ubicacion', 'horario']]],
  [['tienen estacionamiento?', 'estacionamiento', TEL]],
  [['tienen otra sucursal?', 'ubicacion', /una/]],
  [['me pasas su whats', 'contacto', /WhatsApp/]],
  [['cual es su numero', 'contacto', TEL]],
  [['¿Puedo hablar con una persona?', 'persona', TEL]],
  [['tienen instagram?', 'redes']],
  // Pago, precio y políticas
  [['¿Aceptan tarjeta?', 'pago', /débito/]],
  [['aceptan american express', 'pago', /no se acepta/]],
  [['puedo pagar con transferencia?', 'pago', /no las tengo confirmadas/]],
  [['Hola, ¿aceptan tarjeta y a qué hora cierran?', ['pago', 'horario'], /^¡Hola!/]],
  [['cuanto cuestan los labiales?', 'precio', /labiales/]],
  [['¿Tienen promociones?', 'promociones']],
  [['ahorita tienen descuentos?', 'promociones', null, /abierto/]],
  [['¿Hacen envíos?', 'envios', /en la tienda/]],
  [['cuanto cuesta el envio a zapopan', 'envios', null, /El precio/]],
  [['puedo comprar en linea?', 'envios']],
  [['me pueden apartar un labial', 'apartado']],
  [['venden por mayoreo?', 'mayoreo']],
  [['aceptan cambios o devoluciones', 'cambios']],
  [['dan factura?', 'factura']],
  [['tienen vacantes?', 'empleo']],
  // Servicios que no dan
  [['¿Hacen uñas acrílicas?', 'servicios', /No aplicamos uñas/]],
  [['me pueden maquillar para mi boda?', 'servicios', /tienda/]],
  [['dan clases de maquillaje?', 'servicios', /No damos clases/]],
  // Productos
  [['¿Tienen labiales mate?', 'disponible', /labiales.*mate/s], ['¿y cuánto cuestan?', 'precio', /labiales/], ['y en rojo?', 'disponible', /labiales.*rojo/s], ['Dejar mi pregunta', 'formulario']],
  [['Quiero unas brochas', 'disponible', /brochas/, /esmalte/]],
  [['tienen lbiales rojos?', 'disponible', /labiales.*rojos/s]],
  [['tienen esmlates?', 'disponible', /esmaltes/]],
  [['¿Tienen diademas y moños?', 'disponible', /diademas y moños/]],
  [['tienen moños', 'disponible', /moños/]],
  [['tienen lentes de sol?', 'disponible', /lentes de sol/]],
  [['algo para el cabello', 'disponible', /cabello/]],
  [['tienen rimel a prueba de agua', 'disponible', /máscaras de pestañas.*a prueba de agua/s]],
  [['¿Tienen perfumes?', 'por-confirmar', /confirmado si hay perfumes/]],
  [['venden pupilentes?', 'por-confirmar']],
  [['tienen shampoo', 'por-confirmar']],
  [['venden zapatos?', 'desconocido', /zapatos/]],
  [['que venden', 'que-venden', /accesorios/]],
  [['¿Qué accesorios tienen?', 'disponible', /lentes de sol/]],
  [['Buscar un producto', 'buscar'], ['labial vino mate', 'disponible', /vino mate/]],
  [['Buscar un producto', 'buscar'], ['aspiradoras', 'desconocido', /aspiradoras/]],
  // Marcas
  [['¿Qué marcas tienen?', 'marcas'], ['Marcas de labiales', 'marcas-categoria', /Rouge Mía/]],
  [['¿Tienen Maybelline?', 'marca-otra', /Maybelline/]],
  [['tienen labiales mac', 'marca-otra', /MAC/]],
  [['¿Tienen productos de Rouge Mía?', 'marca', /labiales/]],
  [['¿Tienen labiales?', 'disponible'], ['de que marcas?', 'marcas-categoria', /Rouge Mía/]],
  // Asesoría
  [['Encontrar mi base', 'paso-piel'], ['Grasa', 'paso-venas'], ['Verdes', 'base-final', /mate.*dorado/s]],
  [['Encontrar mi base', 'paso-piel'], ['¿a qué hora cierran?', 'horario', /20:00.*seguimos/s], ['mixta', 'paso-venas'], ['no se', 'ayuda-venas'], ['plateado', 'base-final', /satinado.*rosado/s]],
  [['Encontrar mi base', 'paso-piel'], ['no sé', 'ayuda-piel', /lávate/], ['se me brilla la frente', 'paso-venas', /mixta/]],
  [['encontrar mi base', 'paso-piel'], ['ya no', 'cancelar']],
  [['¿Qué labial me queda si soy morena?', 'labial-tez', /morena/], ['azules', 'labial-final', /cereza/]],
  [['que tono de labial me recomiendas', 'labial-venas', null, /media tarde/], ['verdes', 'labial-final', /coral/]],
  [['tengo la piel grasa, que base uso?', 'piel', /mate/], ['si', 'paso-venas'], ['de los dos', 'base-final', /mate.*neutro/s]],
  [['soy de piel seca', 'piel', /luminoso/], ['no gracias', 'no']],
  [['donde me pongo el rubor', 'rubor'], ['redondo', 'rubor-rostro', /diagonal/]],
  [['¿Qué rubores tienen?', 'disponible', /rubores/]],
  [['Busco un regalo para mi mamá', 'kit-regalo', /paleta de sombras/]],
  [['tengo una boda, qué me recomiendas?', 'kit-fiesta', /pestañas postizas/]],
  [['Armar un kit', 'kit'], ['oficina', 'kit-oficina', /delineador café/]],
  [['quiero armar un look', 'kit'], ['para una fiesta', 'kit-fiesta', /labial rojo/]],
  [['arma mi look', 'kit']],
  [['que color de uñas me recomiendas', 'esmalte-consejo', /nude/]],
  [['cómo hago para que me dure el esmalte', 'truco', /capas delgadas/]],
  [['como me pongo las pestañas postizas', 'truco', /pegamento/]],
  [['me salieron ronchas con una crema', 'salud', /dermat/]],
  // De la segunda ronda: preguntas que fallaron con la primera versión
  [['mi piel es muy seca y se me cuartea la base', 'piel', /luminoso/, /cartera/]],
  [['tienen algo para cubrir ojeras', 'disponible', /correctores/]],
  [['Me gusta el tono vino, lo tienen?', 'color', /vino/], ['labial', 'disponible', /labiales.*en vino/s]],
  [['quiero uñas rojas', 'disponible', /esmaltes.*rojas/s]],
  [['me recomiendas un rubor para piel morena?', 'rubor-tez', /terracota/]],
  [['tienen rubor en crema', 'disponible', /rubores.*en crema/s, /cuidado de la piel/]],
  [['con qué quito el rímel', 'truco', /micelar/]],
  [['¿Tienen brochas?', 'disponible'], ['para que sirve cada una', 'truco', /rubor/]],
  [['necesito un corrector y una esponja', 'disponible', /correctores y esponjas/]],
  [['ligas para el cabello', 'disponible'], ['cuanto valen', 'precio', /del modelo/]],
  [['Encontrar mi base', 'paso-piel'], ['grasa', 'paso-venas'], ['moradas', 'base-final'], ['y que labial combina', 'labial-final', /cereza/]],
  [['me vendieron un rubor roto', 'cambios', /ticket/]],
  [['puedo probarme el labial', 'probar']],
  [['tienen tarjetas de regalo', 'tarjeta-regalo', null, /débito/]],
  [['tienen productos veganos', 'original', /empaque/]],
  [['abren el 24?', 'horario', /Nochebuena/, null, new Date('2026-12-23T13:00:00-06:00')]],
  [['tienen base Fit Me', 'disponible', /haya base Fit Me/]],
  // De la tercera ronda: qué tipo de pregunta es, no solo de qué producto
  [['qué es un primer', 'saber', /antes de la base/, /surtido/]],
  [['cuál es la diferencia entre base y corrector', 'saber', /empareja.*ojeras/s]],
  [['cómo me pongo la base', 'saber', /difumina/]],
  [['cual es el mejor rimel', 'saber', /cepillo/]],
  [['los aretes son de acero?', 'no-se', TEL, /Sí, tenemos/]],
  [['tienen aretes de plata', 'disponible', /haya aretes de plata/]],
  [['cuantos labiales tienen', 'cuantos']],
  [['tienen glitter para la cara', 'desconocido', null, /precio/i]],
  [['tienen productos coreanos', 'desconocido', /productos coreanos/]],
  [['mis labios son muy secos, qué labial uso', 'cuidado', /cremoso/]],
  [['quiero un labial para mi boda', 'labial-ocasion', /larga duración/]],
  [['tengo piel sensible', 'cuidado', /sin perfume/]],
  [['a las 9 de la noche ya cerraron?', 'horario', /21:00 ya está cerrado/]],
  [['si voy el lunes a las 7 pm todavía los encuentro?', 'horario', /19:00 sí está abierto/]],
  [['qué días descansan', 'horario', /todos los días/]],
  [['ya fui y estaba cerrado', 'horario', TEL]],
  [['cual es la direccion para el uber', 'ubicacion']],
  [['pueden guardarme una paleta', 'apartado']],
  [['cómo guardo un producto', 'lista']],
  [['tienen algo de navidad', 'kit-regalo']],
  [['quiero poner un pedido grande para mi salón', 'mayoreo', null, /No damos ese servicio/]],
  [['ustedes fabrican los cosméticos?', 'fabrican']],
  [['¿Tienen labiales?', 'disponible'], ['sí', 'si', /color/], ['rojo', 'disponible', /labiales en rojo/]],
  // De la cuarta ronda
  [['la base me queda muy blanca', 'cuidado', /medio tono/i]],
  [['qué labial va con vestido verde', 'ropa', /vino/]],
  [['tienen rubor?', 'disponible'], ['cómo se pone?', 'rubor'], ['redonda', 'rubor-rostro']],
  [['qué va primero el corrector o la base', 'orden', /Primero la base y después el corrector/]],
  [['no sé maquillarme, por dónde empiezo', 'truco', /crema, primer/]],
  [['tengo la cara redonda, qué lentes me quedan', 'saber', /angulares/]],
  [['cómo quito el esmalte de gel', 'truco', /acetona/]],
  [['mis uñas se rompen mucho', 'truco', /cortas/]],
  [['qué hago si mi piel brilla mucho', 'piel', /mate/]],
  [['tengo labios delgados, cómo se ven más gruesos', 'truco', /delinea/]],
  [['qué me puedo llevar con 200 pesos', 'precio', /presupuesto/]],
  [['qué es lo más vendido', 'mas-vendido']],
  [['cuál es el horario del sábado y domingo', 'horario', /Sábado.*domingo/]],
  [['necesito cita?', 'cita', /No necesitas/]],
  [['me enseñan a maquillarme?', 'servicios', /No damos clases/]],
  [['tienen corrector?', 'disponible'], ['cuál me recomiendas', 'saber', /ojeras/]],
  [['¿Tienen labiales?', 'disponible'], ['no entendí', 'repetir', /labiales/], ['eso no fue lo que pregunté', 'perdon', TEL]],
  [['tienen lentes?', 'disponible'], ['de qué marca', 'marcas-sin-lista'], ['qué lentes están de moda', 'mas-vendido']],
  [['manejan bolsas para regalo', 'por-confirmar']],
  [['quiero mi tono de labial', 'labial-venas'], ['rosadas creo', 'labial-final']],
  // De la quinta ronda
  [['mi piel es mixta y tengo poros abiertos', 'piel', null, /cerramos/]],
  [['cuánto dura abierto un rímel', 'truco', /3 a 6 meses/, /cerramos/]],
  [['cuánto tarda en secar el esmalte', 'truco', /10 minutos/]],
  [['cómo hago ojos ahumados', 'truco', /difumina/]],
  [['me voy a casar', 'kit-fiesta']],
  [['tienen terminal', 'pago']],
  [['si no me gusta lo puedo regresar', 'cambios']],
  [['Encontrar mi base', 'paso-piel'], ['me brilla todo', 'paso-venas'], ['moraditas', 'base-final'], ['y dónde la compro?', 'ubicacion']],
  [['tienen diademas?', 'disponible'], ['de qué color', 'colores', /diademas/]],
  [['lentes de sol', 'disponible'], ['protegen del sol?', 'truco', /UV400/]],
  [['bases', 'disponible'], ['líquida', 'disponible', /bases líquidas/]],
  // Trato
  [['Gracias', 'gracias']],
  [['hola buenas tardes', 'saludo']],
  [['holaaaa', 'saludo']],
  [['¿eres un robot?', 'robot']],
  [['no sirves', 'queja', TEL]],
  [['asdfgh qwerty', 'duda'], ['zxcvb plop', 'derivar', TEL]],
  [['¿Tienen labiales?', 'disponible'], ['gracias', 'gracias']],
  [['¿Son originales?', 'original']],
  [['cuantos años tienen', 'historia', /15 años/]],
];

const ver = process.argv.includes('-v');
let fallas = 0, pasos = 0;
const revisa = (m, q, temas, si, no, ahora = MIERCOLES) => {
  const r = pensar(q, m, ahora), t = r.textos.join(' ');
  const malos = [];
  for (const x of [temas].flat()) if (x && !r.temas.includes(x)) malos.push(`esperaba «${x}» y salió «${r.temas}»`);
  if (si && !si.test(t)) malos.push(`falta ${si}`);
  if (no && no.test(t)) malos.push(`sobra ${no}`);
  if (/undefined|null|NaN|  |\.\.|\s[.,?]/.test(t)) malos.push('texto roto');
  if (!r.opciones.length) malos.push('sin opciones');
  pasos++;
  if (malos.length) fallas++;
  if (malos.length || ver) console.log(`${malos.length ? '✗' : '✓'} ${q}\n    → ${t}${malos.length ? `\n    ${malos.join('; ')}` : ''}`);
  return r;
};
for (const platica of PLATICAS) { const m = memoriaNueva(); for (const [q, ...resto] of platica) revisa(m, q, ...resto); }

// Con productos puestos en el panel, Gulu sabe su precio y si hay; lo demás sigue igual.
const CON_PANEL = [
  [['¿Tienen labial mate rosa en tienda?', 'panel', /acaba de llegar.*disponible.*\$129/], ['¿y cuánto cuesta?', 'panel', /cuesta \$129 y está disponible/, /acaba de llegar/], ['¿A qué hora cierran?', 'horario']],
  [['cuanto cuesta la base en barra', 'panel', /no lo tengo aquí; te lo dicen en el 33 1467 0656/]],
  [['cuanto cuesta el labial mate', 'panel', /\$129/]],
  [['a como esta el labial mate rosa', 'panel', /\$129/]],
  [['cuanto cuestan los labiales', 'precio', /Labial mate rosa \(\$129\)/]],
  [['tienen labiales?', 'disponible', /varias marcas/]],
  [['¿Tienen rímel volumen en tienda?', 'panel', /\$89\.50/]],
  [['¿Tienen base en barra en tienda?', 'panel', /El precio te lo dicen/]],
  [['¿Cuándo vuelven a tener lentes de sol de colores?', 'panel-agotado', /agotado.*33 1467 0656/], ['Dejar mi pregunta', 'formulario']],
  [['¿qué llegó?', 'novedades', /Labial mate rosa \(\$129\)/]],
  [['cuanto cuestan las cosmetiqueras', 'precio', /no lo tengo aquí/]],
  [['¿cómo me pongo el labial mate rosa?', null, null, /disponible en la tienda/]],
  [['¿Tienen esmalte rojo?', 'disponible', null, /labial/i]],
];
conocerPanel([
  { id: 'mio-1', nombre: 'Labial mate rosa', grupo: 'Maquillaje', precio: 129, nuevo: true },
  { id: 'mio-2', nombre: 'Rímel Volumen', grupo: 'Maquillaje', precio: 89.5 },
  { id: 'base-en-barra', nombre: 'Base en barra', grupo: 'Maquillaje', nuevo: true },
  { id: 'lentes-de-sol-de-colores', nombre: 'Lentes de sol de colores', grupo: 'Accesorios', agotado: true },
  { id: 'cosmetiqueras', nombre: 'Cosmetiqueras', grupo: 'Accesorios', precio: 99, quitada: true },
]);
for (const platica of CON_PANEL) { const m = memoriaNueva(); let r; for (const [q, ...resto] of platica) r = revisa(m, q, ...resto); if (r.formulario && r.formulario.producto !== 'Lentes de sol de colores') { fallas++; console.log(`✗ el formulario debía llevar el producto del panel y llevó «${r.formulario.producto}»`); } }
conocerPanel([]);

// Todo lo que la página manda al chat con un botón debe tener respuesta propia.
for (const p of productos) {
  revisa(memoriaNueva(), `¿Tienen ${p.nombre.toLowerCase()} en tienda?`, 'disponible');
  for (const t of p.tinte?.tonos ?? []) revisa(memoriaNueva(), `¿Tienen ${p.nombre.toLowerCase()} ${t.colores.length > 1 ? 'en tonos' : 'en tono'} ${t.nombre.toLowerCase()} en tienda?`, 'tono');
}
for (const c of marcas) { for (const x of c.marcas) revisa(memoriaNueva(), `¿Tienen productos de ${x.nombre}?`, 'marca'); revisa(memoriaNueva(), `¿Qué marcas de ${c.categoria.toLowerCase()} tienen?`, 'marcas-categoria'); }
for (const k of kits) revisa(memoriaNueva(), `Quiero armar un kit ${k.nombre.toLowerCase()}`, `kit-${k.id}`);

// Ningún botón que ofrezca Gulu puede llevar a un callejón sin salida.
const vistos = new Set(), cola = INICIO.map((o) => [memoriaNueva(), o]);
while (cola.length) {
  const [m, o] = cola.shift();
  if (typeof o !== 'string') continue;
  const llave = `${m.paso ?? ''}|${o}`;
  if (vistos.has(llave)) continue;
  vistos.add(llave);
  const r = revisa(m, o);
  if (['duda', 'derivar', 'desconocido', 'repite'].includes(r.temas[0])) { fallas++; console.log(`✗ botón sin respuesta: ${o}`); }
  r.opciones.forEach((x) => cola.push([structuredClone({ ...m, producto: undefined }), x]));
}
console.log(`${pasos - fallas} de ${pasos} respuestas correctas (${vistos.size} botones recorridos)`);
process.exit(fallas ? 1 : 0);
