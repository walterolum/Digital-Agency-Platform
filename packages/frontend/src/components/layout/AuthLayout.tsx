import { Outlet, Link } from 'react-router-dom';
import { Suspense } from 'react';
import { useThemeStore } from '../../store/theme-store';
import { Sun, Moon, Sparkles, Loader2 } from 'lucide-react';

function ContentLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={24} className="animate-spin text-primary-500" />
    </div>
  );
}

export function AuthLayout() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen flex bg-surface-50 dark:bg-surface-950">
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
        <div className="absolute top-4 right-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
        </div>

        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <Sparkles className="text-white" size={22} />
            </div>
            <span className="text-xl font-bold font-display bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              Digital Agency
            </span>
          </Link>
        </div>

        <div className="w-full max-w-md">
          <Suspense fallback={<ContentLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
