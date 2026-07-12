import { useState, useEffect } from 'react';
import { adminApi } from '../../api/client';
import { Search, Loader2, Shield, MoreHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';

export function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getUsers({ page, limit: 20, search });
      setUsers(res.data.data || []);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, search]);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await adminApi.updateUserStatus(id, status);
      toast.success('User status updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">User Management</h1>
          <p className="text-surface-500 mt-1">Manage platform users</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
        <input
          type="text"
          placeholder="Search users by name or email..."
          className="input pl-10"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><Loader2 size={32} className="animate-spin text-primary-500" /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                  <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">User</th>
                  <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Role</th>
                  <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Status</th>
                  <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Joined</th>
                  <th className="text-left p-4 text-xs font-medium text-surface-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr key={user.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-800/30">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-sm font-semibold text-primary-700 dark:text-primary-300">
                          {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{user.firstName} {user.lastName}</p>
                          <p className="text-xs text-surface-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="badge-info capitalize">{user.role}</span>
                    </td>
                    <td className="p-4">
                      <span className={user.status === 'active' ? 'badge-success' : 'badge-error'}>{user.status}</span>
                    </td>
                    <td className="p-4 text-sm text-surface-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <select
                        className="input py-1 px-2 text-xs w-28"
                        value={user.status}
                        onChange={(e) => handleStatusChange(user.id, e.target.value)}
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
