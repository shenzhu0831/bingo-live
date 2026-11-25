import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'

// 瀏覽器全域（前端）
const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  navigator: 'readonly',
}

// Node 全域（後端）
const nodeGlobals = {
  process: 'readonly',
  console: 'readonly',
  Buffer: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  globalThis: 'readonly',
}

export default [
  // 忽略建置輸出與相依
  {
    ignores: ['dist/**', '**/node_modules/**', 'server/node_modules/**'],
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: browserGlobals,
    },
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
  // 後端：Node 全域
  {
    files: ['server/**/*.js'],
    languageOptions: {
      globals: nodeGlobals,
    },
  },
]
