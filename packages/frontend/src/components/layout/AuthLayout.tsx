import { Outlet } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useThemeStore } from '../../store/theme-store';
import { Sun, Moon } from 'lucide-react';

export function AuthLayout() {
  const { theme, toggleTheme } = useThemeStore();

  return (
    <div className="min-h-screen flex bg-surface-50 dark:bg-surface-950">
      <button
        onClick={toggleTheme}
        className="fixed top-4 right-4 z-50 w-9 h-9 flex items-center justify-center rounded-xl text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors bg-white/80 dark:bg-surface-900/80 backdrop-blur-sm"
      >
        {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
      </button>

      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 40%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(255,255,255,0.1) 0%, transparent 40%), radial-gradient(circle at 50% 80%, rgba(99,102,241,0.4) 0%, transparent 50%)' }} />
        <div className="absolute inset-0" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />
        <div className="relative z-10 flex flex-col justify-between p-16 w-full">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Sparkles className="text-white" size={20} />
            </div>
            <div>
              <span className="text-xl font-bold font-display text-white">Aigen</span>
              <span className="block text-[10px] text-white/60 font-medium tracking-widest uppercase">Creator Studio</span>
            </div>
          </Link>
          <div className="space-y-8">
            <h1 className="text-4xl font-bold font-display text-white leading-tight">
              AI-Powered<br />
              <span className="text-white/80">Design Studio</span>
            </h1>
            <p className="text-white/60 text-lg max-w-md leading-relaxed">
              Create stunning professional designs, documents, and visuals with the power of AI. Generate, customize, and export in minutes.
            </p>
            <div className="flex gap-8">
              {[
                { value: '28+', label: 'Generators' },
                { value: '100+', label: 'Templates' },
                { value: '5min', label: 'To Create' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-white/50 uppercase tracking-wider mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="text-white/30 text-xs">2025 Aigen Creator Studio. All rights reserved.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-up">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
