// Productos recortados sobre fondo transparente (src/assets/recortes), fotos de la portada (src/assets/portada) y fotos en
// grises con su máscara para los productos que cambian de tono (src/assets/tonos).
import type { ImageMetadata } from 'astro';

const recortes = import.meta.glob<{ default: ImageMetadata }>('../assets/recortes/*.webp', { eager: true });
const portada = import.meta.glob<{ default: ImageMetadata }>('../assets/portada/*.webp', { eager: true });
const tonos = import.meta.glob<{ default: ImageMetadata }>('../assets/tonos/*.webp', { eager: true });

function busca(grupo: Record<string, { default: ImageMetadata }>, nombre: string, carpeta: string) {
  const clave = Object.keys(grupo).find((p) => p.endsWith(`/${nombre}.webp`));
  if (!clave) throw new Error(`Falta la imagen ${nombre}.webp en src/assets/${carpeta}`);
  return grupo[clave].default;
}

export const recorte = (nombre: string) => busca(recortes, nombre, 'recortes');
export const fotoPortada = (nombre: string) => busca(portada, nombre, 'portada');
export const fotoTono = (nombre: string) => busca(tonos, nombre, 'tonos');
