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

export default defineConfig({
  root,
  plugins: [react(), tailwindcss()],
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
