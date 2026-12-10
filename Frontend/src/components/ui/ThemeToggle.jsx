import { LuSun, LuMoon } from "react-icons/lu";
import { useTheme } from "../../hooks/useTheme";

// Simple light/dark toggle button matching the navbar profile pill style.
const ThemeToggle = ({ className = "" }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`w-10 h-10 inline-flex items-center justify-center rounded-full border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-gray-100/80 dark:hover:bg-white/10 hover:border-purple-300 dark:hover:border-purple-400/50 transition-all duration-200 active:scale-95 cursor-pointer shrink-0 ${className}`}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <LuSun className="text-lg text-amber-400 transition-transform duration-200" aria-hidden="true" />
      ) : (
        <LuMoon className="text-lg text-purple-600 transition-transform duration-200" aria-hidden="true" />
      )}
    </button>
  );
};

export default ThemeToggle;
