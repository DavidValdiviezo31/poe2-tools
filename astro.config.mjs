// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://davidvaldiviezo31.github.io',
  base: '/poe2-tools',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
  },
});
