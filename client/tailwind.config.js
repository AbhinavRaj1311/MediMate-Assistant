/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "ui-sans-serif", "sans-serif"],
        display: ["Sora", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        coral: {
          50: "#fff3ed",
          100: "#ffe5d8",
          200: "#ffc8ad",
          500: "#ef6e4d",
          600: "#de5430",
        },
        mint: {
          100: "#ddf7f2",
          200: "#baf0e5",
        },
      },
      boxShadow: {
        soft: "0 10px 30px -15px rgba(15, 23, 42, 0.25)",
      },
    },
  },
  plugins: [],
}

