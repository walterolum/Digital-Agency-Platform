import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth-store';
import { userApi, productApi, orderApi, subscriptionApi } from '../../api/client';
import {
  Sparkles, Box, ShoppingCart, CreditCard, TrendingUp, ArrowRight,
  Clock, Star, FileText, Plus, Activity, PieChart, BarChart2,
  Bell, RefreshCw, Loader2, Search, Grid3X3, List,
  Trash2, Download, Filter, Copy, Crown, Zap,
  History, Bookmark, LayoutGrid, Eye, CheckCircle2,
  ChevronRight, Users, Globe, Palette,
} from 'lucide-react';
import toast from 'react-hot-toast';

const quickStartActions = [
  { label: 'Create Resume', icon: FileText, link: '/generators/cv-resume', color: 'from-indigo-500 to-indigo-600', desc: 'Professional CV in minutes', count: '12 templates' },
  { label: 'Business Card', icon: Box, link: '/generators/business-card', color: 'from-emerald-500 to-emerald-600', desc: 'Stand out with premium design', count: '8 templates' },
  { label: 'Cover Letter', icon: FileText, link: '/generators/cover-letter', color: 'from-violet-500 to-violet-600', desc: 'AI-powered letter writing', count: '6 templates' },
  { label: 'Invoice', icon: ShoppingCart, link: '/generators/invoice', color: 'from-rose-500 to-rose-600', desc: 'Professional billing', count: '4 templates' },
];

