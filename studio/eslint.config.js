import tsParser from '@typescript-eslint/parser'
import perfectionist from 'eslint-plugin-perfectionist'

const eslintConfig = [
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
        sourceType: 'module',
      },
    },
    plugins: {
      perfectionist,
    },
    rules: {
      'perfectionist/sort-enums': 'error',
      'perfectionist/sort-interfaces': 'error',
    },
  },
  {
    ignores: [
      'node_modules/**/*',
      'dist/**/*',
      'playwright-report/**/*',
      'test-results/**/*',
      '*.config.ts',
      '*.config.js',
    ],
  },
]

export default eslintConfig
