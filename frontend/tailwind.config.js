/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#08070b',
        panel: '#121118',
        card: '#181720',
        brand: '#5e43f3',
        mutedText: '#82818a',
        borderLine: '#22212c',
      }
    },
  },
  plugins: [],
}