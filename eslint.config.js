import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results', 'kiddash-mock-backend'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Screens must go through src/api (docs/mock-api.md rule 1).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/kiddash-mock-backend/**'],
              message: 'Import data only from src/api (see docs/mock-api.md).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/api/client.ts', 'src/api/types.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  prettier,
);
