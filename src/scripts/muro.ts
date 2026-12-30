// Muro de marcas: al elegir una categoría se quedan encendidas las marcas que la tienen y las demás se atenúan.
export function initMuro() {
  const filtros = document.querySelector<HTMLElement>('[data-muro-filtros]');
  const dice = document.querySelector<HTMLElement>('[data-muro-dice]');
  if (!filtros || !dice) return;
  const botones = [...filtros.querySelectorAll<HTMLButtonElement>('button')];
  const marcas = [...document.querySelectorAll<HTMLElement>('.muro-marcas [data-cats]')];
  const inicial = dice.textContent;
  filtros.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    botones.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const cat = b.dataset.cat!;
    marcas.forEach((m) => m.classList.toggle('apagada', cat !== '' && !m.dataset.cats!.split('|').includes(cat)));
    dice.textContent = cat ? `${b.textContent!.trim()}: ${marcas.filter((m) => !m.classList.contains('apagada')).map((m) => m.dataset.nombre).join(', ')}.` : inicial;
    b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
}
