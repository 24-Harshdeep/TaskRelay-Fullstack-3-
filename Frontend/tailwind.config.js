// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // For priority tags, as seen in the mockup
        'priority-high': '#FECACA', // A soft red
        'priority-high-text': '#B91C1C',
        'priority-medium': '#FEF08A', // A soft yellow
        'priority-medium-text': '#A16207',
        'priority-low': '#D1FAE5', // A soft green
        'priority-low-text': '#065F46',
      },
      animation: {
        'in': 'fadeIn 0.2s ease-in',
        'bounce-slow': 'bounce 3s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}