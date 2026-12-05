/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif',
        ],
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        display: ['"Playfair Display"', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
      },
      colors: {
        brand: {
          navyDeep: '#0F1E33',
          navyMid: '#162B49',
          navy: '#1B365D',
          navyHover: '#132847',
          mist: '#EBF0F6',
          mistBorder: '#D5DFEC',
          ivory: '#FAF9F6',
          brass: '#C89B3C',
          ink: '#0F172A',
          muted: '#475569',
        },
      },
    },
  },
  plugins: [],
};
