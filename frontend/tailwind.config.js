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
          950: '#070D18',
          900: '#0B111E',
          850: '#0E1729',
          800: '#111C30',
          750: '#17243E',
          700: '#1E293B',
          600: '#334155',
        },
        market: {
          green: '#10B981',
          'green-dark': '#064E3B',
          red: '#EF4444',
          'red-dark': '#7F1D1D',
          blue: '#3B82F6',
          gold: '#F59E0B',
          purple: '#8B5CF6'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
