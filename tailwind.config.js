/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#060a12',
          900: '#0b1329',
          850: '#0e1834',
          800: '#122045',
          700: '#1c2f60',
          600: '#2a4484',
        },
        charcoal: {
          900: '#11141a',
          800: '#171b23',
          700: '#222733',
          600: '#2f3545',
        },
        cyan: {
          accent: '#00e5ff',
          glow: 'rgba(0, 229, 255, 0.15)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
