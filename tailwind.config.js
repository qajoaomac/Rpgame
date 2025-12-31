/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: '#fef9f0',
          100: '#fef3e0',
          200: '#fce5c1',
          300: '#f9d19a',
          400: '#f5b872',
          500: '#f19e4a',
          600: '#e8822a',
          700: '#c1651f',
          800: '#9a501d',
          900: '#7c421a',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}

