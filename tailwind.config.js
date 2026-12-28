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
        brand: {
          dark: "#0a1128",
          navy: "#001f54",
          blue: "#034078",
          azure: "#1282a2",
          orange: "#f95738",
          orangeHover: "#e04829",
          gold: "#fca311",
          amber: "#ffb703",
          lightBg: "#f8fafc",
          surface: "#ffffff",
          muted: "#64748b",
          border: "#e2e8f0",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        heading: ["var(--font-outfit)", "Outfit", "sans-serif"],
      },
      boxShadow: {
        premium: "0 10px 30px -5px rgba(0, 31, 84, 0.08), 0 4px 6px -2px rgba(0, 31, 84, 0.04)",
        glow: "0 0 25px rgba(249, 87, 56, 0.35)",
        card: "0 4px 20px 0 rgba(0, 0, 0, 0.05)",
        deep: "0 20px 40px -15px rgba(0, 31, 84, 0.25)",
      },
    },
  },
  plugins: [],
};
