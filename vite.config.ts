import { defineConfig, type Plugin } from 'vite';
import injectHTML from 'vite-plugin-html-inject';
import { fileURLToPath, URL } from 'node:url';
import { resolve } from 'node:path';
import { globSync } from 'node:fs';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const pageFiles = globSync(['index.html', 'src/pages/**/*.html']);

// Використовуємо відносний шлях замість лише імені файлу, щоб уникнути колізій
const inputEntries = pageFiles.reduce((entries, filePath) => {
  const key = filePath.replace(/\.html$/, '').replace(/\\/g, '/');
  entries[key] = resolve(rootDir, filePath);
  return entries;
}, {} as Record<string, string>);

const prefixInternalLinks = (base: string): Plugin => ({
  name: 'prefix-internal-links',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      if (base === '/') return html;
      return html
        .replace(
          /(<a\b[^>]*?\shref=")\/(?!\/|lvpuht\/)([^"]*)"/g,
          (_m, head, rest) => `${head}${base}${rest}"`
        )
        .replace(/\/public\/icons\.svg#/g, '/icons.svg#');
    },
  },
});

export default defineConfig(({ command }) => {
  const base = command === 'build' ? '/lvpuht/' : '/';

  return {
    base,
    plugins: [injectHTML(), prefixInternalLinks(base)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@styles': fileURLToPath(new URL('./src/styles', import.meta.url)),
        '@scripts': fileURLToPath(new URL('./src/scripts', import.meta.url)),
      },
    },
    build: {
      rollupOptions: {
        input: inputEntries,
      },
    },
  };
});