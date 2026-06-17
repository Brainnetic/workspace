import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      },
      colors: {
        border: "rgb(226, 232, 240)",
        input: "rgb(226, 232, 240)",
        ring: "rgb(59, 130, 246)",
        background: "rgb(248, 250, 252)",
        foreground: "rgb(15, 23, 42)",
        primary: {
          DEFAULT: "rgb(15, 23, 42)",
          foreground: "rgb(255, 255, 255)",
        },
        secondary: {
          DEFAULT: "rgb(241, 245, 249)",
          foreground: "rgb(15, 23, 42)",
        },
        destructive: {
          DEFAULT: "rgb(239, 68, 68)",
          foreground: "rgb(255, 255, 255)",
        },
        muted: {
          DEFAULT: "rgb(100, 116, 139)",
          foreground: "rgb(241, 245, 249)",
        },
        accent: {
          DEFAULT: "rgb(59, 130, 246)",
          foreground: "rgb(255, 255, 255)",
        },
        card: {
          DEFAULT: "rgb(255, 255, 255)",
          foreground: "rgb(15, 23, 42)",
        },
      },
      borderRadius: {
        lg: "0.5rem",
        md: "calc(0.5rem - 2px)",
        sm: "calc(0.5rem - 4px)",
      },
    },
  },
  plugins: [],
};
export default config;
