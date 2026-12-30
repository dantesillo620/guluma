// Pone en las fichas del catálogo lo que dice el panel de demostración. Lo usan la página principal, si en este navegador
// hay cambios (boutique.ts), y el panel, para enseñar cada producto como se verá.
import { pesos, type Ficha } from './panel-datos';

const el = (tag: string, clase: string, texto: string) => Object.assign(document.createElement(tag), { className: clase, textContent: texto });

/** Una ficha con foto propia: la misma forma que Ficha.astro, sin recorte ni tonos. */
export function nueva(f: Ficha): HTMLElement {
  const card = document.createElement('article');
  card.className = 'prod';
  card.dataset.id = f.id;
  card.dataset.propia = '';
  card.innerHTML = '<div class="ph-caja"><button type="button" class="ph" data-ver><img alt=""></button>'
    + '<button type="button" class="corazon" data-guardar aria-pressed="false"><svg aria-hidden="true"><use href="#i-corazon"/></svg></button></div>'
    + '<h3></h3><button type="button" class="preg"></button>';
  if (f.foto) card.querySelector('img')!.src = f.foto;
  return vestir(card, f);
}

/** Nombre, precio, etiqueta y pregunta a Gulu. Se puede repetir sobre la misma ficha (el panel lo hace al escribir). */
export function vestir(card: HTMLElement, f: Ficha): HTMLElement {
  const q = (s: string) => card.querySelector<HTMLElement>(s)!;
  const n = f.nombre.toLowerCase();
  card.dataset.g = f.grupo;
  card.dataset.precio = f.precio ? pesos(f.precio) : '';
  card.toggleAttribute('data-nuevo', !!f.nuevo);
  card.toggleAttribute('data-agotado', !!f.agotado);
  q('h3').textContent = f.nombre;
  q('img').setAttribute('alt', f.nombre);
  q('[data-ver]').setAttribute('aria-label', `Ver ${n} en grande`);
  q('[data-guardar]').setAttribute('aria-label', `Guardar ${n} en mi lista`);
  const preg = q('.preg');
  preg.textContent = f.agotado ? 'Preguntar cuándo llega' : 'Preguntar si hay';
  preg.setAttribute('aria-label', `${f.agotado ? 'Preguntar cuándo vuelven a tener' : 'Preguntar si tienen'} ${n}`);
  preg.dataset.say = f.agotado ? `¿Cuándo vuelven a tener ${n}?` : `¿Tienen ${n} en tienda?`;
  card.querySelectorAll('.precio,.etiqueta').forEach((x) => x.remove());
  if (f.precio) q('h3').after(el('p', 'precio', pesos(f.precio)));
  if (f.agotado || f.nuevo) q('.ph-caja').append(el('span', 'etiqueta', f.agotado ? 'Agotado' : 'Nuevo'));
  return card;
}

/** Las fichas del catálogo con los cambios del panel, en el orden de la página: primero lo nuevo, luego lo propio. */
export function conPanel(base: HTMLElement[], fichas: Ficha[]): HTMLElement[] {
  const cards = new Map(base.map((c) => [c.dataset.id!, c]));
  const propias: HTMLElement[] = [];
  for (const f of fichas) {
    const antes = cards.get(f.id);
    if (f.quitada) { cards.delete(f.id); continue; }
    if (f.foto) { if (antes) cards.set(f.id, nueva(f)); else propias.push(nueva(f)); }
    else if (antes) vestir(antes, f);
  }
  const todas = [...propias, ...cards.values()];
  const esNueva = (c: HTMLElement) => c.hasAttribute('data-nuevo');
  return [...todas.filter(esNueva), ...todas.filter((c) => !esNueva(c))];
}

/** En la página principal: cambia el catálogo antes de que arranquen los filtros y «Mi lista». */
export function aplicarPanel(fichas: Ficha[]) {
  const grid = document.getElementById('prods'), filtros = document.getElementById('filtros'), mas = document.getElementById('mas');
  if (!grid || !filtros || !mas) return;
  const cards = conPanel([...grid.querySelectorAll<HTMLElement>('.prod')], fichas);
  grid.replaceChildren(...cards);
  filtros.querySelectorAll<HTMLElement>('button[data-g]').forEach((b) => {
    const n = b.dataset.g === 'todo' ? cards.length : cards.filter((c) => c.dataset.g === b.dataset.g).length;
    b.querySelector('small')!.textContent = String(n);
    b.hidden = n === 0;
  });
  mas.querySelector('button')!.textContent = `Ver los ${cards.length} productos`;
  const nota = el('p', 'del-panel', 'Demostración: los cambios del panel solo se ven en este dispositivo. ');
  nota.append(Object.assign(document.createElement('a'), { href: '/panel', textContent: 'Volver al panel' }));
  grid.before(nota);
}
