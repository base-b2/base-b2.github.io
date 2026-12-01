/* Build: Quelle in src/ (nach der Umstellung auf TypeScript-Module), Ausgabe nach spiele/basebug/.
   Bis zur Umstellung liegt der Quelltext noch direkt in spiele/basebug/js/ (siehe README.md). */
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('./src', import.meta.url)),
  base: './',
  build: {
    outDir: fileURLToPath(new URL('../../spiele/basebug', import.meta.url)),
    emptyOutDir: false, /* sw.js, Bilder und Manifest bleiben liegen */
    target: 'es2020',
    sourcemap: false,
  },
});
