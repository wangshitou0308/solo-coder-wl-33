/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#00b8d4",
          light: "#00e5ff",
          dark: "#00838f",
        },
        bg: {
          deep: "#061528",
          primary: "#0a2540",
          secondary: "#132f4c",
          card: "rgba(19, 47, 76, 0.7)",
          hover: "rgba(0, 184, 212, 0.08)",
        },
        text: {
          primary: "#e3f2fd",
          secondary: "#90caf9",
          muted: "#5c8ab5",
        },
        border: {
          DEFAULT: "rgba(0, 184, 212, 0.15)",
          strong: "rgba(0, 184, 212, 0.35)",
        },
        success: "#4ecdc4",
        warning: "#ffd93d",
        danger: "#ff6b6b",
        info: "#64b5f6",
        grid: {
          pending: "#37474f",
          progress: "#00b8d4",
          completed: "#4ecdc4",
          backfilled: "#78909c",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', "serif"],
        sans: ['"Noto Sans SC"', "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        float: "float 3s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      backgroundImage: {
        "gradient-deep": "linear-gradient(180deg, #061528 0%, #0a2540 100%)",
        "gradient-card":
          "linear-gradient(135deg, rgba(19,47,76,0.9) 0%, rgba(10,37,64,0.9) 100%)",
        "gradient-primary":
          "linear-gradient(135deg, #00b8d4 0%, #00838f 100%)",
        "ocean-texture":
          "radial-gradient(circle at 20% 30%, rgba(0,184,212,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(0,229,255,0.03) 0%, transparent 50%)",
      },
      boxShadow: {
        glow: "0 0 20px rgba(0,184,212,0.25), 0 0 40px rgba(0,184,212,0.1)",
        card: "0 4px 20px rgba(0,0,0,0.3), 0 0 0 1px rgba(0,184,212,0.1)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
