/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        terracotta: '#C07F4E', // for highlights / buttons
        darkBrown: '#72422C', // headings / navbar
        cream: '#F4EBEB', // general background
        grayBeige: '#A0938A', // secondary text / subtle backgrounds
        deepBrown: '#492F23', // accent / footer
      },
    },
  },
  plugins: [],
};
