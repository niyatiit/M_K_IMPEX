/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        mk: {
          navy: "#12306B",
          blue: "#1E73D8",
          panel: "#0F4C9A",
          dark: "#10294F",
          sky: "#BBD7F7",
          light: "#F1F6FD",
          zebra: "#F7FAFE",
          line: "#E1E8F2",
          text: "#1F2937",
          muted: "#6B7280",
          red: "#B42318",
          redBg: "#FEF3F2",
          green: "#22C55E",
          greenBg: "#ECFDF3",
          greenText: "#027A48",
          amberBg: "#FFF4E5",
          amberText: "#B54708",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "BlinkMacSystemFont", '"Segoe UI"', "Roboto", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(18, 48, 107, 0.04), 0 6px 24px -10px rgba(18, 48, 107, 0.12)",
        sheet: "0 18px 50px -18px rgba(18, 48, 107, 0.28)",
      },
    },
  },
  plugins: [],
};
