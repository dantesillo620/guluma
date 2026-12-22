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

- Página principal (`/`): diseño «Boutique» — `src/pages/index.astro`, `src/layouts/Boutique.astro`, `src/components/boutique/`, `src/styles/boutique.css` y `src/scripts/boutique.ts`. Tipografías: Marcellus (títulos, como el logo) y Familjen Grotesk. El probador 3D de esmalte está en `src/scripts/una3d.ts` (Three.js, con la geometría de tip de Nails_Ivonne) y se descarga solo al llegar a esa sección; la asesoría rápida toma sus datos de `src/data/asesoria.ts`.
- `/propuestas`: las cinco propuestas anteriores, con su selector (`src/components/Landing.astro` y el resto de `src/components/`).

- `src/data/` — datos de la tienda (dirección, horario, pago, reseñas), catálogo y propuestas. **Para cambiar un dato, edita aquí**: la página, el chatbot y los datos para Google se actualizan solos.
- `src/components/` — una sección por archivo (`Hero`, `Vitrina`, `Tonos`, `Nosotras`, `Catalogo`, `Resenas`, `Visita`, `Cierre`, `Chatbot`…).
- `src/assets/catalogo/` — fotos ilustrativas del catálogo y la vitrina, de bancos con licencia libre. Sus autores y licencias están en `src/data/fotos.ts` y se muestran en el pie de página («Imágenes ilustrativas · créditos»).
- Logotipo: recreado del letrero del local, en trazos vectoriales (`src/data/logo.ts`, componente `Logo.astro`, `public/logo.svg` y `public/favicon.svg`). La «G» es de Great Vibes y «uluma» de Marcellus (licencia OFL). Si la tienda tiene el archivo original del logo, conviene usarlo.
- `src/styles/` — CSS por sección; `temas.css` tiene los colores y tipografías de cada propuesta.
- `src/scripts/` — comportamiento: chatbot (`bot.ts`), pigmento del hero (`pigment.ts`), brillo (`shimmer.ts`), animaciones (`motion.ts`), vitrina, navegación, formulario y selector.

## Pendiente de la tienda

- Confirmar el horario: la página de la plaza dice lunes a domingo de 11:00 a 20:30 (es el que usa el sitio) y Google Maps dice lunes a sábado de 11:00 a 20:00 y domingo de 12:00 a 19:00.
- Confirmar si el 33 1467 0656 tiene WhatsApp (`tienda.whatsapp`); con él se conecta el formulario y el chatbot.
- La lista de marcas que venden.
- Fotos propias de la tienda y sus productos: reemplazan las ilustrativas (mismo nombre de archivo en `src/assets/catalogo/`, o cambia `foto` en `src/data/catalogo.ts`) y se quitan sus créditos de `src/data/fotos.ts`.
- Cuando la dueña apruebe el sitio, poner `publicar: true` en `src/data/tienda.ts` para que Google lo indexe.
