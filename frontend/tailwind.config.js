/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 28px rgba(30, 215, 96, 0.28)",
        "glow-pink": "0 0 28px rgba(236, 72, 153, 0.28)",
        glass: "0 24px 80px rgba(0, 0, 0, 0.35)"
      },
      animation: {
        "equalizer": "equalizer 0.9s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2.4s ease-in-out infinite",
        "fade-in": "fadeIn 0.35s ease forwards",
        "slide-up": "slideUp 0.4s cubic-bezier(0.22,1,0.36,1) forwards",
        "shimmer": "shimmer 1.8s linear infinite",
        "spin-slow": "spin 3s linear infinite",
        "bounce-soft": "bounceSoft 1.2s ease-in-out infinite",
        "slide-in-right": "slideInRight 0.35s cubic-bezier(0.22,1,0.36,1) forwards"
      },
      keyframes: {
        equalizer: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" }
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" }
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        },
        bounceSoft: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" }
        },
        slideInRight: {
          "0%":   { opacity: "0", transform: "translateX(100%)" },
          "100%": { opacity: "1", transform: "translateX(0)" }
        }
      }
    }
  },
  plugins: []
};
