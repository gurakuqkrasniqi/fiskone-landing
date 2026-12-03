import { defineConfig, type Plugin } from 'vite';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = __dirname;

/** Every page of the site: index.html, the pages next to it and the guides (udhezues/*.html). */
const pages = Object.fromEntries(
  [
    ...readdirSync(root).filter((f) => f.endsWith('.html')),
    ...readdirSync(resolve(root, 'udhezues')).filter((f) => f.endsWith('.html')).map((f) => `udhezues/${f}`),
  ].map((f) => [f.replace(/\.html$/, '').replace('/', '-'), resolve(root, f)]),
);

/**
 * Where "Kyçu" leads: the back office (ADR 0062). The dev server points at the local back
 * office (port 4300); FISKONE_APP_URL overrides both.
 */
function appUrl(command: 'serve' | 'build'): string {
  const url = process.env['FISKONE_APP_URL'] ?? (command === 'serve' ? 'http://localhost:4300' : 'https://app.fiskone.com');
  if (!/^https?:\/\/[^\s"'<>]+$/.test(url)) throw new Error(`FISKONE_APP_URL must be an http(s) address, got "${url}"`);
  return url.replace(/\/+$/, '');
}

/** The shared header and footer, written once in partials/, put into every page. */
function partials(app: string): Plugin {
  const read = (name: string) => readFileSync(resolve(root, 'partials', `${name}.html`), 'utf8').replaceAll('%APP_URL%', app);
  return {
    name: 'fiskone-partials',
    // 'pre': before Vite processes the page, so the script in the footer gets bundled.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('<!--#header-->', read('header')).replace('<!--#footer-->', read('footer')),
    },
  };
}

/** Dev server: /vecorite → vecorite.html, like Firebase Hosting's cleanUrls. */
function cleanUrls(): Plugin {
  return {
    name: 'fiskone-clean-urls',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = (req.url ?? '/').split('?');
        if (path && path !== '/' && !path.includes('.') && existsSync(resolve(root, `.${path}.html`))) {
          req.url = `${path}.html${query ? `?${query}` : ''}`;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path, query] = (req.url ?? '/').split('?');
        if (path && path !== '/' && !path.includes('.') && existsSync(resolve(root, 'dist', `.${path}.html`))) {
          req.url = `${path}.html${query ? `?${query}` : ''}`;
        }
        next();
      });
    },
  };
}

export default defineConfig(({ command }) => ({
  plugins: [partials(appUrl(command)), cleanUrls()],
  build: {
    // No assets inlined as data: URLs (fonts, images): the Content Security Policy
    // (firebase.json) allows fonts and scripts from this site only.
    assetsInlineLimit: 0,
    rollupOptions: { input: pages },
  },
}));
