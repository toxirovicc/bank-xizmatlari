/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: '#0056D2',
        surface: '#F4F7FC',
      },
      borderRadius: {
        card: 14,
      },
    },
  },
  plugins: [],
};
