const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', 'android/*', 'ios/*', '.expo/*'] },
  { files: ['jest.setup.js', '**/__tests__/**'], languageOptions: { globals: { jest: 'readonly' } } },
]);
