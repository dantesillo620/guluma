// «Arma tu look»: la ocasión acomoda los productos en la escena y el tono de labial cambia los que combinan con él.
// Los movimientos son transiciones de CSS (boutique.css, .pz): se pueden interrumpir y respetan «reducir movimiento».
import { aplicarTono } from './tonos';
import type { Lista } from './lista';

interface Datos {
  looks: { id: string; nombre: string; titulo: string; tono: string; piezas: string[]; completa: string }[];
  piezas: Record<string, { nombre: string; clave: string; tonos: Record<string, { nombre: string; color: string }> }>;
  combinaciones: Record<string, Record<string, string>>;
}

export function initLook(lista?: Lista) {
  const raiz = document.querySelector<HTMLElement>('[data-look]');
  if (!raiz) return;
  const q = <T extends HTMLElement = HTMLElement>(sel: string) => raiz.querySelector<T>(sel)!;
  const datos: Datos = JSON.parse(q('[data-datos]').textContent!);
  const escena = q('.look-esc');
  const nodos = new Map([...escena.querySelectorAll<HTMLElement>('.pz')].map((n) => [n.dataset.pieza!, n]));
  const ocasiones = [...raiz.querySelectorAll<HTMLButtonElement>('[data-ocasiones] button')];
  const tonos = [...raiz.querySelectorAll<HTMLButtonElement>('.look-tonos button')];
  const guardar = q('[data-guardar-look]');
  let look = datos.looks[0];
  let laca = look.tono;
  let elegido = false; // al tocar un tono, las ocasiones dejan de sugerir el suyo

  const tonoDe = (id: string) => (id === 'labial' ? laca : datos.combinaciones[laca][id]);
  const enOrden = () => [...look.piezas].reverse(); // el labial primero
  const claves = () => enOrden().map((id) => { const p = datos.piezas[id], t = tonoDe(id); return t && p.tonos[t] ? `${p.clave}:${t}` : p.clave; });

  function boton() {
    if (!lista) { guardar.hidden = true; return; }
    const dentro = claves().every(lista.tiene);
    guardar.classList.toggle('dentro', dentro);
    q('[data-guardar-look] [data-t]').textContent = dentro ? 'Ver mi lista' : 'Guardar todo en mi lista';
  }

  function pintar(antes: string) {
    ocasiones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === look.id)));
    tonos.forEach((b) => { const on = b.dataset.id === laca; b.setAttribute('aria-pressed', String(on)); if (on) q('[data-tono-n]').textContent = b.dataset.nombre!; });
    escena.dataset.ocasion = look.id;
    escena.className = `look-esc f-${datos.combinaciones[laca].fondo}`;
    nodos.forEach((n, id) => {
      const entra = n.classList.contains('fuera') && look.piezas.includes(id);
      n.classList.toggle('fuera', !look.piezas.includes(id));
      const t = tonoDe(id), color = t && datos.piezas[id].tonos[t]?.color;
      // Lo que apenas entra ya llega con su tono; lo que estaba a la vista cambia de color ahí mismo.
      if (color && laca !== antes) aplicarTono(n, { id: t, nombre: '', frase: '', pinta: color }, !entra);
    });
    q('[data-titulo]').textContent = look.titulo;
    q('[data-completa]').textContent = look.completa;
    q('[data-gulu]').dataset.say = `Quiero armar un kit ${look.nombre.toLowerCase()}`;
    q('[data-piezas]').replaceChildren(...enOrden().map((id) => {
      const li = document.createElement('li'), t = tonoDe(id);
      li.append(Object.assign(document.createElement('span'), { textContent: datos.piezas[id].nombre }));
      li.append(Object.assign(document.createElement('small'), { textContent: (t && datos.piezas[id].tonos[t]?.nombre) || '' }));
      return li;
    }));
    boton();
  }

  ocasiones.forEach((b) => b.addEventListener('click', () => {
    const antes = laca;
    look = datos.looks.find((l) => l.id === b.dataset.id)!;
    if (!elegido) laca = look.tono;
    pintar(antes);
  }));
  tonos.forEach((b) => b.addEventListener('click', () => {
    const antes = laca;
    laca = b.dataset.id!;
    elegido = true;
    pintar(antes);
  }));
  guardar.addEventListener('click', () => {
    if (!lista) return;
    if (claves().every(lista.tiene)) { lista.abrir(); return; }
    lista.agregar(claves(), enOrden().map((id) => nodos.get(id)!));
  });
  lista?.alCambiar(boton);
  boton();

  // Al acercarse: se cargan también los productos de las otras ocasiones, para que entren sin esperar.
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    escena.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
  }, { rootMargin: '600px' }).observe(raiz);
  // La primera vez que se ve, los productos caen en su lugar.
  escena.classList.add('espera');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); escena.classList.remove('espera'); } }, { threshold: 0.3 }).observe(escena);
}
