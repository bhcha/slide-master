import { FlatCompat } from '@eslint/eslintrc'
import typescriptSortKeys from 'eslint-plugin-typescript-sort-keys'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    plugins: {
      'typescript-sort-keys': typescriptSortKeys,
    },
    rules: {
      'typescript-sort-keys/interface': 'error',
      'typescript-sort-keys/string-enum': 'error',
    },
  },
  {
    ignores: [
      'node_modules/**/*',
      '.next/**/*',
      'next-env.d.ts',
      '*.config.ts',
      '*.config.js',
    ],
  },
]

export default eslintConfig
