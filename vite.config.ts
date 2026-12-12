import { defineConfig } from 'vite';
import injectHTML from 'vite-plugin-html-inject';
import { fileURLToPath, URL } from 'node:url';
import { resolve, parse } from 'node:path';
import { globSync } from 'node:fs';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const pageFiles = globSync(['index.html', 'src/pages/**/*.html']);

const inputEntries = pageFiles.reduce((entries, filePath) => {
  const { name } = parse(filePath);
  entries[name] = resolve(rootDir, filePath);
  return entries;
}, {} as Record<string, string>);

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lvpuht/' : '/',
  plugins: [injectHTML()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      '@styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
      '@scripts': fileURLToPath(new URL('./src/scripts', import.meta.url)),
      '@assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      input: inputEntries,
    },
  },
}));