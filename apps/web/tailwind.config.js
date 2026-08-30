/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#070A0F",
        surface: "#0B0F17",
        "surface-elevated": "#111827",
        "surface-card": "#0E1524",
        border: "#1E293B",
        "border-subtle": "#172033",
        "border-focus": "#38BDF8",
        muted: "#94A3B8",
        "muted-foreground": "#64748B",
        accent: {
          cyan: "#38BDF8",
          indigo: "#6366F1",
          emerald: "#10B981",
          rose: "#F43F5E",
          amber: "#F59E0B"
        }
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "sans-serif"],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        "glow-cyan": "0 0 20px -5px rgba(56, 189, 248, 0.25)",
        "glow-rose": "0 0 20px -5px rgba(244, 63, 94, 0.25)",
        "glow-emerald": "0 0 20px -5px rgba(16, 185, 129, 0.25)",
        "subtle": "0 4px 20px -2px rgba(0, 0, 0, 0.5)"
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" }
        },
        "axiom-glow": {
          "0%, 100%": { borderColor: "rgba(56, 189, 248, 0.15)", boxShadow: "0 0 8px -4px rgba(56, 189, 248, 0.1)" },
          "50%": { borderColor: "rgba(56, 189, 248, 0.35)", boxShadow: "0 0 16px -4px rgba(56, 189, 248, 0.2)" }
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      },
      animation: {
        "fade-in-up": "fade-in-up 0.4s ease-out forwards",
        "fade-in": "fade-in 0.3s ease-out forwards",
        "slide-in-right": "slide-in-right 0.4s ease-out forwards",
        "axiom-glow": "axiom-glow 4s ease-in-out infinite",
        "shimmer": "shimmer 1.8s ease-in-out infinite"
      }
    },
  },
  plugins: [],
}

