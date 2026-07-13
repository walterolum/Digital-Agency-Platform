import React, { useState, useMemo } from 'react';
import { Sparkles, Star, Download, Eye, Check, X, Filter, ChevronRight, Clock, ArrowRight } from 'lucide-react';

interface Template {
  id: string;
  name: string;
  description: string;
  style: string;
  category: string;
  popularity: number;
  isPremium: boolean;
  previewColors: { primary: string; accent: string };
}

const TEMPLATES: Template[] = [
  { id: 'corporate', name: 'Corporate Commander', description: 'Trusted navy, gold accents, formal structure — ideal for executive and board-level presentations', style: 'corporate', category: 'Professional', popularity: 95, isPremium: false, previewColors: { primary: '#1e3a5f', accent: '#c9a84c' } },
  { id: 'minimalist', name: 'Minimal Edge', description: 'Clean lines, maximum whitespace, charcoal accents — perfect for modern creative agencies', style: 'minimalist', category: 'Minimal', popularity: 88, isPremium: false, previewColors: { primary: '#18181b', accent: '#e4e4e7' } },
  { id: 'creative', name: 'Creative Spark', description: 'Bold purple, coral energy, playful accents — designed for innovative brands', style: 'creative', category: 'Creative', popularity: 92, isPremium: false, previewColors: { primary: '#7c3aed', accent: '#fbbf24' } },
  { id: 'luxury', name: 'Luxury Gold', description: 'Dark elegance, gold trim, refined serif — premium feel for high-end brands', style: 'luxury', category: 'Premium', popularity: 97, isPremium: true, previewColors: { primary: '#111827', accent: '#d4a574' } },
  { id: 'modern', name: 'Modern Blueprint', description: 'Clean blue, teal energy, contemporary — versatile for any modern business', style: 'modern', category: 'Professional', popularity: 90, isPremium: false, previewColors: { primary: '#2563eb', accent: '#06b6d4' } },
  { id: 'vintage', name: 'Vintage Charm', description: 'Warm terracotta, cream background, classic serifs — for timeless traditional brands', style: 'vintage', category: 'Classic', popularity: 78, isPremium: false, previewColors: { primary: '#7c2d12', accent: '#d6d3d1' } },
  { id: 'elegant', name: 'Elegant Rose', description: 'Blush rose, gold accents, graceful refinement — perfect for luxury and lifestyle brands', style: 'elegant', category: 'Premium', popularity: 85, isPremium: true, previewColors: { primary: '#8b5e83', accent: '#d4af37' } },
  { id: 'dark', name: 'Dark Prestige', description: 'Deep charcoal, electric blue, premium dark mode — for bold forward-thinking brands', style: 'dark', category: 'Professional', popularity: 91, isPremium: false, previewColors: { primary: '#0f172a', accent: '#38bdf8' } },
  { id: 'neon', name: 'Neon Pulse', description: 'Electric purple, cyan, vibrant — high-energy for events, entertainment, and startups', style: 'neon', category: 'Creative', popularity: 82, isPremium: false, previewColors: { primary: '#6d28d9', accent: '#06b6d4' } },
  { id: 'magazine', name: 'Premium Magazine', description: 'Clean editorial, bold headlines, refined sans — editorial quality for reports and portfolios', style: 'magazine', category: 'Premium', popularity: 93, isPremium: true, previewColors: { primary: '#1a1a2e', accent: '#e94560' } },
  { id: 'premium-resume', name: 'Executive Resume', description: 'Charcoal sidebar, gold accents, two-column editorial layout — for C-suite professionals', style: 'premium-resume', category: 'Premium', popularity: 96, isPremium: true, previewColors: { primary: '#1a1a2e', accent: '#e8b84b' } },
];

const CATEGORIES = ['All', 'Professional', 'Premium', 'Creative', 'Minimal', 'Classic'];

interface TemplateMarketplaceProps {
  generatorKey: string;
  onSelectTemplate: (style: string) => void;
  onClose: () => void;
  recommendedStyle?: string;
}

