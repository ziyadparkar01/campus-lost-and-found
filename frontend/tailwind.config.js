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
          300: '#DCD7C8',
        },
        campus: {
          DEFAULT: '#477C65',
          50: '#EEF5F1',
          100: '#D6E8DF',
          600: '#477C65',
          700: '#396552',
          800: '#2D5041',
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
          'Inter',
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
