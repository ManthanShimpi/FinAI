/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        finai: {
          teal: '#14b8a6', // tailwind teal-500
          mint: '#ecfdf5', // tailwind emerald-50
          dark: '#0f172a',
          gray: '#f8fafc',
        }
      }
    },
  },
  plugins: [],
}
