import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../../api/client';
import {
  Box, FileText, Download, Trash2, Copy, Plus, Search, Clock,
  Loader2, Grid3X3, List, Filter, Sparkles, ArrowUpDown,
} from 'lucide-react';
import toast from 'react-hot-toast';

export function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');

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

  const sorted = [...products]
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3 animate-fade-in">
        <div className="relative">
          <div className="w-12 h-12 border-[3px] border-primary-200 dark:border-primary-800 border-t-primary-500 rounded-full animate-spin" />
          <Sparkles size={16} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" />
        </div>
        <p className="text-sm font-medium text-surface-400">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-surface-900 dark:text-white">My Products</h1>
          <p className="text-surface-500 mt-1">Manage your created digital assets and designs</p>
        </div>
        <Link to="/generators" className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-all shadow-sm">
          <Plus size={16} /> Create New
        </Link>
      </div>

      {/* ─── Toolbar ─── */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
          <input
            type="text"
            placeholder="Search products..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30 transition-all placeholder:text-surface-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1 bg-surface-100 dark:bg-surface-800 rounded-xl p-0.5">
          <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`}>
            <Grid3X3 size={15} />
          </button>
          <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`}>
            <List size={15} />
          </button>
        </div>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl px-3 py-2 outline-none focus:border-primary-500"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
        </select>
      </div>

      {/* ─── Content ─── */}
      {sorted.length === 0 ? (
        <div className="text-center py-20 text-surface-400">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
            <Box size={32} className="opacity-40" />
          </div>
          <p className="font-semibold text-lg text-surface-600 dark:text-surface-400">{search ? 'No matching products' : 'No products yet'}</p>
          <p className="text-sm mt-1">{search ? 'Try a different search term' : 'Create your first digital asset to see it here'}</p>
          <Link to="/generators" className="inline-flex items-center gap-1.5 mt-5 px-5 py-2.5 text-sm font-semibold rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-all shadow-sm">
            <Plus size={16} /> Get Started
          </Link>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sorted.map((product, idx) => (
            <div
              key={product.id}
              className="group card-hover overflow-hidden animate-fade-up"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="h-32 bg-gradient-to-br from-primary-400/10 to-primary-600/10 dark:from-primary-800/20 dark:to-primary-900/20 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 40% 60%, rgba(99,102,241,0.3) 0%, transparent 50%)' }} />
                {product.thumbnailUrl ? (
                  <img src={product.thumbnailUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="relative">
                    <FileText size={36} className="text-primary-300 dark:text-primary-600" />
                  </div>
                )}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                  <button onClick={() => handleDuplicate(product.id)} className="w-7 h-7 bg-white/90 dark:bg-surface-800/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white shadow-sm" title="Duplicate">
                    <Copy size={11} className="text-surface-500" />
                  </button>
                  <button onClick={() => handleDelete(product.id)} className="w-7 h-7 bg-white/90 dark:bg-surface-800/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white shadow-sm" title="Delete">
                    <Trash2 size={11} className="text-red-400" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-surface-900 dark:text-white truncate group-hover:text-primary-600 transition-colors">{product.name}</h3>
                <p className="text-[11px] text-surface-400 mt-0.5 capitalize">{product.generatorKey?.replace(/-/g, ' ')}</p>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100 dark:border-surface-800">
                  <span className="text-[10px] text-surface-400 flex items-center gap-1">
                    <Clock size={10} />
                    {new Date(product.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <Link
                    to={`/generators/${product.generatorKey}?productId=${product.id}`}
                    className="text-[11px] font-semibold text-primary-600 hover:text-primary-700"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="divide-y divide-surface-100 dark:divide-surface-800">
            {sorted.map((product) => (
              <div key={product.id} className="flex items-center gap-4 p-4 hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400/20 to-primary-600/20 dark:from-primary-800/30 dark:to-primary-900/30 flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-primary-500 dark:text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/generators/${product.generatorKey}?productId=${product.id}`} className="text-sm font-semibold text-surface-900 dark:text-white hover:text-primary-600 transition-colors truncate block">
                    {product.name}
                  </Link>
                  <p className="text-[11px] text-surface-400 capitalize">{product.generatorKey?.replace(/-/g, ' ')}</p>
                </div>
                <div className="hidden sm:flex items-center gap-3 text-xs text-surface-400">
                  <Clock size={12} />
                  <span>{new Date(product.updatedAt).toLocaleDateString()}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-100 dark:bg-surface-700 text-surface-500 hidden sm:inline">{product.version || 1}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link to={`/generators/${product.generatorKey}?productId=${product.id}`} className="p-1.5 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg transition-colors" title="Edit">
                    <FileText size={13} className="text-surface-400" />
                  </Link>
                  <button onClick={() => handleDuplicate(product.id)} className="p-1.5 hover:bg-surface-100 dark:hover:bg-surface-700 rounded-lg transition-colors" title="Duplicate">
                    <Copy size={13} className="text-surface-400" />
                  </button>
                  <button onClick={() => handleDelete(product.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete">
                    <Trash2 size={13} className="text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
