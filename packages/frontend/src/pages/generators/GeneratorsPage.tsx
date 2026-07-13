import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GENERATORS } from '@digital-agency/shared';
import {
  Search, Sparkles, FileText, Image, Layout, Zap, Star, ChevronRight,
  BarChart3, Share2, Users, ShoppingBag, GraduationCap, Palette,
  Globe, Camera, QrCode, Mail, ArrowRight,
} from 'lucide-react';

const iconMap: Record<string, any> = {
  'business-card': FileText,
  'cv-resume': FileText,
  'cover-letter': FileText,
  'company-profile': FileText,
  'invoice': FileText,
  'receipt': FileText,
  'quotation': FileText,
  'certificate': GraduationCap,
  'letterhead': FileText,
  'flyer': Image,
  'poster': Image,
  'banner': Image,
  'brochure': FileText,
  'menu': FileText,
  'logo': Image,
  'brand-kit': Palette,
  'social-post': Share2,
  'social-banner': Image,
  'presentation': Layout,
  'portfolio': Layout,
  'landing-page': Globe,
  'website': Globe,
  'event-invitation': Mail,
  'id-card': Users,
  'qr-code': QrCode,
  'email-signature': Mail,
  'business-proposal': FileText,
  'report': BarChart3,
};

const categoryColors: Record<string, string> = {
  business: 'from-indigo-500 to-indigo-600',
  personal: 'from-emerald-500 to-emerald-600',
  marketing: 'from-violet-500 to-violet-600',
  branding: 'from-amber-500 to-amber-600',
  social_media: 'from-pink-500 to-pink-600',
  web: 'from-cyan-500 to-cyan-600',
  event: 'from-rose-500 to-rose-600',
  education: 'from-indigo-500 to-indigo-600',
  identity: 'from-teal-500 to-teal-600',
  proposal: 'from-orange-500 to-orange-600',
};

const categories = [
  { key: 'all', label: 'All' },
  { key: 'business', label: 'Business' },
  { key: 'marketing', label: 'Marketing' },
  { key: 'personal', label: 'Personal' },
  { key: 'branding', label: 'Branding' },
  { key: 'social_media', label: 'Social Media' },
  { key: 'web', label: 'Web' },
  { key: 'event', label: 'Event' },
];

export function GeneratorsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');

  const filtered = GENERATORS.filter((g) => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase()) || g.key.includes(search.toLowerCase());
    const matchCategory = category === 'all' || g.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* ─── Header ─── */}
      <div>
        <h1 className="text-2xl font-bold font-display text-surface-900 dark:text-white">Design Generators</h1>
        <p className="text-surface-500 mt-1">Choose a generator to start creating professional digital assets with AI-powered assistance.</p>
      </div>

      {/* ─── Search & Filters ─── */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
          <input
            type="text"
            placeholder="Search generators..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 rounded-xl outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/30 transition-all placeholder:text-surface-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
              className={`whitespace-nowrap px-3.5 py-2 text-xs font-medium rounded-lg border transition-all ${
                category === cat.key
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                  : 'border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-400 hover:border-surface-300 dark:hover:border-surface-600 hover:text-surface-800 dark:hover:text-surface-200'
              }`}
            >
              {cat.label}
              {cat.key !== 'all' && (
                <span className="ml-1.5 text-[10px] opacity-60">{GENERATORS.filter(g => g.category === cat.key).length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Grid ─── */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-surface-400">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center">
            <Search size={32} className="opacity-40" />
          </div>
          <p className="font-semibold text-lg text-surface-600 dark:text-surface-400">No generators found</p>
          <p className="text-sm mt-1">Try adjusting your search or filter</p>
          <button onClick={() => { setSearch(''); setCategory('all'); }} className="mt-4 text-xs font-medium text-primary-600 hover:text-primary-700">
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((generator, idx) => {
            const Icon = iconMap[generator.key] || FileText;
            const color = categoryColors[generator.category] || 'from-surface-500 to-surface-600';
            return (
              <Link
                key={generator.key}
                to={`/generators/${generator.key}`}
                className="card-hover p-5 group animate-fade-up"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="text-white" size={22} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {generator.isPremium && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-medium">
                        <Star size={10} /> Premium
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="font-semibold mt-4 text-surface-900 dark:text-white group-hover:text-primary-600 transition-colors">{generator.name}</h3>
                <p className="text-xs text-surface-400 capitalize mt-1">{generator.category.replace('_', ' ')}</p>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-surface-100 dark:border-surface-800">
                  <span className="text-[11px] text-surface-500">Start creating</span>
                  <ArrowRight size={15} className="text-surface-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
