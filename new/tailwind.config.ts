import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        roll: {
          "0%": {
            fontSize: "0px",
            opacity: "0",
            marginLeft: "-30px",
            marginTop: "0px",
            transform: "rotate(-25deg)",
          },
          "3%": {
            opacity: "1",
            transform: "rotate(0deg)",
          },
          "5%": {
            fontSize: "inherit",
            opacity: "1",
            marginLeft: "0px",
            marginTop: "0px",
          },
          "20%": {
            fontSize: "inherit",
            opacity: "1",
            marginLeft: "0px",
            marginTop: "0px",
            transform: "rotate(0deg)",
          },
          "27%": {
            fontSize: "0px",
            opacity: "0.5",
            marginLeft: "20px",
            marginTop: "100px",
          },
          "100%": {
            fontSize: "0px",
            opacity: "0",
            marginLeft: "-30px",
            marginTop: "0px",
            transform: "rotate(15deg)",
          },
        },
        typewriter: {
          from: { width: "0" },
          to: { width: "100%" },
        },
        "blinking-cursor": {
          from: { borderRightColor: "rgba(255,255,255,.75)" },
          to: { borderRightColor: "transparent" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        roll: "roll 5s linear infinite",
        "typewriter-cursor": "typewriter 2.5s steps(40) 0.1s 1 both, blinking-cursor 350ms steps(50) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
