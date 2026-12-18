// Fotos ilustrativas del catálogo (src/assets/catalogo), con licencias libres.
// CC BY pide dar crédito al autor: el pie de página lista estos créditos.
// Cuando lleguen las fotos de la tienda, reemplaza los archivos y quita los créditos que ya no apliquen.
import type { ImageMetadata } from 'astro';

const archivos = import.meta.glob<{ default: ImageMetadata }>('../assets/catalogo/*.{jpg,webp}', { eager: true });

export function foto(nombre: string): ImageMetadata {
  const clave = Object.keys(archivos).find((p) => p.endsWith('/' + nombre));
  if (!clave) throw new Error(`Falta la foto ${nombre} en src/assets/catalogo`);
  return archivos[clave].default;
}

export const creditos: { archivo: string; que: string; autor: string; fuente: string; licencia: string; licenciaUrl: string; pagina: string }[] = [
  { archivo: "vit-maquillaje.jpg", que: "Paleta y brochas", autor: "geehairimages", fuente: "Wikimedia Commons", licencia: "CC BY 2.0", licenciaUrl: "https://creativecommons.org/licenses/by/2.0/", pagina: "https://commons.wikimedia.org/w/index.php?curid=102145777" },
  { archivo: "vit-lentes.jpg", que: "Lentes de sol amarillos", autor: "Jakub Rostkowski", fuente: "StockSnap", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://stocksnap.io/photo/sunglasses-summer-EVAARS1W4M" },
  { archivo: "vit-bisuteria.jpg", que: "Aretes colgantes", autor: "W.carter", fuente: "Wikimedia Commons", licencia: "CC BY 4.0", licenciaUrl: "https://creativecommons.org/licenses/by/4.0", pagina: "https://commons.wikimedia.org/wiki/File:Arabesque_-_gold_and_kyanite_earrings,_cropped.jpg" },
  { archivo: "vit-cabello.jpg", que: "Pinzas para cabello", autor: "Gerd Fahrenhorst", fuente: "Wikimedia Commons", licencia: "CC BY 3.0", licenciaUrl: "https://creativecommons.org/licenses/by/3.0", pagina: "https://commons.wikimedia.org/wiki/File:Haarspangen.jpg" },
  { archivo: "vit-carteras.jpg", que: "Bolsas de colores", autor: "AEttwig", fuente: "Wikimedia Commons", licencia: "CC BY 4.0", licenciaUrl: "https://creativecommons.org/licenses/by/4.0", pagina: "https://commons.wikimedia.org/wiki/File:Florence_Leather_Market.jpg" },
  { archivo: "base-barra.webp", que: "Base en barra", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5947501/free-public-domain-cc0-photo" },
  { archivo: "polvo-suelto.webp", que: "Polvo suelto", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5963405/free-public-domain-cc0-photo" },
  { archivo: "polvo-compacto.jpg", que: "Polvo compacto", autor: "Shixart1985", fuente: "Wikimedia Commons", licencia: "CC BY 2.0", licenciaUrl: "https://creativecommons.org/licenses/by/2.0", pagina: "https://commons.wikimedia.org/wiki/File:Person_holds_an_open_makeup_compact_and_brush_while_applying_cosmetics_indoors.jpg" },
  { archivo: "rubor.jpg", que: "Rubor compacto", autor: "Studio 7042", fuente: "StockSnap", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://stocksnap.io/photo/makeup-brush-K00RNBNJGC" },
  { archivo: "rubores-paleta.webp", que: "Paleta de rubores", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5907321/photo-image-public-domain-brush-beauty" },
  { archivo: "sombras-nude.webp", que: "Sombras nude", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5922224/photo-image-public-domain-beauty-free" },
  { archivo: "sombras-colores.webp", que: "Sombras de colores", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5914545/image-public-domain-beauty-free" },
  { archivo: "sombras-calidas.webp", que: "Sombras cálidas", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5909126/photo-image-public-domain-brush-beauty" },
  { archivo: "brochas-vaso.jpg", que: "Brochas para rostro", autor: "Makarand Mane", fuente: "WordPress Photos", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://wordpress.org/photos/photo/3865bfd4dd/" },
  { archivo: "brocha-ovalada.jpg", que: "Brocha ovalada", autor: "Studio 7042", fuente: "StockSnap", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://stocksnap.io/photo/makeup-brush-2TI5VODVVW" },
  { archivo: "esmaltes-glitter.webp", que: "Esmaltes con glitter", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5947077/free-public-domain-cc0-photo" },
  { archivo: "esmaltes-colores.webp", que: "Esmaltes de colores", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5944541/free-public-domain-cc0-photo" },
  { archivo: "esmaltes-tonos.webp", que: "Esmaltes clásicos", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5946668/free-public-domain-cc0-photo" },
  { archivo: "lentes-blancos.jpg", que: "Lentes transparentes", autor: "Caio Resende", fuente: "StockSnap", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://stocksnap.io/photo/sunglasses-summer-1V4XONID9H" },
  { archivo: "lentes-labial-esmalte.webp", que: "Lentes, labial y esmalte", autor: "", fuente: "Rawpixel", licencia: "CC0", licenciaUrl: "https://creativecommons.org/publicdomain/zero/1.0/", pagina: "https://www.rawpixel.com/image/5944108/free-public-domain-cc0-photo" },
  { archivo: "aretes-dulce.jpg", que: "Aretes de aro", autor: "W.carter", fuente: "Wikimedia Commons", licencia: "CC BY 4.0", licenciaUrl: "https://creativecommons.org/licenses/by/4.0", pagina: "https://commons.wikimedia.org/wiki/File:Gold_hoop_earrings_with_candy_rolls_by_ASQ.jpg" },
  { archivo: "aretes-perla.jpg", que: "Aretes de piedra", autor: "", fuente: "Wikimedia Commons", licencia: "CC0", licenciaUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", pagina: "https://commons.wikimedia.org/wiki/File:Pair_of_Earrings_with_Snap-on_Covers_MET_DP167074.jpg" },
  { archivo: "collar.jpg", que: "Collar de cuentas", autor: "", fuente: "Wikimedia Commons", licencia: "CC0", licenciaUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en", pagina: "https://commons.wikimedia.org/wiki/File:Peru_-_Necklace_-_1951.169_-_Cleveland_Museum_of_Art.tif" },
  { archivo: "bolsa.jpg", que: "Bolsa de mano", autor: "Trougnouf (Benoit Brummer), Les cuirs d'Agathe", fuente: "Wikimedia Commons", licencia: "CC BY 4.0", licenciaUrl: "https://creativecommons.org/licenses/by/4.0", pagina: "https://commons.wikimedia.org/wiki/File:Leather_handbag_by_Les_cuirs_d%27Agathe_(DSC07738).jpg" },
];
