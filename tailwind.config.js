/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        // 沿用 scratch-card 的紅金尾牙色票（docs/design-spec.md §2.2）
        ink: '#08050f',
        cream: '#fff4d6',
        night: {
          900: '#0f0a24',
          800: '#1a1340',
          700: '#2a1f5c',
        },
        brand: {
          400: '#ff6b76',
          500: '#e63946',
          600: '#b8222e',
          700: '#7a131c',
        },
        gold: {
          300: '#fff09a',
          400: '#ffd23f',
          500: '#f4a93a',
          700: '#b4791d',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        cjk: ['"DotGothic16"', '"Noto Sans TC"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
