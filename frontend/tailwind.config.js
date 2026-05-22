/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: "#165DFF",
        success: "#00B42A",
        warning: "#FF7D00",
        pending: "#86909C",
      },
    },
  },
  plugins: [],
};
