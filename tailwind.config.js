/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
    "./services/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: "#111111",
        secondary: "#F5F5F5",
        accent: "#FFD700",
        muted: "#999999",
        card: "#FFFFFF",
        border: "#EEEEEE",
      },
    },
  },
  plugins: [],
};