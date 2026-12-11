import { useTheme } from "./theme-provider";
import { MoonIcon, SunIcon } from "./icons";

export function ThemeSwitcher() {
    const { theme, setTheme } = useTheme();

    return (
        <button
            id="theme-toggle-btn"
            type="button"
            aria-label="Toggle dark mode"
            className="p-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
            <SunIcon id="icon-sun" className="w-5 h-5 hidden dark:block text-amber-400" />
            <MoonIcon id="icon-moon" className="w-5 h-5 block dark:hidden text-slate-700" />
        </button>
    );
}
