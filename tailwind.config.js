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
          DEFAULT: "#2A8F85",
          dark: "#1F6B63",
          mid: "#5FC9BF",
          light: "#B2F3F3",
          xl: "#B2FFFF",
          tint: "#F3FFFD",
        },
        secondary: {
          DEFAULT: "#B9F2FF",
          dark: "#7DD7F0",
          light: "#E6FAFF",
        },
        accent: {
          DEFAULT: "#FFD166",
          dark: "#E5B339",
          light: "#FFF4D6",
        },
        danger: {
          DEFAULT: "#E76F51",
          dark: "#C75A3D",
          light: "#FBE3DA",
        },
        brand: {
          teal: "#2A8F85",
          tealMid: "#5FC9BF",
          mint: "#B2F3F3",
          sky: "#B9F2FF",
          cyan: "#B2FFFF",
          dark: "#0F3D3A",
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
