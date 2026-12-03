/* global __dirname */
const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  globalIgnores(['.expo/', 'android/', 'ios/', 'dist/', 'coverage/', 'expo-env.d.ts']),
  expoConfig,
  {
    files: ['**/*.{ts,tsx}'],
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    files: ['{app,src}/**/*.{js,jsx,ts,tsx}'],
    ignores: ['**/*.{test,spec}.{js,jsx,ts,tsx}', '**/__tests__/**'],
    rules: {
      'import/no-restricted-paths': [
        'error',
        {
          basePath: __dirname,
          zones: [
            { target: './src', from: './app', message: 'Route files compose the application.' },
            {
              target: ['./app', './src/features'],
              from: './src/services',
              except: ['./contracts'],
              message: 'Compose service adapters in src/bootstrap and consume service contracts.',
            },
            {
              target: './src/features',
              from: './src/bootstrap',
              message: 'Inject dependencies from the route or application shell.',
            },
            {
              target: ['./src/ui', './src/services'],
              from: ['./src/bootstrap', './src/features'],
              message: 'Keep shared UI and services independent of app composition and features.',
            },
            {
              target: './src/ui',
              from: './src/services',
              message: 'Pass data to shared UI through props.',
            },
            {
              target: './src/services',
              from: './src/ui',
              message: 'Keep UI out of service modules.',
            },
            {
              target: './src/services/contracts',
              from: './src/services',
              except: ['./contracts'],
              message: 'Service contracts are independent of adapters.',
            },
            {
              target: ['./src/domain', './src/diagnostics', './src/config.ts'],
              from: ['./src/bootstrap', './src/features', './src/services', './src/ui'],
              message: 'Keep domain, diagnostics, and config independent of higher layers.',
            },
          ],
        },
      ],
    },
  },
  prettierConfig,
]);
