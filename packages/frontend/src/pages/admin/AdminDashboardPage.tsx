import { useState, useEffect } from 'react';
import { adminApi } from '../../api/client';
import { Users, ShoppingCart, DollarSign, CreditCard, TrendingUp, Loader2, Activity } from 'lucide-react';

export function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getDashboard()
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    );
  }

  const stats = data?.stats ? [
    { label: 'Total Users', value: data.stats.totalUsers, icon: Users, color: 'from-blue-500 to-blue-600' },
    { label: 'Total Orders', value: data.stats.totalOrders, icon: ShoppingCart, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Revenue', value: `$${Number(data.stats.totalRevenue).toLocaleString()}`, icon: DollarSign, color: 'from-violet-500 to-violet-600' },
    { label: 'Active Subs', value: data.stats.activeSubscriptions, icon: CreditCard, color: 'from-amber-500 to-amber-600' },
  ] : [];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display">Admin Dashboard</h1>
        <p className="text-surface-500 mt-1">Platform overview and analytics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-5">
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="text-white" size={22} />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-surface-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {data?.recentUsers && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users size={18} className="text-primary-500" /> Recent Users
          </h2>
          <div className="space-y-3">
            {data.recentUsers.map((u: any) => (
              <div key={u.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-surface-200 dark:bg-surface-600 rounded-full flex items-center justify-center text-sm font-medium">
                    {u.firstName[0]}{u.lastName[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{u.firstName} {u.lastName}</p>
                    <p className="text-xs text-surface-400">{u.email} · {u.role}</p>
                  </div>
                </div>
                <span className="text-xs text-surface-400">{new Date(u.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data?.popularGenerators && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity size={18} className="text-primary-500" /> Popular Generators
          </h2>
          <div className="space-y-2">
            {data.popularGenerators.map((g: any) => (
              <div key={g.key} className="flex items-center justify-between">
                <span className="text-sm capitalize">{g.key.replace(/-/g, ' ')}</span>
                <span className="text-sm font-medium">{g.count} creations</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
