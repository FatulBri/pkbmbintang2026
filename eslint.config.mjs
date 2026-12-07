import parser from '@babel/eslint-parser';
import accessibility from 'eslint-plugin-jsx-a11y';

export default [{
  files: ['**/*.tsx'],
  languageOptions: { parser, parserOptions: {
    requireConfigFile: false,
    babelOptions: { plugins: [["@babel/plugin-syntax-typescript", { isTSX: true }]] },
  } },
  plugins: { 'jsx-a11y': accessibility },
  rules: accessibility.configs.recommended.rules,
}];
