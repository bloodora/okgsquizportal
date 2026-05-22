import { Sun, Moon } from "lucide-react";
import { useAuthStore } from "../lib/store";
import { motion } from "motion/react";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useAuthStore();

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-xl bg-slate-200/50 border border-slate-300 dark:bg-white/5 dark:border-white/10 hover:scale-105 active:scale-95 transition-all text-slate-600 dark:text-slate-400"
      aria-label="Toggle Theme"
    >
      <motion.div
        initial={false}
        animate={{ rotate: theme === 'dark' ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
      >
        {theme === 'dark' ? (
          <Moon className="w-5 h-5 text-indigo-400" />
        ) : (
          <Sun className="w-5 h-5 text-amber-500" />
        )}
      </motion.div>
    </button>
  );
}
