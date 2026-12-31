import { defineConfig, globalIgnores } from 'eslint/config'
import astro from 'eslint-plugin-astro'
import neostandard from 'neostandard'

export default defineConfig(
  globalIgnores(['dist/', '.astro/']),
  neostandard({ ts: true, filesTs: ['**/*.astro'] }),
  astro.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs,ts,astro}'],
    rules: {
      // Keep the StandardJS 17 rules that Neostandard relaxes.
      'dot-notation': 'error',
      'n/no-deprecated-api': 'error',
      '@stylistic/comma-dangle': ['error', 'never']
    }
  },
  {
    files: ['**/*.{ts,astro}'],
    rules: {
      '@stylistic/member-delimiter-style': ['error', {
        multiline: { delimiter: 'none' },
        singleline: { delimiter: 'semi', requireLast: false }
      }]
    }
  },
  {
    files: ['**/*.astro'],
    rules: {
      '@stylistic/jsx-quotes': ['error', 'prefer-single']
    }
  }
)
