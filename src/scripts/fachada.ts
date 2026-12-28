// La vitrina de la fachada sigue el horario de la tienda: con luces mientras está abierta y a media luz cuando cierra.
// El cartel dice a qué hora cierra o abre. El cambio se ve la primera vez que la vitrina aparece en pantalla.
import { letrero } from './estado';
import { motionOK } from './util';

export function initVitrina() {
  const v = document.querySelector<HTMLElement>('.vitrina');
  const cartel = v?.querySelector<HTMLElement>('[data-cartel]');
  if (!v || !cartel) return;
  const [titulo, detalle] = [cartel.querySelector('strong')!, cartel.querySelector('span')!];
  let vista = !motionOK();
  const pinta = () => {
    const l = letrero();
    titulo.textContent = l.titulo;
    detalle.textContent = l.detalle;
    cartel.hidden = false;
    // Antes de verla está al revés: así se alcanza a ver cómo se encienden o se apagan las luces.
    v.classList.toggle('apagada', vista ? !l.abierto : l.abierto);
  };
  pinta();
  setInterval(pinta, 60_000);
  if (vista) return;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    vista = true;
    v.classList.add('vista');
    pinta();
  }, { threshold: 0.6 }).observe(v);
}
