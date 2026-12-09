/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        // 玩家前台：沿用 scratch-card 的紅金尾牙色票（docs/design-spec.md §2.2）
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
        silver: {
          300: '#ececf4',
          400: '#c8c8d8',
          500: '#9090a4',
          700: '#5d5d72',
        },
        // 管理員後台：現代簡約白底（docs/design-spec.md §3.1，延伸 JoinRoom.vue token）
        adm: {
          bg: '#f4f5f7',
          surface: '#ffffff',
          subtle: '#f7f8fa',
          border: '#e2e5ea',
          strong: '#cfd4dc',
          text: '#1c2430',
          muted: '#5b6472',
          // 品牌紅加深：白字對比 ≥ 4.5:1
          brand: '#c8303d',
          'brand-hover': '#b42a36',
          'brand-text': '#8e1f29',
          'brand-soft': '#fde8ea',
          'brand-line': '#f6c9ce',
          ok: '#1f9d55',
          'ok-soft': '#e3f5ea',
          'ok-text': '#17703d',
          'warn-soft': '#fff8e6',
          'warn-text': '#7a4a0e',
        },
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        cjk: ['"DotGothic16"', '"Noto Sans TC"', 'system-ui', 'sans-serif'],
        adm: ['"Noto Sans TC"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        adm: '0 1px 2px rgba(20, 30, 45, 0.05), 0 8px 24px rgba(20, 30, 45, 0.08)',
      },
    },
  },
  plugins: [],
}
