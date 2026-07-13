import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';
import {
  LayoutDashboard, Sparkles, Box, ShoppingCart, CreditCard,
  Settings, Users, ChevronLeft, ChevronRight, Shield, BarChart3,
  FileText, Palette,
} from 'lucide-react';

const mainNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/generators', label: 'Generators', icon: Sparkles },
  { to: '/products', label: 'My Products', icon: Box },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/subscription', label: 'Subscription', icon: CreditCard },
];

const adminNav = [
  { to: '/admin', label: 'Overview', icon: Shield },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/orders', label: 'Orders', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: BarChart3 },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-900/30 before:absolute before:left-0 before:w-1 before:h-6 before:bg-primary-500 before:rounded-full before:-ml-1.5'
        : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-surface-800 dark:hover:text-surface-200'
    }`;

  return (
    <aside
      className={`flex flex-col bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl border-r border-surface-200 dark:border-surface-700 transition-all duration-300 z-30 ${
        collapsed ? 'w-[68px]' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-surface-200 dark:border-surface-700">
        {!collapsed && (
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm shadow-primary-500/20">
              <Sparkles className="text-white" size={16} />
            </div>
            <div>
              <span className="font-bold font-display text-sm bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
                Aigen
              </span>
              <span className="block text-[9px] text-surface-400 font-medium tracking-wider uppercase -mt-0.5">Creator Studio</span>
            </div>
          </NavLink>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin">
        {mainNav.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass} title={collapsed ? item.label : undefined}>
            <item.icon size={20} className="flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="my-3 mx-2">
              <div className="h-px bg-surface-200 dark:bg-surface-700" />
            </div>
            <div className="px-2 mb-1">
              {!collapsed && <span className="text-[10px] font-semibold uppercase tracking-widest text-surface-400">Admin</span>}
            </div>
            {adminNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass} title={collapsed ? item.label : undefined}>
                <item.icon size={20} className="flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <div className="p-3 border-t border-surface-200 dark:border-surface-700">
        <NavLink to="/settings" className={linkClass} title={collapsed ? 'Settings' : undefined}>
          <Settings size={20} />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}
