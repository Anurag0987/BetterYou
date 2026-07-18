import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17201a",
        moss: "#253b2b",
        acid: "#dfff4f",
        clay: "#cc7047",
        cream: "#f7f0df",
        fog: "#e4ddca",
        ember: "#e94f37"
      },
      boxShadow: {
        brutal: "10px 10px 0 #17201a",
        soft: "0 24px 80px rgba(23, 32, 26, 0.16)"
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
        body: ["Trebuchet MS", "Verdana", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
