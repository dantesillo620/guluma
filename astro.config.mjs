// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://guluma.vercel.app',
  // /propuestas se genera como propuestas.html (Vercel lo sirve sin extensión).
  build: { format: 'file' },
});
