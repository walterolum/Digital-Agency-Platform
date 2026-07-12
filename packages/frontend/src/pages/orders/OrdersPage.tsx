import { useState, useEffect } from 'react';
import { orderApi } from '../../api/client';
import { ShoppingCart, Package, Clock, ChevronRight, Loader2, Search } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'badge-warning',
  processing: 'badge-info',
  completed: 'badge-success',
  failed: 'badge-error',
  refunded: 'badge-error',
  cancelled: 'badge-error',
};

export function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    orderApi.getAll({ limit: 50 })
      .then((res) => setOrders(res.data.data || []))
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

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display">Orders</h1>
        <p className="text-surface-500 mt-1">Track your purchases and exports</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
        <input
          type="text"
          placeholder="Search orders..."
          className="input pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-medium text-lg">No orders yet</p>
          <p className="text-sm mt-1">Your purchase history will appear here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="card p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-100 dark:bg-surface-700 rounded-xl flex items-center justify-center">
                  <Package size={22} className="text-surface-500" />
                </div>
                <div>
                  <p className="font-medium text-sm">{order.orderNumber}</p>
                  <p className="text-xs text-surface-400">
                    {new Date(order.createdAt).toLocaleDateString()} · ${Number(order.total).toFixed(2)}
                  </p>
                  <span className={statusColors[order.status] || 'badge'}>{order.status}</span>
                </div>
              </div>
              <ChevronRight size={18} className="text-surface-300" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
