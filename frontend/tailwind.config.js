/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0A0A0C',
        charcoal: {
          DEFAULT: '#111115',
          soft: '#16161B',
          elevated: '#1C1C23',
        },
        ivory: {
          DEFAULT: '#F5F1E8',
          soft: '#DDD6C9',
          muted: '#B5AEA0',
        },
        stone: {
          subtle: '#847E74',
        },
        champagne: {
          DEFAULT: '#D4AF6A',
          light: '#E8CC95',
          deep: '#A68344',
        },
        emeraldSoft: '#5BB381',
        crimsonSoft: '#D16666',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 24px 80px rgba(0, 0, 0, 0.55)',
        goldGlow: '0 0 0 1px rgba(212, 175, 106, 0.28), 0 16px 48px rgba(212, 175, 106, 0.08)',
      },
    },
  },
  plugins: [],
};
