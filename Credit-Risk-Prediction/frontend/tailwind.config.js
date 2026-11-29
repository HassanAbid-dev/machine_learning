/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#080d17",
          900: "#0c1320",
          850: "#101a29",
          800: "#152133",
        },
        line: "#223047",
        mint: "#68e2c1",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 42px rgba(104, 226, 193, 0.12)",
      },
    },
  },
  plugins: [],
};