export function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ products: 0, orders: 0, exports: 12, aiCredits: 10 });
  const [recentProducts, setRecentProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [aiHistoryCount, setAiHistoryCount] = useState(0);
  const [greeting, setGreeting] = useState('Good morning');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const fetchData = useCallback(async (showToast = false) => {
    setLoading(true);
    try {
      const [productsRes, ordersRes, subRes, notifRes] = await Promise.all([
        productApi.getAll({ limit: 50 }).catch(() => ({ data: { data: [] } })),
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
      setAiHistoryCount(products.filter((p: any) => p.designState?.chatHistory?.length > 1).length);
    } catch (err) {
      if (showToast) toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(true);
  }, [fetchData]);

  const filteredProducts = recentProducts.filter(p => {
    const name = (p.name || '').toLowerCase();
    const type = (p.generatorKey || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || name.includes(q) || type.includes(q);
    const matchesStatus = statusFilter === 'all' || (p.status || 'draft') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleExport = async (product: any, format: string) => {
    try {
      const { generatorApi } = await import('../../api/client');
      if (!product.designState) return;
      const res = await generatorApi.exportDesign(product.generatorKey, product.designState, format);
      const blob = new Blob([res.data], { type: res.headers['content-type'] as string });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${product.name.replace(/\s+/g, '-').toLowerCase()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch {
      toast.error('Export failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await productApi.delete(id);
      setRecentProducts(prev => prev.filter(p => p.id !== id));
      toast.success('Document deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleDuplicate = async (product: any) => {
    try {
      const res = await productApi.create({
        generatorKey: product.generatorKey,
        name: `${product.name} (Copy)`,
        designState: product.designState,
      });
      setRecentProducts(prev => [...prev, res.data.data]);
      toast.success('Duplicated successfully');
    } catch {
      toast.error('Failed to duplicate');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3 animate-fade-in">
        <div className="relative">
          <div className="w-12 h-12 border-[3px] border-primary-200 dark:border-primary-800 border-t-primary-500 rounded-full animate-spin" />
          <Sparkles size={16} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" />
        </div>
        <p className="text-sm font-medium text-surface-400">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between animate-fade-up">
        <div>
          <h1 className="text-2xl font-bold font-display text-surface-900 dark:text-white">
            {greeting}, {user?.firstName}
            <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-[10px] font-medium">
              <Crown size={10} /> Free Plan
            </span>
          </h1>
          <p className="text-surface-500 mt-1">Here is what&apos;s happening with your projects today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => fetchData(true)} disabled={loading} className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors text-surface-600 dark:text-surface-400">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <Link to="/generators" className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-all shadow-sm">
            <Plus size={16} /> New Project
          </Link>
        </div>
      </div>

      {/* ─── Stat Cards ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-up animate-delay-100">
        {[
          { label: 'My Documents', value: stats.products, icon: FileText, color: 'from-primary-500 to-primary-600', link: '/products', desc: 'Total documents' },
          { label: 'Active Orders', value: stats.orders, icon: ShoppingCart, color: 'from-emerald-500 to-emerald-600', link: '/orders', desc: 'Pending orders' },
          { label: 'AI Generations', value: aiHistoryCount, icon: Sparkles, color: 'from-violet-500 to-violet-600', link: '/products', desc: 'AI-powered designs' },
          { label: 'AI Credits', value: stats.aiCredits, icon: Star, color: 'from-amber-500 to-amber-600', link: '/subscription', desc: 'Available credits' },
        ].map((card, i) => (
          <Link
            key={card.label}
            to={card.link}
            className="card-hover p-5 group relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg shadow-${card.color.split(' ')[0].replace('from-', '')}/20`}>
                <card.icon className="text-white" size={22} />
              </div>
              <ArrowRight size={16} className="text-surface-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
            </div>
            <p className="text-2xl font-bold mt-4 text-surface-900 dark:text-white">{card.value}</p>
            <p className="text-sm font-medium text-surface-500">{card.label}</p>
            <p className="text-[10px] text-surface-400 mt-0.5">{card.desc}</p>
          </Link>
        ))}
      </div>

      {/* ─── Main Grid ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Start */}
          <div className="card p-5 animate-fade-up animate-delay-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <Zap size={14} className="text-white" />
                </div>
                Quick Start
              </h2>
              <Link to="/generators" className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                View all <ChevronRight size={12} />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickStartActions.map((action) => (
                <Link
                  key={action.label}
                  to={action.link}
                  className="group p-4 rounded-xl border border-surface-200 dark:border-surface-700 hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all text-center"
                >
                  <div className={`w-11 h-11 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mx-auto mb-2.5 shadow-sm group-hover:scale-110 transition-transform`}>
                    <action.icon size={18} className="text-white" />
                  </div>
                  <p className="text-sm font-semibold text-surface-900 dark:text-white group-hover:text-primary-600 transition-colors">{action.label}</p>
                  <p className="text-[10px] text-surface-400 mt-0.5">{action.desc}</p>
                  <p className="text-[9px] text-surface-300 mt-1">{action.count}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Documents Section */}
          <div className="card animate-fade-up animate-delay-300">
            <div className="p-5 pb-0">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
                    <FileText size={14} className="text-surface-500" />
                  </div>
                  Recent Documents
                </h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-surface-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-36 bg-surface-100 dark:bg-surface-800 border-0 rounded-lg pl-7 pr-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-primary-500/30 placeholder:text-surface-400"
                    />
                  </div>
                  <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-surface-100 dark:bg-surface-800 border-0 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-primary-500/30">
                    <option value="all">All</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                  <div className="flex bg-surface-100 dark:bg-surface-800 rounded-lg p-0.5">
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`}>
                      <Grid3X3 size={13} />
                    </button>
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`}>
                      <List size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 text-surface-400 px-5">
                <Box size={36} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm font-medium">{searchQuery ? 'No matching documents' : 'No documents yet'}</p>
                <p className="text-xs mt-1 text-surface-400">{searchQuery ? 'Try a different search term' : 'Create your first document to get started'}</p>
                <Link to="/generators" className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-all">
                  <Plus size={14} /> Create Document
                </Link>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5 pt-2">
                {filteredProducts.map((product: any) => (
                  <div key={product.id} className="group relative bg-white dark:bg-surface-800 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden hover:shadow-strong hover:-translate-y-0.5 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200">
                    <Link to={`/generators/${product.generatorKey}?productId=${product.id}`}>
                      <div className="h-20 bg-gradient-to-br from-primary-400/20 to-primary-600/20 dark:from-primary-800/30 dark:to-primary-900/30 flex items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(99,102,241,0.3) 0%, transparent 50%)' }} />
                        <div className="relative">
                          <FileText size={24} className="text-primary-400/60" />
                        </div>
                      </div>
                      <div className="p-3.5">
                        <h3 className="text-sm font-semibold text-surface-900 dark:text-white truncate">{product.name}</h3>
                        <p className="text-[10px] text-surface-400 mt-0.5 capitalize">{product.generatorKey?.replace(/-/g, ' ') || 'Document'}</p>
                        <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-surface-100 dark:border-surface-700/50">
                          <span className="text-[10px] text-surface-400 flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(product.updatedAt || product.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${
                            (product.status || 'draft') === 'draft' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                            'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          }`}>{product.status || 'Draft'}</span>
                        </div>
                      </div>
                    </Link>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                      <button onClick={e => { e.preventDefault(); handleDuplicate(product); }} className="w-6 h-6 bg-white/90 dark:bg-surface-800/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white shadow-sm" title="Duplicate">
                        <Copy size={10} className="text-surface-500" />
                      </button>
                      <button onClick={e => { e.preventDefault(); handleExport(product, 'pdf'); }} className="w-6 h-6 bg-white/90 dark:bg-surface-800/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white shadow-sm" title="Download PDF">
                        <Download size={10} className="text-surface-500" />
                      </button>
                      <button onClick={e => { e.preventDefault(); handleDelete(product.id); }} className="w-6 h-6 bg-white/90 dark:bg-surface-800/90 backdrop-blur-sm rounded-lg flex items-center justify-center hover:bg-white shadow-sm" title="Delete">
                        <Trash2 size={10} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-5 pb-5 space-y-0.5">
                {filteredProducts.map((product: any) => (
                  <div key={product.id} className="group flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                    <Link to={`/generators/${product.generatorKey}?productId=${product.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-8 h-8 bg-surface-100 dark:bg-surface-700 rounded-lg flex items-center justify-center shrink-0">
                        <FileText size={14} className="text-surface-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-surface-800 dark:text-surface-200">{product.name}</p>
                        <p className="text-[11px] text-surface-400 capitalize">{product.generatorKey?.replace(/-/g, ' ')}</p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] text-surface-400 hidden sm:inline">{new Date(product.updatedAt || product.createdAt).toLocaleDateString()}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium hidden sm:inline ${
                        (product.status || 'draft') === 'draft' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>{product.status || 'Draft'}</span>
                      <button onClick={() => handleDuplicate(product)} className="p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface-100 dark:hover:bg-surface-700 rounded" title="Duplicate">
                        <Copy size={12} className="text-surface-400" />
                      </button>
                      <button onClick={() => handleExport(product, 'pdf')} className="p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-surface-100 dark:hover:bg-surface-700 rounded" title="Export">
                        <Download size={12} className="text-surface-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Revenue Chart */}
          <div className="card p-5 animate-fade-up animate-delay-400">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <Activity size={14} className="text-white" />
                </div>
                <h2 className="text-base font-semibold">Revenue Overview</h2>
              </div>
              <select className="text-xs bg-surface-100 dark:bg-surface-800 border-0 rounded-lg px-2.5 py-1.5 outline-none" defaultValue="30d">
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
            <div className="h-40 flex items-end justify-around px-1">
              {Array.from({ length: 30 }, (_, i) => ({
                date: new Date(Date.now() - (29 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                revenue: Math.floor(Math.random() * 5000) + 1000,
              })).map((value, index) => (
                <div key={index} className="flex-1 flex flex-col items-center group">
                  <div
                    className="w-full bg-gradient-to-t from-primary-500/80 to-primary-400/60 rounded-t transition-all duration-200 group-hover:from-primary-400 group-hover:to-primary-300 cursor-pointer relative"
                    style={{ height: `${Math.max(5, (value.revenue / 6000) * 100)}%`, minHeight: '16px' }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-800 dark:bg-surface-200 text-white dark:text-surface-800 text-[9px] px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ${value.revenue.toLocaleString()}
                    </div>
                  </div>
                  {index % 5 === 0 && <span className="text-[8px] text-surface-400 mt-1 hidden sm:inline">{value.date}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Right Sidebar ─── */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <div className="card p-5 animate-fade-up animate-delay-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
                  <History size={14} className="text-surface-500" />
                </div>
                <h2 className="text-sm font-semibold">Recent Activity</h2>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { type: 'ai_generate', text: 'AI generated "Executive Resume"', time: '2 hours ago', icon: Sparkles, color: 'text-violet-500 bg-violet-100 dark:bg-violet-900/30' },
                { type: 'export', text: 'Exported "Business Card" as PDF', time: '5 hours ago', icon: Download, color: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30' },
                { type: 'create', text: 'Created "Q1 Proposal"', time: '1 day ago', icon: Plus, color: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30' },
                { type: 'edit', text: 'Edited "Cover Letter"', time: '2 days ago', icon: FileText, color: 'text-amber-500 bg-amber-100 dark:bg-amber-900/30' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 group cursor-pointer hover:bg-surface-50 dark:hover:bg-surface-800/50 -mx-2 px-2 py-1.5 rounded-lg transition-colors">
                  <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center shrink-0`}>
                    <item.icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-surface-700 dark:text-surface-300 truncate">{item.text}</p>
                    <p className="text-[10px] text-surface-400">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Credits */}
          <div className="card p-5 animate-fade-up animate-delay-300">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center">
                <Crown size={14} className="text-white" />
              </div>
              <h2 className="text-sm font-semibold">AI Credits</h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--surface-200)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--primary-500)" strokeWidth="3" strokeDasharray={`${(stats.aiCredits / 100) * 97} ${100 - (stats.aiCredits / 100) * 97}`} strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-primary-600 dark:text-primary-400">{stats.aiCredits}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-surface-800 dark:text-surface-200">{stats.aiCredits} credits remaining</p>
                <p className="text-[10px] text-surface-400 mt-0.5">Resets on the 1st of each month</p>
                <div className="w-full h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, stats.aiCredits)}%` }} />
                </div>
                <Link to="/subscription" className="text-[10px] font-medium text-primary-600 hover:text-primary-700 mt-1.5 inline-flex items-center gap-0.5">
                  Upgrade plan <ChevronRight size={10} />
                </Link>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="card p-5 animate-fade-up animate-delay-400">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
                  <Bell size={14} className="text-surface-500" />
                </div>
                <h2 className="text-sm font-semibold">Notifications</h2>
              </div>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary-500 text-white text-[9px] font-bold">{unreadCount}</span>
              )}
            </div>
            {Array.isArray(notifications) && notifications.length > 0 ? (
              <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-thin -mx-2">
                {notifications.slice(0, 5).map((notif: any) => (
                  <div key={notif.id} className={`p-2 rounded-lg transition-colors mx-2 ${!notif.isRead ? 'bg-primary-50 dark:bg-primary-900/20' : 'hover:bg-surface-50 dark:hover:bg-surface-800'}`}>
                    <div className="flex items-start gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${!notif.isRead ? 'bg-primary-500' : 'bg-surface-300'}`} />
                      <div className="min-w-0">
                        <p className={`text-xs ${!notif.isRead ? 'font-medium text-surface-800 dark:text-surface-200' : 'text-surface-600 dark:text-surface-400'}`}>{notif.title}</p>
                        <p className="text-[10px] text-surface-400">{new Date(notif.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-surface-400">
                <Bell size={20} className="mx-auto mb-1 opacity-30" />
                <p className="text-xs font-medium">No notifications</p>
              </div>
            )}
          </div>

          {/* Category Distribution */}
          <div className="card p-5 animate-fade-up animate-delay-500">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
                <PieChart size={14} className="text-surface-500" />
              </div>
              <h2 className="text-sm font-semibold">Categories</h2>
            </div>
            <div className="space-y-3">
              {[
                { name: 'Business', value: 35, color: 'bg-primary-500' },
                { name: 'Marketing', value: 25, color: 'bg-emerald-500' },
                { name: 'Design', value: 20, color: 'bg-violet-500' },
                { name: 'Personal', value: 15, color: 'bg-amber-500' },
                { name: 'Other', value: 5, color: 'bg-surface-400' },
              ].map((cat) => (
                <div key={cat.name} className="flex items-center gap-3">
                  <span className="text-xs font-medium w-16 capitalize text-surface-600 dark:text-surface-400">{cat.name}</span>
                  <div className="flex-1 h-2 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                    <div className={`h-full ${cat.color} rounded-full transition-all duration-700`} style={{ width: `${cat.value}%` }} />
                  </div>
                  <span className="text-[11px] text-surface-400 font-mono w-8 text-right">{cat.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Bottom Actions ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-up animate-delay-500">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                <ShoppingCart size={14} className="text-white" />
              </div>
              <h2 className="text-base font-semibold">Recent Orders</h2>
            </div>
            <Link to="/orders" className="text-xs text-primary-600 hover:text-primary-700 font-medium">View all</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-surface-400">
              <ShoppingCart size={28} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">No orders yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {recentOrders.map((order: any) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
                      <ShoppingCart size={15} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-surface-800 dark:text-surface-200">{order.orderNumber}</p>
                      <p className="text-[11px] text-surface-500">${(order.total ?? 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-[10px] rounded-full font-medium ${order.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>{order.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-surface-100 dark:bg-surface-700 flex items-center justify-center">
                <BarChart2 size={14} className="text-surface-500" />
              </div>
              <h2 className="text-base font-semibold">Quick Actions</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'New Product', icon: Plus, link: '/generators', color: 'bg-primary-500 hover:bg-primary-600' },
              { label: 'Orders', icon: ShoppingCart, link: '/orders', color: 'bg-emerald-500 hover:bg-emerald-600' },
              { label: 'Subscription', icon: CreditCard, link: '/subscription', color: 'bg-violet-500 hover:bg-violet-600' },
              { label: 'Settings', icon: Globe, link: '/settings', color: 'bg-amber-500 hover:bg-amber-600' },
            ].map((action) => (
              <Link
                key={action.label}
                to={action.link}
                className={`flex items-center gap-2.5 p-3.5 rounded-xl text-white text-xs font-medium ${action.color} transition-all shadow-sm hover:shadow-md`}
              >
                <action.icon size={16} />
                {action.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
