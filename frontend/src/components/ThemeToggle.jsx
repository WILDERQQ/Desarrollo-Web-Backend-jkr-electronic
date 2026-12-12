import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ variant = 'icon' }) {
  const { isDark, toggleTheme } = useTheme();

  if (variant === 'full') {
    return (
      <button
        onClick={toggleTheme}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-jkr-dark-700 
                   text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-jkr-dark-700/70
                   transition w-full text-sm font-medium"
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        {isDark ? 'Modo Claro' : 'Modo Oscuro'}
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-gray-100 dark:bg-jkr-dark-700 
                 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-jkr-dark-600
                 transition"
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
    >
      {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}