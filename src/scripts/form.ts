// Formulario «¿Buscas algo en específico?»: por ahora solo valida y muestra cómo se verá la confirmación.
import { $ } from './util';

export function initForm() {
  const form = $<HTMLFormElement>('pregunta');
  const ok = $('ok');
  if (!form || !ok) return;
  const campos: Array<[string, string]> = [['f-nombre', 'tu nombre'], ['f-tel', 'tu teléfono'], ['f-prod', 'el producto o la marca que buscas']];
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = (id: string) => $<HTMLInputElement>(id)?.value.trim() ?? '';
    ok.hidden = false;
    campos.forEach(([id]) => $(id)?.setAttribute('aria-invalid', String(!val(id))));
    const faltan = campos.filter(([id]) => !val(id));
    if (faltan.length) {
      const nombres = faltan.map(([, n]) => n);
      ok.textContent = `Falta ${nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres.at(-1) : nombres[0]}.`;
      $(faltan[0][0])?.focus();
      return;
    }
    ok.textContent = `Gracias, ${val('f-nombre')}. Así se verá la confirmación de tu pregunta por «${val('f-prod')}». En esta vista previa no se envía nada.`;
    form.reset();
  });
}
