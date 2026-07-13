import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';
import { useThemeStore } from '../../store/theme-store';
import {
  Sun, Moon, Bell, Search, LogOut, User, ChevronDown, Settings,
  Sparkles, Command, Keyboard, LayoutDashboard, Box,
} from 'lucide-react';

export function Header() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-b border-surface-200 dark:border-surface-700">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm text-surface-400 bg-surface-100 dark:bg-surface-800 rounded-xl hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors min-w-[240px]"
          >
            <Search size={16} />
            <span>Search anything...</span>
            <span className="ml-auto flex items-center gap-1 text-[10px] text-surface-400 bg-surface-200 dark:bg-surface-700 px-1.5 py-0.5 rounded-md">
              <Command size={10} />K
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            title={theme === 'light' ? 'Dark mode' : 'Light mode'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <button className="relative w-9 h-9 flex items-center justify-center rounded-xl text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            <Bell size={18} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary-500 rounded-full ring-2 ring-white dark:ring-surface-900" />
          </button>

          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center text-white text-sm font-semibold shadow-sm shadow-primary-500/20">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-surface-800 dark:text-surface-200">{user?.displayName || 'User'}</p>
                <p className="text-[10px] text-surface-400 capitalize">{user?.role}</p>
              </div>
              <ChevronDown size={14} className="text-surface-400" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-surface-800 rounded-2xl shadow-strong border border-surface-200 dark:border-surface-700 py-2 z-20 animate-scale-in origin-top-right">
                  <div className="px-4 py-3 border-b border-surface-100 dark:border-surface-700">
                    <p className="text-sm font-semibold text-surface-900 dark:text-white">{user?.displayName}</p>
                    <p className="text-xs text-surface-500 mt-0.5">{user?.email}</p>
                  </div>
                  <Link
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-700 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors"
                  >
                    <Settings size={16} /> Settings
                  </Link>
                  <button
                    onClick={() => { setMenuOpen(false); handleLogout(); }}
                    className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]" onClick={() => setSearchOpen(false)}>
          <div className="bg-white dark:bg-surface-800 rounded-2xl shadow-modal border border-surface-200 dark:border-surface-700 w-full max-w-xl overflow-hidden animate-fade-down" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 px-5 py-3 border-b border-surface-100 dark:border-surface-700">
              <Search size={18} className="text-surface-400" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search documents, generators, templates..."
                className="flex-1 bg-transparent border-none outline-none text-sm text-surface-800 dark:text-surface-200 placeholder:text-surface-400"
              />
              <kbd className="text-[10px]">ESC</kbd>
            </div>
            <div className="p-2">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-surface-400">Quick Actions</div>
              {[
                { label: 'Create Resume', icon: Sparkles, path: '/generators/cv-resume' },
                { label: 'Business Card', icon: Sparkles, path: '/generators/business-card' },
                { label: 'New Product', icon: Box, path: '/generators' },
                { label: 'View Dashboard', icon: LayoutDashboard, path: '/dashboard' },
              ].map((action) => (
                <Link
                  key={action.label}
                  to={action.path}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-surface-700 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors"
                >
                  <action.icon size={16} className="text-surface-400" />
                  {action.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
