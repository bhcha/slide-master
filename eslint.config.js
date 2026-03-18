import typescriptSortKeys from 'eslint-plugin-typescript-sort-keys'

const eslintConfig = [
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
      'dist/**/*',
      '*.config.ts',
      '*.config.js',
    ],
  },
]

export default eslintConfig
