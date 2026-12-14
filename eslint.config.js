import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import i18next from 'eslint-plugin-i18next';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { i18next },
    rules: {
      // Every word a shopper sees goes through t() (English + Hindi). 'warn' while
      // areas are being translated; becomes 'error' when all are done.
      'i18next/no-literal-string': [
        'warn',
        {
          mode: 'jsx-only',
          'jsx-attributes': {
            include: [
              'label',
              'title',
              'description',
              'hint',
              'placeholder',
              'aria-label',
              'alt',
              'error',
              'noun',
              'emptyLabel',
              'action',
            ],
          },
          // Form wiring, class names and routing take ids, not words.
          callees: {
            exclude: [
              'i18n(ext)?',
              't',
              'register',
              'setValue',
              'watch',
              'getValues',
              'trigger',
              'set',
              'setParams',
              'navigate',
              'cn',
              'includes',
              'startsWith',
              'endsWith',
              'get',
              'has',
              'useTranslation',
              'toLocaleDateString',
              'formatDate',
              'Number',
              'String',
              'fieldError',
              'field',
              'update',
              'setDraft',
              'patch',
              'change',
              'error',
              'err',
              'onChange',
              'setErrors',
              'setTab',
              'setForm',
              'push',
              'join',
              'split',
              'replace',
              'padStart',
              'querySelector',
              'scrollIntoView',
              'focus',
              'toFixed',
              'slice',
              'preventDefault',
            ],
          },
          // Image sizes, links and ids are not words.
          'object-properties': { exclude: ['[A-Z_-]+', 'sizes', 'to', 'href', 'id', 'key'] },
          words: {
            exclude: [
              '[0-9!-/:-@[-\\`{-~·•–—×₹%…→←↑↓−+“”‘’✦\\s]+',
              '[A-Z_-]+',
              '[a-z][a-zA-Z0-9_.:/-]*',
              '©?\\s*Vastranchal( Studio)?',
              '\\S+@\\S+',
              'WhatsApp',
              'Instagram',
              'Google',
              'UPI',
              'GSTIN',
              'COD',
              'SKU',
              'MRP',
              'UTR',
            ],
          },
        },
      ],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
    },
  },
  {
    // Developer-only pages and scripts are not shown to shoppers.
    files: ['src/pages/dev/**', 'scripts/**', '*.config.js'],
    rules: { 'i18next/no-literal-string': 'off' },
  },
  {
    files: ['*.config.js'],
    languageOptions: { globals: globals.node },
  },
]);
