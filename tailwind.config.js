/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: '#FFD700',
        'gold-hover': '#D6B600',
        'gold-pressed': '#B89C00',
      }
    },
  },
  plugins: [],
}
