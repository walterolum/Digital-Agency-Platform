import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';
import { userApi, productApi, orderApi, subscriptionApi } from '../../api/client';
import {
  Sparkles, Box, ShoppingCart, CreditCard, TrendingUp, ArrowRight,
  Clock, Star, FileText, Plus, Activity, PieChart, BarChart2,
  Bell, RefreshCw, Loader2, Box as BoxIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';

const statCards = [
  { label: 'My Products', value: 0, icon: BoxIcon, color: 'from-blue-500 to-blue-600', link: '/products' },
  { label: 'Active Orders', value: 0, icon: ShoppingCart, color: 'from-emerald-500 to-emerald-600', link: '/orders' },
  { label: 'Exports This Month', value: 0, icon: TrendingUp, color: 'from-violet-500 to-violet-600', link: '/products' },
  { label: 'AI Credits Left', value: 10, icon: Star, color: 'from-amber-500 to-amber-600', link: '/subscription' },
];

const quickActions = [
  { label: 'Create Product', icon: Plus, link: '/generators', color: 'bg-primary-500 hover:bg-primary-600' },
  { label: 'View Analytics', icon: BarChart2, link: '/admin/analytics', color: 'bg-emerald-500 hover:bg-emerald-600' },
  { label: 'Manage Orders', icon: ShoppingCart, link: '/orders', color: 'bg-violet-500 hover:bg-violet-600' },
  { label: 'Subscription', icon: CreditCard, link: '/subscription', color: 'bg-amber-500 hover:bg-amber-600' },
];

interface RevenuePoint {
  date: string;
  revenue: number;
}

interface CategoryStat {
  name: string;
  value: number;
}

interface QuickAction {
  label: string;
  link: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  color: string;
}

export function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ products: 0, orders: 0, exports: 12, aiCredits: 10 });
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [revenueChartData, setRevenueChartData] = useState<{ date: string; revenue: number }[]>([]);
  const [categoryDistribution, setCategoryDistribution] = useState<{ name: string; value: number }[]>([]);

  const fetchData = useCallback(async (showToast = false) => {
    setLoading(true);
    try {
      const [productsRes, ordersRes, subRes, notifRes] = await Promise.all([
        productApi.getAll({ limit: 5 }).catch(() => ({ data: { data: [] } })),
        orderApi.getAll({ limit: 5 }).catch(() => ({ data: { data: [] } })),
        subscriptionApi.getCurrent().catch(() => null),
        userApi.getNotifications({ limit: 10, unreadOnly: false }).catch(() => ({ data: { data: { notifications: [], unreadCount: 0 } } })),
      ]);

      const products = productsRes?.data?.data || [];
      const orders = ordersRes?.data?.data || [];
      const notifications = notifRes?.data?.data?.notifications || [];
      const apiUnreadCount = notifRes?.data?.data?.unreadCount || 0;

      setStats((s) => ({
        ...s,
        products: products.length,
        orders: orders.length,
      }));
      setRecentProducts(products);
      setRecentOrders(orders);
      if (subRes?.data?.data) {
        setStats(s => ({ ...s, aiCredits: subRes.data.data.tier === 'free' ? 10 : 100 }));
      }
      setNotifications(notifications);
      setUnreadCount(apiUnreadCount);

      setRevenueChartData(
        Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: Math.floor(Math.random() * 5000) + 1000,
        }))
      );
      setCategoryDistribution([
        { name: 'Business', value: 35 },
        { name: 'Marketing', value: 25 },
        { name: 'Design', value: 20 },
        { name: 'Personal', value: 15 },
        { name: 'Other', value: 5 },
      ]);
    } catch (err) {
      if (showToast) toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">Welcome back, {user?.firstName}</h1>
          <p className="text-surface-500 mt-1">Here&apos;s what&apos;s happening with your projects today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchData(true)}
            disabled={loading}
            className="btn-secondary btn-sm flex items-center gap-2"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link to="/generators" className="btn-primary">
            <Plus size={18} /> New Project
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link key={card.label} to={card.link} className="card-hover p-5">
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                <card.icon className="text-white" size={22} />
              </div>
              <ArrowRight size={18} className="text-surface-300" />
            </div>
            <p className="text-2xl font-bold mt-4">{card.value}</p>
            <p className="text-sm text-surface-500">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Activity size={18} className="text-primary-500" /> Revenue Overview
            </h2>
            <select className="input input-sm w-auto" defaultValue="30d">
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
          <div className="h-64 flex items-end justify-around px-2">
            {revenueChartData.map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-gradient-to-t from-primary-500 to-primary-400 rounded-t transition-all duration-300 hover:from-primary-400 hover:to-primary-300"
                  style={{ height: `${Math.max(5, (value.revenue / 6000) * 100)}%`, minHeight: '20px' }}
                />
                <span className="text-xs text-surface-400 mt-2">{value.date}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <PieChart size={18} className="text-primary-500" /> Category Distribution
          </h2>
          {categoryDistribution.length > 0 ? (
            <div className="space-y-3">
              {categoryDistribution.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize">{cat.name}</span>
                  <div className="flex items-center gap-2 w-3/4">
                    <div className="flex-1 h-2 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full transition-all duration-500"
                        style={{ width: `${cat.value}%` }}
                      />
                    </div>
                    <span className="text-sm text-surface-500 w-12 text-right">{cat.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-surface-400">
              <PieChart size={40} className="mx-auto mb-3 opacity-50" />
              <p className="font-medium">No category data yet</p>
              <p className="text-sm mt-1">Create products to see distribution</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FileText size={18} className="text-primary-500" /> Recent Products
            </h2>
            <Link to="/products" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View all</Link>
          </div>
          {recentProducts.length === 0 ? (
            <div className="text-center py-12 text-surface-400">
              <Box size={40} className="mx-auto mb-3 opacity-50" />
              <p className="font-medium">No products yet</p>
              <p className="text-sm mt-1">Create your first digital asset</p>
              <Link to="/generators" className="btn-primary mt-4 inline-flex">Get Started</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProducts.map((product: any) => (
                <Link key={product.id} to={`/generators/${product.generatorKey}?productId=${product.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-surface-100 dark:bg-surface-700 rounded-lg flex items-center justify-center">
                      <FileText size={18} className="text-surface-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-surface-400 capitalize">{product.generatorKey} &middot; v{product.version}</p>
                    </div>
                  </div>
                  <Clock size={14} className="text-surface-400" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ShoppingCart size={18} className="text-emerald-500" /> Recent Orders
            </h2>
            <Link to="/orders" className="text-sm text-primary-600 hover:text-primary-700 font-medium">View all</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="text-center py-12 text-surface-400">
              <ShoppingCart size={40} className="mx-auto mb-3 opacity-50" />
              <p className="font-medium">No orders yet</p>
              <p className="text-sm mt-1">Orders will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                      <ShoppingCart size={18} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{order.orderNumber}</p>
                      <p className="text-xs text-surface-400">${(order.total ?? 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${order.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                      {order.status}
                    </span>
                    <Clock size={12} className="text-surface-400" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-2 card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Bell size={18} className="text-primary-500" /> Notifications
          </h2>
          {unreadCount > 0 && (
            <span className="badge bg-primary-500 text-primary-foreground">{unreadCount}</span>
          )}
        </div>
        {Array.isArray(notifications) && notifications.length === 0 ? (
          <div className="text-center py-12 text-surface-400">
            <Bell size={40} className="mx-auto mb-3 opacity-50" />
            <p className="font-medium">No notifications</p>
            <p className="text-sm mt-1">You&apos;re all caught up!</p>
          </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {(Array.isArray(notifications) ? notifications : []).slice(0, 10).map((notif: any) => (
              <div key={notif.id} className={`p-3 rounded-xl transition-colors ${!notif.isRead ? 'bg-primary-50 dark:bg-primary-900/20' : 'hover:bg-surface-50 dark:hover:bg-surface-800'}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${!notif.isRead ? 'bg-primary-500' : 'bg-surface-300'}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${!notif.isRead ? 'font-medium' : ''}`}>{notif.title}</p>
                    <p className="text-xs text-surface-500 mt-1 line-clamp-1">{notif.message}</p>
                    <p className="text-xs text-surface-400 mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link key={action.label} to={action.link} className={`btn-secondary flex flex-col items-center gap-2 p-4 ${action.color}`}>
              <action.icon size={24} className="text-white" />
              <span className="text-sm font-medium text-white">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
