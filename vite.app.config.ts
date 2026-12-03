import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/** app.fiskone.com: the back office's sign-in page (app/), built to dist-app/. */
export default defineConfig({
  root: resolve(import.meta.dirname, 'app'),
  server: { port: 4300 },
  build: {
    outDir: resolve(import.meta.dirname, 'dist-app'),
    emptyOutDir: true,
    // No data: URLs: the Content Security Policy (firebase.json) allows this site only.
    assetsInlineLimit: 0,
  },
});
