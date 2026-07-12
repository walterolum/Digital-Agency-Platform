import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { generatorApi } from '../../api/client';
import { GENERATORS } from '@digital-agency/shared';
import {
  Search, Sparkles, FileText, Image, Layout, Zap, Star, ChevronRight,
  BarChart3, Share2, Users, ShoppingBag, GraduationCap, Palette,
  Globe, Camera, QrCode, Mail, File,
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
  business: 'from-blue-500 to-blue-600',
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

export function GeneratorsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');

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

  const filtered = GENERATORS.filter((g) => {
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase()) || g.key.includes(search.toLowerCase());
    const matchCategory = category === 'all' || g.category === category;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold font-display">Design Generators</h1>
        <p className="text-surface-500 mt-1">Choose a generator to start creating professional digital assets.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" size={18} />
          <input
            type="text"
            placeholder="Search generators..."
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
              className={`btn-sm whitespace-nowrap ${category === cat.key ? 'btn-primary' : 'btn-secondary'}`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((generator) => {
          const Icon = iconMap[generator.key] || FileText;
          const color = categoryColors[generator.category] || 'from-surface-500 to-surface-600';
          return (
            <Link
              key={generator.key}
              to={`/generators/${generator.key}`}
              className="card-hover p-5 group"
            >
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="text-white" size={22} />
                </div>
                {generator.isPremium && (
                  <span className="badge bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                    <Star size={12} className="mr-1" /> Premium
                  </span>
                )}
              </div>
              <h3 className="font-semibold mt-4 group-hover:text-primary-600 transition-colors">{generator.name}</h3>
              <p className="text-xs text-surface-400 capitalize mt-1">{generator.category.replace('_', ' ')}</p>
              <div className="flex items-center justify-between mt-4">
                <span className="text-xs text-surface-500">Start creating</span>
                <ChevronRight size={16} className="text-surface-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-surface-400">
          <Search size={48} className="mx-auto mb-4 opacity-50" />
          <p className="font-medium text-lg">No generators found</p>
          <p className="text-sm mt-1">Try adjusting your search or filter</p>
        </div>
      )}
    </div>
  );
}
