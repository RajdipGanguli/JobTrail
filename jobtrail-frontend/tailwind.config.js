/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Clash Grotesk"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"General Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        graphite: {
          DEFAULT: "#1C1D20",
          raised: "#252629",
          surface: "#2D2E31",
        },
        cloud: {
          DEFAULT: "#F2F4F1",
          body: "rgba(242, 244, 241, 0.72)",
          muted: "rgba(242, 244, 241, 0.6)",
          subtle: "rgba(242, 244, 241, 0.12)",
          border: "rgba(242, 244, 241, 0.12)",
          outline: "rgba(242, 244, 241, 0.2)",
        },
        sunshine: {
          DEFAULT: "#FFC928",
        },
        ink: {
          muted: "rgba(28, 29, 32, 0.72)",
          border: "rgba(28, 29, 32, 0.12)",
        },
      },
    },
  },
  plugins: [],
};
