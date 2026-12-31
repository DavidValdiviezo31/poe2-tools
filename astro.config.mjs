// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://davidvaldiviezo31.github.io',
  base: '/poe2_dps-calc',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
