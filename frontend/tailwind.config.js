/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
    theme: {
        extend: {
            colors: {
                paper: "#FBF7EF",
                cream: "#F4EFE6",
                ink: "#1A1814",
                muted: "#6B6358",
                gold: "#8B6F47",
                goldSoft: "#C9A876",
                line: "#D9CFBE",
                rose: "#A4513B",
                sage: "#6B7C5A",
                ivory: "#FFFEFB",
                // shadcn tokens (kept for compatibility with components/ui)
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
                secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
                destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
                accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
                popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
                card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
                muted2: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
            },
            fontFamily: {
                display: ['"Cormorant Garamond"', "Georgia", "serif"],
                sans: ['"Manrope"', "system-ui", "sans-serif"],
            },
            borderRadius: {
                sm: "4px",
                md: "6px",
                lg: "12px",
                xl: "16px",
                pill: "9999px",
            },
            boxShadow: {
                subtle: "0 1px 3px rgba(26,24,20,0.04)",
                card: "0 4px 12px rgba(26,24,20,0.06)",
                elevated: "0 12px 32px rgba(26,24,20,0.10)",
                modal: "0 24px 64px rgba(26,24,20,0.18)",
            },
            keyframes: {
                "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
                "accordion-up":   { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
                "fade-up": { "0%": { opacity: 0, transform: "translateY(8px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
                "fade-up": "fade-up 0.5s ease-out both",
            },
            letterSpacing: {
                widest2: "0.18em",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
};
