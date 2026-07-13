import { useState } from 'react';
import {
  Type, Palette, Layout, Image, Component, Layers,
  ChevronDown, ChevronRight, Trash2, Copy, Eye, EyeOff,
  ZoomIn, ZoomOut, RotateCcw, Lock, Unlock,
} from 'lucide-react';
import type { DesignState, DesignElement } from '../../store/generator-store';

interface DesignControlsProps {
  designState: DesignState | null;
  selectedElementId: string | null;
  onUpdateColors: (colors: Partial<DesignState['colors']>) => void;
  onUpdateFonts: (fonts: Partial<DesignState['fonts']>) => void;
  onUpdateElement: (id: string, updates: Partial<DesignElement>) => void;
  onRemoveElement: (id: string) => void;
  onDuplicateElement: () => void;
  onSelectElement: (id: string | null) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
}

type PanelKey = 'typography' | 'colors' | 'layout' | 'elements';

const FONTS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Playfair Display', label: 'Playfair Display' },
  { value: 'Montserrat', label: 'Montserrat' },
  { value: 'Space Grotesk', label: 'Space Grotesk' },
  { value: 'DM Serif Display', label: 'DM Serif Display' },
  { value: 'Lora', label: 'Lora' },
  { value: 'Lato', label: 'Lato' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Merriweather', label: 'Merriweather' },
  { value: 'Fira Sans', label: 'Fira Sans' },
  { value: 'Quicksand', label: 'Quicksand' },
];

const FONT_SIZES = [8, 10, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72];

