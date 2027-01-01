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
          DEFAULT: '#F6F5F0',
          50: '#FDFCF9',
          100: '#F6F5F0',
          200: '#EAE7DD',
          300: '#E4E2D9',
          400: '#C9C7BD',
        },
        campus: {
          DEFAULT: '#2F6B53',
          50: '#E2F1E9',
          100: '#D6E8DF',
          600: '#477C65',
          700: '#2F6B53',
          800: '#23523F',
        },
        amberaccent: {
          DEFAULT: '#E8B86D',
          50: '#FDF7EC',
          100: '#F9EBD1',
          400: '#E8B86D',
          500: '#D49E4B',
          700: '#93641F',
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
