import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nandodesign.fssdev.com.br',
  output: 'static',
  trailingSlash: 'ignore',
  build: { inlineStylesheets: 'auto' },
  vite: { server: { fs: { allow: ['..'] } } },
});
