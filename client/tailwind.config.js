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
          900: '#0B2A5B',
          950: '#071D40',
        },
        gold: {
          500: '#F5B727',
          600: '#D99E1B',
        },
      },
    },
  },
  plugins: [],
}