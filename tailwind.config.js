/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E67E22', // Warm Earth Orange
          hover: '#D35400',
          light: '#F5B041',
        },
        secondary: {
          DEFAULT: '#3498DB', // Sky Blue
          hover: '#2980B9',
          light: '#85C1E9',
        },
        background: '#FAF9F6', // Off-white/Bone
        surface: '#FFFFFF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'bubble': '20px',
        'xl': '1rem',
      }
    },
  },
  plugins: [],
}
