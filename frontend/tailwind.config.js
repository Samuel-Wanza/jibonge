/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        sage: {
          50: '#f4f7f4',
          100: '#e6ede6',
          200: '#ceddce',
          300: '#a8c4a8',
          400: '#7aa67a',
          500: '#568756',
          600: '#436d43',
          700: '#365636',
          800: '#2d462d',
          900: '#263a26',
        },
        warm: {
          50: '#fdf8f0',
          100: '#faefd9',
          200: '#f4ddb0',
          300: '#ecc57f',
          400: '#e2a84d',
          500: '#d98f2c',
          600: '#c17522',
          700: '#a05c1e',
          800: '#834a1f',
          900: '#6c3d1c',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'typing': 'typing 1.2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: 0.6 }, '50%': { opacity: 1 } },
        typing: {
          '0%,100%': { opacity: 0.3 },
          '50%': { opacity: 1 },
        }
      }
    },
  },
  plugins: [],
}
