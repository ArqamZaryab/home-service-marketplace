/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#064E3B',
          secondary: '#047857',
          accent: '#10B981',
          light: '#D1FAE5',
          surface: '#F8FAFC',
          ink: '#0F172A',
        },
      },
    },
  },
  plugins: [],
};
