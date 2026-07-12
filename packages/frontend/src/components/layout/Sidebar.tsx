import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';
import {
  LayoutDashboard, Box, FileText, ShoppingCart, Sparkles, CreditCard,
  Settings, Users, ChevronLeft, ChevronRight, Shield, BarChart3,
} from 'lucide-react';

const mainNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/generators', label: 'Generators', icon: Sparkles },
  { to: '/products', label: 'My Products', icon: Box },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/subscription', label: 'Subscription', icon: CreditCard },
];

const adminNav = [
  { to: '/admin', label: 'Admin', icon: Shield },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/orders', label: 'Orders', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: BarChart3 },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
        : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'
    }`;

  return (
    <aside
      className={`flex flex-col bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700 transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between p-4 border-b border-surface-200 dark:border-surface-700">
        {!collapsed && (
          <NavLink to="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="text-white" size={18} />
            </div>
            <span className="font-bold font-display text-sm bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent">
              Digital Agency
            </span>
          </NavLink>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {mainNav.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass} title={collapsed ? item.label : undefined}>
            <item.icon size={20} className="flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <div className="my-3 border-t border-surface-200 dark:border-surface-700" />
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
        <NavLink to="/settings" className={linkClass}>
          <Settings size={20} />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
}
