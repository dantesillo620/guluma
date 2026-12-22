// Formulario «¿Buscas algo en específico?»: valida, escribe el mensaje y lo abre en WhatsApp (si tienda.whatsapp ya tiene
// número) o en el correo. Quien pregunta revisa el mensaje y lo envía desde su propia cuenta.
import { tienda } from '../data/tienda';
import { $ } from './util';

export function initForm() {
  const form = $<HTMLFormElement>('pregunta');
  const ok = $('ok');
  if (!form || !ok) return;
  const campos: Array<[string, string]> = [['f-nombre', 'tu nombre'], ['f-tel', 'tu teléfono'], ['f-prod', 'el producto o la marca que buscas']];
  const val = (id: string) => $<HTMLInputElement>(id)?.value.trim() ?? '';
  form.addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.getAttribute('aria-invalid') === 'true' && c.value.trim()) c.setAttribute('aria-invalid', 'false');
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = false;
    campos.forEach(([id]) => $(id)?.setAttribute('aria-invalid', String(!val(id))));
    const faltan = campos.filter(([id]) => !val(id));
    ok.classList.toggle('falta', faltan.length > 0);
    if (faltan.length) {
      const nombres = faltan.map(([, n]) => n);
      ok.textContent = `Falta ${nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres.at(-1) : nombres[0]}.`;
      $(faltan[0][0])?.focus();
      return;
    }
    const mensaje = [`Hola, busco: ${val('f-prod')}.`, val('f-msg'), `¿Lo tienen en tienda?`, '', `${val('f-nombre')}, ${val('f-tel')}`].filter((l, i) => l || i === 3).join('\n');
    if (tienda.whatsapp) {
      window.open(`https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener');
      ok.textContent = `Abrimos WhatsApp con tu mensaje. Envíalo desde ahí. Si no se abrió, llámanos al ${tienda.telefono}.`;
    } else {
      location.href = `mailto:${tienda.email}?subject=${encodeURIComponent(`Busco: ${val('f-prod')}`)}&body=${encodeURIComponent(mensaje)}`;
      ok.textContent = `Abrimos tu correo con el mensaje. Envíalo desde ahí. Si no se abrió, llámanos al ${tienda.telefono}.`;
    }
  });
}
