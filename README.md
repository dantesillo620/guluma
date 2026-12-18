# Guluma

Venta de cosméticos y accesorios, desde hace 15 años brindando belleza y seguridad a todas las mujeres.

Sitio de la tienda en Plaza Fiesta Arboledas, Guadalajara. Hecho con [Astro](https://astro.build), GSAP y Lenis.

- `/` — el sitio con la propuesta Turquesa (basada en la tienda real).
- `/propuestas` — las cinco propuestas de diseño con un selector, para presentarlas a la dueña.

## Comandos

```sh
npm install
npm run dev      # servidor local en http://localhost:4321
npm run build    # genera dist/
npm run preview  # sirve dist/ en local
npm run check    # revisa tipos
```

Cada push a `main` se publica solo en Vercel (https://guluma.vercel.app).

## Dónde está cada cosa

- `src/data/` — datos de la tienda (dirección, horario, pago, reseñas), catálogo y propuestas. **Para cambiar un dato, edita aquí**: la página, el chatbot y los datos para Google se actualizan solos.
- `src/components/` — una sección por archivo (`Hero`, `Vitrina`, `Tonos`, `Nosotras`, `Productos`, `Resenas`, `Visita`, `Cierre`, `Chatbot`…).
- `src/styles/` — CSS por sección; `temas.css` tiene los colores y tipografías de cada propuesta.
- `src/scripts/` — comportamiento: chatbot (`bot.ts`), pigmento del hero (`pigment.ts`), brillo (`shimmer.ts`), animaciones (`motion.ts`), vitrina, navegación, formulario y selector.

## Pendiente de la tienda

- Número de WhatsApp (`tienda.whatsapp`); con él se conecta el formulario y el chatbot.
- Otras formas de pago, logo, fotos propias y la lista de marcas que venden.
- Cuando la dueña apruebe el sitio, poner `publicar: true` en `src/data/tienda.ts` para que Google lo indexe.
