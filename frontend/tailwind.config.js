/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142B3B',
          50: '#F1F5F8',
          100: '#DCE5EC',
          200: '#B8CBD9',
          600: '#1F3D52',
          700: '#1D3E55',
          800: '#183448',
          900: '#142B3B',
          950: '#0D1E2A',
        },
        ivory: {
          DEFAULT: '#F7F5EE',
          50: '#FCFBF7',
          100: '#F7F5EE',
          200: '#ECE8DC',
          300: '#E2DFD5',
          400: '#C8C4B8',
        },
        campus: {
          DEFAULT: '#1F6A52',
          50: '#E3F2EC',
          100: '#C7E5D8',
          600: '#2F6B53',
          700: '#1F6A52',
          800: '#17523F',
        },
        amberaccent: {
          DEFAULT: '#E8B86D',
          50: '#FDF7EC',
          100: '#F9EBD1',
          400: '#E8B86D',
          500: '#D49E4B',
          700: '#8C5B14',
        },
      },
      fontFamily: {
        sans: [
          'Manrope',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
