import { useAppStore } from "./store";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useAppStore();
    const isDark = theme === "dark";

    return (
        <button
            onClick={toggleTheme}
            aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
            className={`
        relative flex items-center w-14 h-7 rounded-full
        transition-colors duration-300 border
        focus:outline-none focus:ring-2 focus:ring-brand-500/40
        ${isDark
                    ? "bg-gray-800 border-gray-600"
                    : "bg-amber-100 border-amber-300"
                }
      `}
        >
            <span
                className={`
          absolute w-5 h-5 rounded-full transition-all duration-300
          flex items-center justify-center text-[11px] shadow-sm
          ${isDark
                        ? "left-1 bg-gray-600"
                        : "left-[calc(100%-24px)] bg-amber-400"
                    }
        `}
            >
                {isDark ? "🌙" : "☀️"}
            </span>
        </button>
    );
}
