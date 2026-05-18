/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        bn: ['"Hind Siliguri"', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#0f766e',
          light: '#ccfbf1',
          dark: '#0d5f59',
          soft: '#f0fdfa',
        },
      },
    },
  },
  plugins: [],
};