export function DesignControls({
  designState, selectedElementId,
  onUpdateColors, onUpdateFonts, onUpdateElement,
  onRemoveElement, onDuplicateElement, onSelectElement,
  zoom, onZoomChange,
}: DesignControlsProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['typography', 'colors', 'elements']));
  const [colorInput, setColorInput] = useState<string>('');

  const toggleSection = (key: string) => {
    const next = new Set(expandedSections);
    if (next.has(key)) next.delete(key); else next.add(key);
    setExpandedSections(next);
  };

  if (!designState) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-surface-400 p-6 text-center">
        <Layers size={32} className="mb-2 opacity-40" />
        <p className="text-xs font-medium">Select an element to edit</p>
      </div>
    );
  }

  const selectedEl = designState.elements.find(e => e.id === selectedElementId);

  const Section = ({ id, title, icon: Icon, children }: { id: string; title: string; icon: any; children: React.ReactNode }) => {
    const isOpen = expandedSections.has(id);
    return (
      <div className="border-b border-surface-100 dark:border-surface-700/50">
        <button
          onClick={() => toggleSection(id)}
          className="flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-surface-500 hover:text-surface-700 dark:hover:text-surface-300 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Icon size={13} />
            {title}
          </span>
          {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        {isOpen && <div className="px-4 pb-4 space-y-3">{children}</div>}
      </div>
    );
  };

  const ColorRow = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
    <div className="flex items-center gap-2">
      <div className="relative">
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          className="w-7 h-7 rounded-lg cursor-pointer border border-surface-200 dark:border-surface-600 p-0.5 bg-transparent"
        />
        <div className="absolute inset-0 rounded-lg ring-1 ring-inset ring-black/5 pointer-events-none" />
      </div>
      <input
        type="text"
        value={value}
        onChange={e => {
          const v = e.target.value;
          if (/^#[0-9a-fA-F]{0,6}$/.test(v)) onChange(v);
        }}
        className="flex-1 text-xs bg-transparent border border-surface-200 dark:border-surface-600 rounded-lg px-2 py-1 font-mono focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30 outline-none"
      />
      <span className="text-[10px] text-surface-400 w-8 text-right">{label}</span>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between shrink-0">
        <span className="text-xs font-semibold uppercase tracking-wider text-surface-500">Design Controls</span>
        <div className="flex items-center gap-1">
          <button onClick={() => onZoomChange(Math.max(25, zoom - 10))} className="p-1 hover:bg-surface-100 dark:hover:bg-surface-800 rounded transition-colors">
            <ZoomOut size={13} className="text-surface-400" />
          </button>
          <span className="text-[11px] font-mono font-medium w-8 text-center text-surface-500">{zoom}%</span>
          <button onClick={() => onZoomChange(Math.min(200, zoom + 10))} className="p-1 hover:bg-surface-100 dark:hover:bg-surface-800 rounded transition-colors">
            <ZoomIn size={13} className="text-surface-400" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-surface-100 dark:divide-surface-700/50">
        {/* Element Editor */}
        {selectedEl && (
          <div className="px-4 py-3 bg-primary-50/50 dark:bg-primary-900/10 border-b border-primary-100 dark:border-primary-900/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase text-primary-600 dark:text-primary-400 flex items-center gap-1.5">
                <Component size={12} />
                {selectedEl.type}
              </span>
              <div className="flex items-center gap-0.5">
                <button onClick={() => onDuplicateElement()} className="p-1 hover:bg-white/50 dark:hover:bg-surface-800 rounded transition-colors" title="Duplicate">
                  <Copy size={12} className="text-surface-500" />
                </button>
                <button onClick={() => onUpdateElement(selectedEl.id, { visible: !selectedEl.visible })} className="p-1 hover:bg-white/50 dark:hover:bg-surface-800 rounded transition-colors" title={selectedEl.visible ? 'Hide' : 'Show'}>
                  {selectedEl.visible ? <Eye size={12} className="text-surface-500" /> : <EyeOff size={12} className="text-surface-400" />}
                </button>
                <button onClick={() => onUpdateElement(selectedEl.id, { locked: !selectedEl.locked })} className="p-1 hover:bg-white/50 dark:hover:bg-surface-800 rounded transition-colors" title={selectedEl.locked ? 'Unlock' : 'Lock'}>
                  {selectedEl.locked ? <Lock size={12} className="text-amber-500" /> : <Unlock size={12} className="text-surface-400" />}
                </button>
                <button onClick={() => onRemoveElement(selectedEl.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-colors" title="Delete">
                  <Trash2 size={12} className="text-red-500" />
                </button>
              </div>
            </div>

            {selectedEl.type === 'text' && (
              <div className="space-y-2">
                <textarea
                  className="w-full text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-lg p-2 resize-none h-16 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/30"
                  value={String(selectedEl.content?.text || '')}
                  onChange={e => onUpdateElement(selectedEl.id, { content: { ...selectedEl.content, text: e.target.value } })}
                />
              </div>
            )}

            <div className="grid grid-cols-4 gap-1.5 mt-2">
              {(['x', 'y', 'width', 'height'] as const).map(prop => (
                <div key={prop}>
                  <label className="text-[9px] font-medium text-surface-400 uppercase block mb-0.5">{prop}</label>
                  <input
                    type="number"
                    className="w-full text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-lg px-1.5 py-1 outline-none focus:border-primary-500"
                    value={selectedEl[prop]}
                    onChange={e => onUpdateElement(selectedEl.id, { [prop]: Number(e.target.value) })}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 mt-2">
              <label className="text-[9px] font-medium text-surface-400 uppercase">Opacity</label>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(selectedEl.opacity * 100)}
                onChange={e => onUpdateElement(selectedEl.id, { opacity: Number(e.target.value) / 100 })}
                className="flex-1 h-1 accent-primary-500"
              />
              <span className="text-[10px] font-mono text-surface-500 w-8 text-right">{Math.round(selectedEl.opacity * 100)}%</span>
            </div>
          </div>
        )}

        {/* Typography */}
        <Section id="typography" title="Typography" icon={Type}>
          <div className="space-y-2.5">
            <div>
              <label className="text-[10px] font-medium text-surface-400 uppercase block mb-1">Heading Font</label>
              <select
                value={designState.fonts.heading}
                onChange={e => onUpdateFonts({ heading: e.target.value })}
                className="w-full text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-lg px-2 py-1.5 outline-none focus:border-primary-500"
              >
                {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-medium text-surface-400 uppercase block mb-1">Body Font</label>
              <select
                value={designState.fonts.body}
                onChange={e => onUpdateFonts({ body: e.target.value })}
                className="w-full text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-lg px-2 py-1.5 outline-none focus:border-primary-500"
              >
                {FONTS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
          </div>
        </Section>

        {/* Colors */}
        <Section id="colors" title="Colors" icon={Palette}>
          <div className="space-y-1.5">
            <ColorRow label="Primary" value={designState.colors.primary} onChange={v => onUpdateColors({ primary: v })} />
            <ColorRow label="Secondary" value={designState.colors.secondary} onChange={v => onUpdateColors({ secondary: v })} />
            <ColorRow label="Accent" value={designState.colors.accent} onChange={v => onUpdateColors({ accent: v })} />
            <ColorRow label="Background" value={designState.colors.background} onChange={v => onUpdateColors({ background: v })} />
            <ColorRow label="Text" value={designState.colors.text} onChange={v => onUpdateColors({ text: v })} />
          </div>
        </Section>

        {/* Layout */}
        <Section id="layout" title="Layout" icon={Layout}>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-medium text-surface-400 uppercase block mb-1">Width (px)</label>
              <input
                type="number"
                className="w-full text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-lg px-2 py-1.5 outline-none focus:border-primary-500"
                value={designState.metadata.width}
                onChange={e => {
                  const ds = { ...designState, metadata: { ...designState.metadata, width: Number(e.target.value) } };
                  // updating the design state would need a different approach
                }}
              />
            </div>
            <div>
              <label className="text-[10px] font-medium text-surface-400 uppercase block mb-1">Height (px)</label>
              <input
                type="number"
                className="w-full text-xs bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-600 rounded-lg px-2 py-1.5 outline-none focus:border-primary-500"
                value={designState.metadata.height}
                onChange={e => {
                  const ds = { ...designState, metadata: { ...designState.metadata, height: Number(e.target.value) } };
                }}
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] font-medium text-surface-400 uppercase block mb-1">Orientation</label>
            <div className="flex gap-1.5">
              {(['portrait', 'landscape'] as const).map(o => (
                <button
                  key={o}
                  className={`flex-1 text-xs py-1.5 rounded-lg border transition-all ${
                    designState.metadata.orientation === o
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 font-medium'
                      : 'border-surface-200 dark:border-surface-600 text-surface-500 hover:border-surface-300'
                  }`}
                >
                  {o.charAt(0).toUpperCase() + o.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* Elements List */}
        <Section id="elements" title={`Elements (${designState.elements.length})`} icon={Layers}>
          <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-thin">
            {designState.elements.length === 0 ? (
              <p className="text-xs text-surface-400 text-center py-4">No elements yet</p>
            ) : (
              designState.elements.map((el, idx) => (
                <button
                  key={el.id}
                  onClick={() => onSelectElement(el.id)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                    selectedElementId === el.id
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 font-medium'
                      : 'hover:bg-surface-50 dark:hover:bg-surface-800 text-surface-600 dark:text-surface-400'
                  }`}
                >
                  <span className="text-[10px] text-surface-400 w-4 text-right">{idx + 1}</span>
                  <span className="capitalize">{el.type}</span>
                  {el.locked && <Lock size={10} className="text-amber-500 ml-auto" />}
                  {!el.visible && <EyeOff size={10} className="text-surface-400 ml-auto" />}
                </button>
              ))
            )}
          </div>
        </Section>
      </div>
    </div>
  );
}
