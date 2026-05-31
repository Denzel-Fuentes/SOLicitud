/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#F5F0FF',
          100: '#EDE0FF',
          200: '#D4B8FF',
          300: '#BA8FFF',
          400: '#9F66FF',
          500: '#7F0FFF',
          600: '#6B00DB',
          700: '#51009F',
          800: '#3D0077',
          900: '#290050',
        },
        accent: '#FF9F32',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
