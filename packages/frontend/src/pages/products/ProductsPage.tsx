import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../../api/client';
import { Box, FileText, Download, Trash2, Copy, Plus, Search, Clock, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await productApi.getAll({ limit: 50 });
      setProducts(res.data.data || []);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try {
      await productApi.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleDuplicate = async (id: string) => {
    try {
      await productApi.duplicate(id);
      fetchProducts();
      toast.success('Product duplicated');
    } catch {
      toast.error('Failed to duplicate');
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 size={32} className="animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display">My Products</h1>
          <p className="text-surface-500 mt-1">Manage your created digital assets</p>
        </div>
        <Link to="/generators" className="btn-primary">
          <Plus size={18} /> Create New
        </Link>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
        <input
          type="text"
          placeholder="Search products..."
          className="input pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <Box size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-medium text-lg">No products yet</p>
          <p className="text-sm mt-1">Create your first digital asset to see it here</p>
          <Link to="/generators" className="btn-primary mt-4 inline-flex">Get Started</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((product) => (
            <div key={product.id} className="card p-5 group">
              <div className="w-full h-40 bg-surface-100 dark:bg-surface-700 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                {product.thumbnailUrl ? (
                  <img src={product.thumbnailUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <FileText size={40} className="text-surface-300" />
                )}
              </div>
              <div>
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-xs text-surface-400 capitalize mt-1">{product.generatorKey} · v{product.version}</p>
                <p className="text-xs text-surface-400 flex items-center gap-1 mt-1">
                  <Clock size={12} /> {new Date(product.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-700">
                <Link to={`/generators/${product.generatorKey}?productId=${product.id}`} className="btn-ghost btn-sm flex-1">
                  <FileText size={14} /> Edit
                </Link>
                <button onClick={() => handleDuplicate(product.id)} className="btn-ghost btn-sm">
                  <Copy size={14} />
                </button>
                <button onClick={() => handleDelete(product.id)} className="btn-ghost btn-sm text-red-500 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
