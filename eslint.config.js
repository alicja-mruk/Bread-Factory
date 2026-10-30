// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const preferArrowFunctions = require('eslint-plugin-prefer-arrow-functions');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // The project style is `const name = () => {}` instead of `function name() {}`.
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'prefer-arrow-functions': preferArrowFunctions },
    rules: {
      'prefer-arrow-functions/prefer-arrow-functions': ['error', { returnStyle: 'unchanged' }],
    },
  },
  {
    // Jest mock factories must use require() because they run before imports are available.
    files: ['src/test/setup.ts'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
]);