export default function TemplateMarketplace({ generatorKey, onSelectTemplate, onClose, recommendedStyle }: TemplateMarketplaceProps) {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showPremium, setShowPremium] = useState(false);

  const filtered = useMemo(() => {
    return TEMPLATES.filter(t => {
      if (category !== 'All' && t.category !== category) return false;
      if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
      if (showPremium && !t.isPremium) return false;
      return true;
    }).sort((a, b) => b.popularity - a.popularity);
  }, [category, search, showPremium]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col m-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shrink-0">
          <div>
            <h2 className="text-lg font-bold font-display">Premium Template Library</h2>
            <p className="text-xs text-gray-500 mt-0.5">Professionally designed templates for every need</p>
          </div>
          <button onClick={onClose} className="btn-ghost btn-sm p-1.5 rounded-lg hover:bg-gray-100"><X size={18} /></button>
        </div>

        <div className="flex items-center gap-3 px-6 py-3 border-b border-gray-100 shrink-0 flex-wrap">
          <div className="relative flex-1 max-w-xs">
            <input
              type="text"
              placeholder="Search templates..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
            />
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="flex gap-1">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                category === c ? 'border-indigo-500 bg-indigo-50 text-indigo-600' : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}>{c}</button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer ml-auto">
            <input type="checkbox" checked={showPremium} onChange={e => setShowPremium(e.target.checked)} className="w-3.5 h-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
            <Star size={11} className="text-amber-400" /> Premium only
          </label>
        </div>

        {recommendedStyle && (
          <div className="mx-6 mt-3 p-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-500" />
              <span className="text-xs font-medium text-indigo-700">AI Recommendation</span>
            </div>
            <p className="text-xs text-indigo-600 mt-0.5">
              Based on your input, we recommend starting with the <strong>{TEMPLATES.find(t => t.style === recommendedStyle)?.name || recommendedStyle}</strong> template.
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(tpl => (
              <div
                key={tpl.id}
                className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 hover:border-indigo-300 transition-all duration-200 cursor-pointer"
                onClick={() => onSelectTemplate(tpl.style)}
              >
                <div className="relative h-28 flex items-end p-4 overflow-hidden" style={{ background: `linear-gradient(135deg, ${tpl.previewColors.primary} 0%, ${tpl.previewColors.accent} 100%)` }}>
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 50%)' }} />
                  <div className="relative flex items-center gap-2">
                    <div className="flex -space-x-1.5">
                      <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: tpl.previewColors.primary }} />
                      <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: tpl.previewColors.accent }} />
                    </div>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${tpl.isPremium ? 'text-amber-800 bg-amber-100' : 'text-white/80 bg-white/15 backdrop-blur-sm'}`}>
                      {tpl.category}
                    </span>
                  </div>
                  {tpl.style === recommendedStyle && (
                    <span className="absolute top-2 right-2 text-[10px] font-bold text-white bg-indigo-500 shadow-sm px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Sparkles size={9} /> Recommended
                    </span>
                  )}
                  {tpl.isPremium && <span className="absolute top-2 left-2 text-[9px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-full flex items-center gap-1"><Star size={8} /> Premium</span>}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-gray-900 leading-snug">{tpl.name}</h3>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <Star size={10} className="text-amber-400 fill-amber-400" />
                      <span className="text-[10px] font-medium text-gray-500">{tpl.popularity}%</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed line-clamp-2">{tpl.description}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <span className="text-[10px] text-gray-400 capitalize font-medium">{tpl.style}</span>
                    <button className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg transition-colors shadow-sm">
                      Select <ChevronRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                <Filter size={24} className="opacity-50" />
              </div>
              <p className="text-sm font-medium text-gray-500">No templates match your filters</p>
              <p className="text-xs mt-1">Try adjusting your search or category filter</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 shrink-0 bg-gray-50 rounded-b-2xl">
          <span className="text-xs text-gray-400">{filtered.length} of {TEMPLATES.length} templates</span>
          <button onClick={onClose} className="text-xs font-medium text-gray-600 hover:text-gray-800">Cancel</button>
        </div>
      </div>
    </div>
  );
}
