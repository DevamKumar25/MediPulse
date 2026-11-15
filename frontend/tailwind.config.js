/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          50: '#F0F9F8',
          100: '#E8F4F2',
          200: '#C7E4E0',
          500: '#19877D',
          600: '#0F6B63',
          700: '#0B544E',
          800: '#08403B',
          900: '#052A27',
        },
        primary: {
          DEFAULT: '#0F6B63',
          hover: '#0B544E',
          light: '#E8F4F2',
        },
        page: '#F5F8F8',
        accent: {
          orange: '#E8590C',
          orangeHover: '#CF4B05',
        },
        healthGreen: '#16A34A',
        dangerRed: '#DC2626',
        textDark: '#0F172A',
        textMuted: '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        'xl': '0.75rem',
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(15, 107, 99, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'card': '0 2px 12px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
