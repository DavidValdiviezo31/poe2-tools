// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://marantle.github.io',
  base: '/poe2-item-dps',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
