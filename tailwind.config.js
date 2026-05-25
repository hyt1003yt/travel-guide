/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#5B8CB8',
        'primary-light': '#A0B4C8',
        'primary-pale': '#E8F0F8',
        background: '#F5F6F8',
        'text-main': '#2C3E50',
        'text-secondary': '#7F8C8D',
      },
    },
  },
  plugins: [],
};
