/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#E91E63", // Pink/Magenta for main actions (buttons, highlights)
          dark: "#C2185B",
          light: "#FCE4EC",
        },
        secondary: {
          DEFAULT: "#FFE000", // Yellow for banners, secondary accents
          dark: "#E5C700",
          light: "#FFFBE5",
        },
        brand: {
          pink: "#E91E63",
          yellow: "#FFE000",
          dark: "#1E000A",
          slate: "#0F172A",
        }
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
