import { useState, useEffect } from 'react';
import { adminApi } from '../../api/client';
import { Loader2, Search } from 'lucide-react';

const statusColors: Record<string, string> = {
  pending: 'badge-warning', processing: 'badge-info', completed: 'badge-success',
  failed: 'badge-error', refunded: 'badge-error', cancelled: 'badge-error',
};

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminApi.getOrders({ limit: 50 })
      .then((res) => setOrders(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 size={32} className="animate-spin text-primary-500" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display">Order Management</h1>
        <p className="text-surface-500 mt-1">View and manage all orders</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
        <input type="text" placeholder="Search orders..." className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-surface-50 dark:bg-surface-800/50">
                <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Order</th>
                <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Customer</th>
                <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Amount</th>
                <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Status</th>
                <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order: any) => (
                <tr key={order.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-800/30">
                  <td className="p-4 text-sm font-medium">{order.orderNumber}</td>
                  <td className="p-4 text-sm">{order.user?.firstName} {order.user?.lastName}</td>
                  <td className="p-4 text-sm">${Number(order.total).toFixed(2)}</td>
                  <td className="p-4"><span className={statusColors[order.status] || ''}>{order.status}</span></td>
                  <td className="p-4 text-sm text-surface-400">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
