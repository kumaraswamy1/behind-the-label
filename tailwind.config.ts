/** @type {import('tailwindcss').Config} */
export default {
    darkMode: "class",
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Inter", "system-ui", "sans-serif"],
            },
            colors: {
                brand: {
                    50: "#eef7ff",
                    100: "#d9edff",
                    200: "#bbdeff",
                    300: "#8bc9ff",
                    400: "#54aaff",
                    500: "#2c86ff",
                    600: "#1565f5",
                    700: "#0e4fe1",
                    800: "#1240b6",
                    900: "#153a8f",
                    950: "#112557",
                },
            },
            animation: {
                "fade-in": "fadeIn 0.35s ease-out",
                "slide-up": "slideUp 0.35s ease-out",
                "pulse-subtle": "pulseSubtle 2s ease-in-out infinite",
            },
            keyframes: {
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                slideUp: {
                    "0%": { opacity: "0", transform: "translateY(12px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                pulseSubtle: {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0.7" },
                },
            },
        },
    },
    plugins: [],
};
