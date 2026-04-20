/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        ink: {
          50:  '#f0f0ff',
          100: '#e2e1ff',
          200: '#cac8fe',
          300: '#a9a6fd',
          400: '#8a83fb',
          500: '#6e64f7',
          600: '#5a47ed',
          700: '#4c38d9',
          800: '#3e2eb0',
          900: '#35298c',
          950: '#1f1659',
        },
        amber: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        surface: {
          50:  '#fafafe',
          100: '#f3f3fb',
          200: '#ebebf7',
          800: '#1a1835',
          900: '#110f2b',
          950: '#0a091b',
        },
      },
      boxShadow: {
        card:   '0 1px 3px rgba(0,0,0,.06), 0 4px 16px rgba(0,0,0,.04)',
        glow:   '0 0 24px rgba(110, 100, 247, .25)',
        'glow-sm': '0 0 10px rgba(110, 100, 247, .18)',
      },
      animation: {
        'fade-up':   'fadeUp .35s ease both',
        'fade-in':   'fadeIn .25s ease both',
        'scale-in':  'scaleIn .2s ease both',
        'slide-in':  'slideIn .3s ease both',
      },
      keyframes: {
        fadeUp:   { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:   { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        scaleIn:  { '0%': { opacity: 0, transform: 'scale(.95)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
        slideIn:  { '0%': { opacity: 0, transform: 'translateX(-12px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
};
