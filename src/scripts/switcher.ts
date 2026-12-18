// Selector de propuestas (solo en /propuestas): cambia data-p en <html>, guarda la elección y la pone en la URL.
import { propuestas, temaPorDefecto } from '../data/propuestas';
import { $, app } from './util';

export function initSwitcher() {
  const tabs = $('tabs');
  if (!tabs) return;
  const desc = $('desc');
  const ids: string[] = propuestas.map((p) => p.id);

  const setP = (id: string, push: boolean) => {
    const p = propuestas.find((x) => x.id === id) ?? propuestas[0];
    document.documentElement.dataset.p = p.id;
    if (desc) desc.textContent = p.descripcion;
    tabs.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === p.id)));
    try { localStorage.setItem('guluma-p', p.id); } catch {}
    if (push && location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);
    app.onSwitch?.();
    app.recolor.forEach((f) => f());
  };

  tabs.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (b?.dataset.id) setP(b.dataset.id, true);
  });
  tabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const i = ids.indexOf(document.documentElement.dataset.p ?? '');
    const n = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    setP(n, true);
    $('t-' + n)?.focus();
  });

  const fromHash = () => { const h = location.hash.slice(1); return ids.includes(h) ? h : null; };
  // El script en <head> ya aplicó la propuesta; aquí se sincronizan pestañas y descripción.
  setP(document.documentElement.dataset.p ?? temaPorDefecto, false);
  addEventListener('hashchange', () => { const h = fromHash(); if (h) setP(h, false); });
}
