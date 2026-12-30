import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Windows treats d:\ and D:\ as the same folder, the bundler does not. If a
// build starts from a lower-case drive letter, some files are found under d:
// and some under D:, React ends up in the bundle twice and the site opens
// blank. Always use one spelling (upper-case drive letter) for the project.
const root = fileURLToPath(new URL('.', import.meta.url)).replace(/^[a-z]:/, (drive) =>
  drive.toUpperCase(),
);

/**
 * main.jsx waits for the store settings before it loads the app, so on a
 * slow phone the app's files only started downloading after that wait.
 * This lists them in index.html as modulepreload: the browser fetches them
 * from the first moment, and still runs them only when main.jsx imports App.
 */
function preloadAppShell() {
  return {
    name: 'preload-app-shell',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html;
        const app = Object.values(bundle).find(
          (file) =>
            file.type === 'chunk' &&
            file.facadeModuleId?.replaceAll('\\', '/').endsWith('/src/app/App.jsx'),
        );
        if (!app) throw new Error('preload-app-shell: the App chunk was not found');
        const files = new Set();
        const add = (name) => {
          if (files.has(name)) return;
          files.add(name);
          bundle[name]?.imports?.forEach(add);
        };
        add(app.fileName);
        return [...files].map((name) => ({
          tag: 'link',
          attrs: { rel: 'modulepreload', crossorigin: true, href: '/' + name },
          injectTo: 'head',
        }));
      },
    },
  };
}

export default defineConfig({
  root,
  plugins: [react(), tailwindcss(), preloadAppShell()],
  resolve: {
    alias: {
      '@': `${root}src`,
    },
  },
  server: {
    port: 5173,
    strictPort: true,
  },
  preview: {
    port: 4173,
  },
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // React must exist exactly once. Left to itself the bundler
            // sometimes split it across two files, and the site then opened
            // blank ("Cannot read properties of null (reading 'useEffect')").
            {
              name: 'react',
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
