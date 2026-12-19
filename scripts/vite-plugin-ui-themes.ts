/**
 * Hub `ui-themes` runtime Vite plugin
 * -----------------------------------
 * Exposes `vendor/ui-themes/` at `./vendor/ui-themes/` in both dev (`vite`)
 * and build (`dist/vendor/ui-themes/`) so `ThemeEngine` can dynamically load
 * `manifest.json` and theme stylesheets at runtime.
 *
 * Registered before `precachePlugin()` so `dist/vendor/ui-themes/**` is
 * automatically included in `dist/sw.js` for offline-first installs.
 */

import { cpSync, createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

const URL_PREFIX = '/vendor/ui-themes/';
const MIME_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

function isRuntimeAsset(src: string): boolean {
  return !src.endsWith('.md');
}

export function uiThemesPlugin(): Plugin {
  let rootDir = process.cwd();
  let outDir = 'dist';

  return {
    name: 'hub-ui-themes-runtime',
    configResolved(config) {
      rootDir = config.root;
      outDir = config.build.outDir;
    },
    configureServer(server) {
      const vendorRoot = resolve(rootDir, 'vendor', 'ui-themes');
      server.middlewares.use((req, res, next) => {
        const reqPath = (req.url ?? '').split('?')[0];
        if (!reqPath.startsWith(URL_PREFIX)) {
          next();
          return;
        }
        const relPath = reqPath.slice(URL_PREFIX.length);
        const target = resolve(vendorRoot, relPath);
        if (!target.startsWith(vendorRoot + sep) || !existsSync(target) || statSync(target).isDirectory()) {
          next();
          return;
        }
        res.setHeader('Content-Type', MIME_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream');
        createReadStream(target).pipe(res);
      });
    },
    writeBundle() {
      const src = resolve(rootDir, 'vendor', 'ui-themes');
      const dest = resolve(rootDir, outDir, 'vendor', 'ui-themes');
      if (!existsSync(src)) return;
      cpSync(src, dest, { recursive: true, filter: isRuntimeAsset });
    },
  };
}
