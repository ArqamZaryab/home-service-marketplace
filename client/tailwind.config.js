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
        display: [
          '"Familjen Grotesk"',
          'Inter',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"Martian Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      colors: {
        trionn: {
          canvas: '#0C0C0C',
          deep: '#040508',
          surface: '#141414',
          surfaceElevated: '#1A1A1A',
          silver: '#D8D8D8',
          graphite: '#434343',
          white: '#FFFFFF',
          black: '#000000',
        },
        status: {
          available: '#22C55E',
          busy: '#F59E0B',
          unavailable: '#EF4444',
        },
      },
      borderRadius: {
        editorial: '7px',
      },
    },
  },
  plugins: [],
};
