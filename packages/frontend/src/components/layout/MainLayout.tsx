import { Outlet } from 'react-router-dom';
import { Suspense } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Loader2, Sparkles } from 'lucide-react';

function ContentLoader() {
  return (
    <div className="flex flex-col items-center justify-center h-96 gap-3 animate-fade-in">
      <div className="relative">
        <div className="w-12 h-12 border-[3px] border-primary-200 dark:border-primary-800 border-t-primary-500 rounded-full animate-spin" />
        <Sparkles size={16} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" />
      </div>
      <p className="text-sm font-medium text-surface-400">Loading workspace...</p>
    </div>
  );
}

export function MainLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-surface-50 dark:bg-surface-950">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="p-6 lg:p-8 max-w-[1600px] mx-auto">
            <Suspense fallback={<ContentLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
