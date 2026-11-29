/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Lora"', 'Georgia', 'Cambria', 'serif'],
      },
      colors: {
        primary: {
          50: '#eef7f5',
          100: '#d5ebe6',
          200: '#aed6ce',
          300: '#7bbbb0',
          400: '#4a9d90',
          500: '#1b7f72',
          600: '#0f6b5e',
          700: '#0b544a',
          800: '#083e37',
          900: '#062e29',
          950: '#041d1a',
        },
        clinical: {
          canvas: '#F7F6F2',
          sand: '#EFECE4',
          ink: '#172220',
          brass: '#B07D3C',
        }
      }
    },
  },
  plugins: [],
}
