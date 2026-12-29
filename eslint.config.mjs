import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    files: ['app.js', 'life/*.js'],
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser, THREE: 'readonly', MAP: 'readonly', LIFE: 'writable' } },
    rules: { ...js.configs.recommended.rules, 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }], 'no-empty': 'off' },
  },
  { files: ['sw.js'], ...js.configs.recommended, languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: globals.serviceworker } },
];
