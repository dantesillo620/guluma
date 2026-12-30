// Lo que se agrega o cambia en el panel de demostración (/panel). Vive solo en este navegador: no hay servidor y nadie más lo ve.

export interface Ficha {
  /** «mio-…» si se agregó en el panel; si no, el id del producto de ejemplo que cambia (idDe en src/data/catalogo.ts). */
  id: string;
  nombre: string;
  grupo: string;
  /** Foto recortada a 4:5, en data:image/jpeg. Un producto de ejemplo sin foto nueva conserva la suya. */
  foto?: string;
  precio?: number;
  agotado?: boolean;
  nuevo?: boolean;
  /** Producto de ejemplo que se quitó de la página. */
  quitada?: boolean;
}

export const CLAVE_PANEL = 'guluma-panel';
export const esPropia = (id: string) => id.startsWith('mio-');

/** Las propias van de la más nueva a la más vieja. */
export function leerPanel(): Ficha[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CLAVE_PANEL) ?? '[]');
    return Array.isArray(v) ? v.filter((f) => typeof f?.id === 'string' && typeof f.nombre === 'string') : [];
  } catch { return []; }
}

/** false si ya no cabe (las fotos llenan el espacio del navegador) o si el navegador no deja guardar. */
export function guardarPanel(v: Ficha[]): boolean {
  try {
    if (v.length) localStorage.setItem(CLAVE_PANEL, JSON.stringify(v)); else localStorage.removeItem(CLAVE_PANEL);
    return true;
  } catch { return false; }
}

/** «$129» o «$129.50». */
export const pesos = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
