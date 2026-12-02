/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eaf2fd',
          100: '#cce3fd',
          200: '#9dc8f7',
          300: '#6aabf1',
          400: '#338ced',
          500: '#257de0',
          600: '#1b64be',
          700: '#1757ac',
          800: '#0f4a96',
          900: '#0e3d7e',
        },
        surface: {
          DEFAULT: '#ffffff',
          plane: '#f9f9f9',
          dark: '#191919',
          'dark-plane': '#0b0b0b',
        },
        ink: {
          primary: '#191919',
          secondary: '#666666',
          'primary-dark': '#efefef',
          'secondary-dark': '#9c9c9c',
        },
        status: {
          good: '#0aac23',
          warning: '#fbb315',
          serious: '#f18a59',
          critical: '#dc3c3d',
        },
        categorical: {
          1: '#257de0',
          2: '#f47230',
          3: '#00b894',
          4: '#f2a600',
          5: '#ee7fac',
          6: '#008a17',
          7: '#6a4ce2',
          8: '#ec4647',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(11,11,11,0.06), 0 1px 3px 0 rgba(11,11,11,0.08)',
        popover: '0 4px 6px -1px rgba(11,11,11,0.1), 0 2px 4px -2px rgba(11,11,11,0.1)',
      },
    },
  },
  plugins: [],
};
