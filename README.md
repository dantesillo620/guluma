# Guluma

Venta de cosméticos y accesorios, desde hace 15 años brindando belleza y seguridad a todas las mujeres.

Sitio de la tienda en Plaza Fiesta Arboledas, Guadalajara. Hecho con [Astro](https://astro.build), GSAP y Lenis.

- `/` — el sitio de la tienda.
- `/panel` — demostración del panel de productos: se toma una foto, se le pone nombre y precio, y aparece en el catálogo.
- `/privacidad` — aviso de privacidad.
- `/propuestas` — las cinco propuestas de diseño con un selector, para presentarlas a la dueña.

## Comandos

```sh
npm install
npm run dev      # servidor local en http://localhost:4321
npm run build    # genera dist/
npm run preview  # sirve dist/ en local
npm run check    # revisa tipos
npm run prueba:gulu  # pruebas del chatbot (con «-- -v» muestra cada respuesta)
```

Cada push a `main` se publica solo en Vercel (https://guluma.vercel.app).

## Dónde está cada cosa

- Página principal (`/`): diseño «Boutique» — `src/pages/index.astro`, `src/layouts/Boutique.astro`, `src/components/boutique/`, `src/styles/boutique.css` y `src/scripts/boutique.ts`. Tipografías: Marcellus (títulos, como el logo) y Familjen Grotesk. La portada (`Mundos.astro`, `src/scripts/mundos.ts`) son siete «mundos», uno por categoría: el color, la palabra, el producto y las piezas que flotan se eligen en `src/data/mundos.ts`, y el producto y sus tonos salen del catálogo. El tono de labial elegido (`src/scripts/laca.ts`, tonos en `src/data/lacas.ts`) también pinta la sección de los 15 años y el labial del catálogo. La asesoría rápida toma sus datos de `src/data/asesoria.ts`. «Arma tu look» (`Look.astro`, `src/scripts/look.ts`) usa productos del catálogo: en `src/data/looks.ts` se elige qué sale en cada ocasión, en qué lugar y qué tonos combinan con cada labial. La vitrina de la fachada (`src/scripts/fachada.ts`) se enciende y se apaga con el horario de `src/data/tienda.ts`; en los días festivos de `src/scripts/estado.ts` el cartel pide llamar antes.
- Panel de demostración (`/panel`): `src/pages/panel.astro`, `src/scripts/panel.ts` y `src/styles/panel.css`. No hay servidor ni contraseña: los cambios se guardan en el navegador donde se hacen (`panel-datos.ts`) y solo ahí el catálogo, «Mi lista» y Gulu los toman en cuenta (`panel-catalogo.ts`). No sale en Google ni se enlaza desde la página. Cada producto se dibuja con `src/components/boutique/Ficha.astro`, igual que en el catálogo.
- Aviso de privacidad (`/privacidad`): `src/pages/privacidad.astro`; el corto está junto al formulario, en `Visita.astro`. No sale en Google mientras la dueña no lo revise.
- `/propuestas`: las cinco propuestas anteriores, con su selector (`src/components/Landing.astro` y el resto de `src/components/`).

- `src/data/` — datos de la tienda (dirección, horario, pago, reseñas), catálogo y propuestas. **Para cambiar un dato, edita aquí**: la página, el chatbot y los datos para Google se actualizan solos.
- `src/components/` — una sección por archivo (`Hero`, `Vitrina`, `Tonos`, `Nosotras`, `Catalogo`, `Resenas`, `Visita`, `Cierre`, `Chatbot`…).
- `src/assets/recortes/` — productos recortados sobre fondo transparente. En `src/data/catalogo.ts`, `recorte` elige la imagen y `fondo` el color de la ficha; sin `recorte` se muestra la foto completa.
- `src/assets/piezas/` — productos sueltos, sin fondo, que flotan en la portada.
- `src/assets/tonos/` — productos que cambian de tono en el catálogo (`tinte` en `src/data/catalogo.ts`, con sus colores). Cada uno lleva dos imágenes con el mismo encuadre: la foto con el producto en grises (`nombre.webp`) y su máscara (`nombre-mascara.webp`), opaca donde va el color. `labial-suelto` es el labial sin fondo de «Arma tu look». Los tonos son de ejemplo hasta tener los de las marcas reales.
- `src/assets/catalogo/` — fotos ilustrativas del catálogo y la vitrina, de bancos con licencia libre. Sus autores y licencias están en `src/data/fotos.ts` y se muestran en el pie de página («Imágenes ilustrativas · créditos»).
- Logotipo: recreado del letrero del local, en trazos vectoriales (`src/data/logo.ts`, componente `Logo.astro`, `public/logo.svg` y `public/favicon.svg`). La «G» es de Great Vibes y «uluma» de Marcellus (licencia OFL). Si la tienda tiene el archivo original del logo, conviene usarlo.
- `src/styles/` — CSS por sección; `temas.css` tiene los colores y tipografías de cada propuesta.
- `src/scripts/` — comportamiento: ventana del chatbot (`bot.ts`), lo que Gulu entiende y contesta (`gulu-cerebro.ts`), pigmento del hero (`pigment.ts`), brillo (`shimmer.ts`), animaciones (`motion.ts`), vitrina, navegación, formulario y selector.

## Pendiente de la tienda

- Confirmar si el 33 1467 0656 tiene WhatsApp y ponerlo en `tienda.whatsapp` (con lada, por ejemplo `523314670656`): el formulario pasa solo de correo a WhatsApp.
- La lista de marcas que venden: reemplaza las de ejemplo en `src/data/marcas.ts` y cambia `marcasDeEjemplo` a `false`.
- Fotos propias de la tienda y sus productos: reemplazan las ilustrativas (mismo nombre de archivo) y se quitan sus créditos de `src/data/fotos.ts`.
- Aviso de privacidad: el nombre completo de la persona o empresa responsable, que la ley pide (`tienda.responsable`), y que la dueña confirme que los datos del formulario solo se usan para contestar.
- El logotipo original, si lo tienen en archivo.
