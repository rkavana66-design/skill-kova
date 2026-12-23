import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { obsidian: "#07070B", cyan: { glow: "#06B6D4" }, violet: { glow: "#8B5CF6" } },
    keyframes: { drift: { "0%,100%": { transform: "translate(0,0) scale(1)" }, "50%": { transform: "translate(60px,40px) scale(1.15)" } } },
    animation: { drift: "drift 18s ease-in-out infinite" },
  } },
  plugins: [],
} satisfies Config;
