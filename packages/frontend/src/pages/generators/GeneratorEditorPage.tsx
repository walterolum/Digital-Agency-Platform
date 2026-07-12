import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useGeneratorStore } from '../../store/generator-store';
import { productApi, generatorApi, userApi, templateLibraryApi } from '../../api/client';
import { buildTemplateDesign, getSampleData, getTemplates } from '../../lib/template';
import type { TemplateEntry, DesignState } from '../../lib/template';
import {
  Save, Download, ZoomIn, ZoomOut, FileText, Loader2, Square,
  Sparkles, Send, Image as ImageIcon, Type, Palette, Settings,
  Eye, EyeOff, Trash2, Copy, MessageSquare, Maximize2, Minimize2,
  LayoutGrid, X,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ChatMsg { role: 'user' | 'assistant'; content: string }
interface FieldData { [fieldId: string]: string | number | boolean }

export function GeneratorEditorPage() {
  const { key } = useParams<{ key: string }>();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get('productId');

  const {
    designState, isDirty, setDesignState, setProductId, setDirty, reset,
  } = useGeneratorStore();

  const [generator, setGenerator] = useState<any>(null);
  const [productName, setProductName] = useState('Untitled Design');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [zoom, setZoom] = useState(70);
  const [dragging, setDragging] = useState<{ id: string; ox: number; oy: number } | null>(null);
  const [selectedEl, setSelectedEl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [sessionData, setSessionData] = useState<Record<string, any>>({});
  const [chatStarted, setChatStarted] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [showCanvas, setShowCanvas] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState<TemplateEntry[]>([]);
  const [premiumTemplates, setPremiumTemplates] = useState<any[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string>('all');
  const [availableStyles, setAvailableStyles] = useState<{ id: string; name: string; description: string }[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);

  const [editInput, setEditInput] = useState('');
  const [editingElId, setEditingElId] = useState<string | null>(null);

  const [showAIGenerate, setShowAIGenerate] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSelectedStyle, setAiSelectedStyle] = useState<string>('modern');
  const [savedTemplates, setSavedTemplates] = useState<any[]>([]);
  const [showSavedTemplates, setShowSavedTemplates] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const gen = await generatorApi.getByKey(key!);
        setGenerator(gen.data.data);

        if (productId) {
          const prod = await productApi.getById(productId);
          const pd = prod.data.data;
          setDesignState(pd.designState);
          setProductName(pd.name);
          setProductId(productId);
          setMessages(pd.designState?.chatHistory || []);
          setSessionData(pd.designState?.sessionData || {});
          setChatStarted(true);
        } else {
          let ds: DesignState | null = null;
          let sessionFields: Record<string, any> = {};
          let tplName = '';

          try {
            const premium = await templateLibraryApi.getForGenerator(key!, 'modern');
            const tpl = premium.data.data;
            if (tpl && tpl.designState) {
              ds = tpl.designState;
              sessionFields = tpl.designState.sections || {};
              tplName = tpl.name;
            }
            const stylesRes = await templateLibraryApi.getStyles();
            setAvailableStyles(stylesRes.data.data || []);
          } catch {}

          if (!ds) {
            const tpls = getTemplates(key!);
            setTemplates(tpls);
            const first = tpls[0];
            ds = buildTemplateDesign(gen.data.data, first.data, first.themeIndex);
            sessionFields = first.data;
            tplName = first.name;
          }

          setDesignState(ds);
          setSessionData(sessionFields);
          const welcomeMsg = `I've prepared a professionally designed **${tplName || gen.data.data.name}** template for you. Edit any text directly on the canvas, tell me your details to customize, or click the **Templates** button to browse all 6 styles.`;
          setMessages([{ role: 'assistant', content: welcomeMsg }]);
          setChatStarted(true);
        }
      } catch {
        toast.error('Failed to load generator');
      }
    };
    load();
    return () => reset();
  }, [key, productId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (showSavedTemplates) loadSavedTemplates();
  }, [showSavedTemplates]);

  useEffect(() => {
    if (showTemplates) {
      loadPremiumTemplates();
    }
  }, [showTemplates, selectedStyle]);

  const loadPremiumTemplates = async () => {
    setTemplatesLoading(true);
    try {
      const styleParam = selectedStyle !== 'all' ? selectedStyle : undefined;
      const res = await templateLibraryApi.getForGenerator(key!, styleParam);
      setPremiumTemplates(res.data.data || []);
    } catch {
      setPremiumTemplates([]);
    } finally {
      setTemplatesLoading(false);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || chatLoading) return;
    const userMsg: ChatMsg = { role: 'user', content: text.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput('');
    setChatLoading(true);
    setChatStarted(true);

    try {
      const res = await generatorApi.chat(key!, updated, sessionData);
      const data = res.data.data;
      const aiMsg: ChatMsg = { role: 'assistant', content: data.message };
      setMessages(prev => [...prev, aiMsg]);

      const collected = data.collectedData || {};
      const merged = { ...getSampleData(key!), ...collected };
      setSessionData(merged);

      const meaningfulKeys = Object.keys(collected).filter(k => !['style', 'themeId', 'chatHistory', 'sessionData'].includes(k));
      const hasDesignUpdates = data.designUpdates && Object.keys(data.designUpdates).length > 0;

      if ((meaningfulKeys.length > 0 || hasDesignUpdates) && generator) {
        let ds = meaningfulKeys.length > 0
          ? buildTemplateDesign(generator, merged)
          : { ...designState } as any;

        if (designState) {
          ds.colors = designState.colors;
          ds.fonts = designState.fonts;
          ds.themeId = designState.themeId;
        }

        if (data.designUpdates) {
          const updates = data.designUpdates;
          if (updates.themeId) ds.themeId = updates.themeId;
          if (updates.colors) ds.colors = { ...ds.colors, ...updates.colors };
          if (updates.style) {
            const theme = generator?.config?.themes?.find((t: any) => t.id === updates.themeId || t.name.toLowerCase() === updates.style);
            if (theme) {
              ds.colors = { primary: theme.primaryColor, secondary: theme.secondaryColor, accent: theme.accentColor, background: theme.backgroundColor, text: theme.textColor };
              ds.fonts = { heading: theme.fontFamily, body: ds.fonts?.body || 'Inter' };
            }
          }
        }

        setDesignState(ds);
        setDirty(true);
      }
    } catch {
      toast.error('Failed to get response');
    } finally {
      setChatLoading(false);
    }
  };

  const handleExport = async (format: string) => {
    if (!designState) return;
    setExporting(format);
    try {
      const res = await generatorApi.exportDesign(key!, designState, format);
      const blob = new Blob([res.data], { type: res.headers['content-type'] as string });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${productName.replace(/\s+/g, '-').toLowerCase()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Exported as ${format.toUpperCase()}`);
    } catch {
      toast.error('Export failed');
    } finally {
      setExporting(null);
    }
  };

  const handleSave = async () => {
    if (!designState) return;
    setSaving(true);
    try {
      const dsToSave = { ...designState, chatHistory: messages, sessionData };
      const pid = useGeneratorStore.getState().currentProductId;
      if (pid) {
        await productApi.update(pid, { name: productName, designState: dsToSave });
      } else {
        const res = await productApi.create({ generatorKey: key, name: productName, designState: dsToSave });
        setProductId(res.data.data.id);
      }
      setDirty(false);
      toast.success('Saved!');
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent, elId: string) => {
    if (!designState) return;
    e.stopPropagation();
    const el = designState.elements.find(x => x.id === elId);
    if (!el || el.locked) return;
    setSelectedEl(elId);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const scale = zoom / 100;
    setDragging({ id: elId, ox: e.clientX / scale - el.x, oy: e.clientY / scale - el.y });
  };

  useEffect(() => {
    if (!dragging || !designState) return;
    const handleMove = (e: MouseEvent) => {
      const scale = zoom / 100;
      const x = Math.max(0, Math.round(e.clientX / scale - dragging.ox));
      const y = Math.max(0, Math.round(e.clientY / scale - dragging.oy));
      setDesignState({
        ...designState,
        elements: designState.elements.map(el => el.id === dragging.id ? { ...el, x, y } : el),
      });
    };
    const handleUp = () => { setDragging(null); setDirty(true); };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => { window.removeEventListener('mousemove', handleMove); window.removeEventListener('mouseup', handleUp); };
  }, [dragging, zoom]);

  const isElSelected = (id: string) => {
    if (!designState) return false;
    const el = designState.elements.find(e => e.id === id);
    return el && selectedEl === id;
  };

  const updateEl = (id: string, updates: any) => {
    if (!designState) return;
    setDesignState({
      ...designState,
      elements: designState.elements.map(el => el.id === id ? { ...el, ...updates } : el),
    });
    setDirty(true);
  };

  const removeEl = (id: string) => {
    if (!designState) return;
    setDesignState({
      ...designState,
      elements: designState.elements.filter(el => el.id !== id),
    });
    setSelectedEl(null);
    setDirty(true);
  };

  const duplicateEl = () => {
    if (!designState || !selectedEl) return;
    const el = designState.elements.find(e => e.id === selectedEl);
    if (!el) return;
    const copy = { ...el, id: `el-${Date.now()}`, x: el.x + 20, y: el.y + 20, zIndex: designState.elements.length + 1 };
    setDesignState({ ...designState, elements: [...designState.elements, copy] });
    setDirty(true);
  };

  const applyTemplate = (entry: TemplateEntry) => {
    if (!generator) return;
    const ds = buildTemplateDesign(generator, entry.data, entry.themeIndex);
    setDesignState(ds);
    setSessionData(entry.data);
    setDirty(true);
    setShowTemplates(false);
    const msg = `Switched to **${entry.name}** template. Edit directly on the canvas or tell me what to customize.`;
    setMessages(prev => [...prev, { role: 'assistant', content: msg }]);
  };

  const loadSavedTemplates = async () => {
    try {
      const res = await userApi.getTemplates({ generatorKey: key, limit: 50 });
      setSavedTemplates(res.data.data || []);
    } catch {
      // Silently fail
    }
  };

  const handleAIGenerate = async () => {
    if (!aiPrompt.trim() || aiGenerating || !generator) return;
    setAiGenerating(true);
    try {
      const res = await generatorApi.aiGenerate(key!, aiPrompt.trim(), { style: aiSelectedStyle });
      const result = res.data.data;
      const ds = result.designState;
      setDesignState(ds);
      setSessionData({ ...sessionData, ...ds.sections });
      setDirty(true);
      const msg = `✨ **${result.name}** generated!\n\n${result.description}\n\n*Style: ${result.style} · Generated with ${result.provider} (${result.model})*\n\nEdit any element directly on the canvas or tell me what to customize.`;
      setMessages(prev => [...prev, { role: 'assistant', content: msg }]);
      setShowAIGenerate(false);
      setAiPrompt('');

      try {
        await userApi.saveTemplate({
          generatorKey: key,
          name: result.name,
          description: result.description,
          style: result.style,
          designState: ds,
        });
      } catch {
        // Silently fail - save is best-effort
      }
    } catch {
      toast.error('AI generation failed. Check your API key or try again.');
    } finally {
      setAiGenerating(false);
    }
  };

  const quickPrompts = [
    { label: 'Minimalist', desc: 'Clean, simple, lots of whitespace' },
    { label: 'Bold Premium', desc: 'High-impact with dark tones and gold accents' },
    { label: 'Warm Elegant', desc: 'Refined earth tones and serif typography' },
    { label: 'Modern Corporate', desc: 'Professional navy and clean sans-serif' },
  ];

  const handleQuickPrompt = (label: string) => {
    const fullPrompt = `Create a ${label.toLowerCase()} ${generator?.name || 'design'}`;
    setAiPrompt(fullPrompt);
    const styleMap: Record<string, string> = {
      'Minimalist': 'minimalist',
      'Bold Premium': 'luxury',
      'Warm Elegant': 'elegant',
      'Modern Corporate': 'corporate',
    };
    setAiSelectedStyle(styleMap[label] || 'modern');
  };

  if (!generator) {
    return <div className="flex items-center justify-center h-96"><Loader2 size={32} className="animate-spin text-primary-500" /></div>;
  }

  const selectedElData = designState?.elements.find(e => e.id === selectedEl);
  const elCount = designState?.elements?.filter(e => !e.locked).length || 0;

  return (<>
    <div className="flex h-[calc(100vh-8rem)] -m-6 gap-0">
      <div className="flex-1 flex flex-col bg-surface-100 dark:bg-surface-900 min-w-0">
        <div className="flex items-center justify-between px-4 py-2 bg-white dark:bg-surface-800 border-b border-surface-200 dark:border-surface-700 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={() => setShowCanvas(!showCanvas)} className="btn-ghost btn-sm p-1.5 lg:hidden">
              {showCanvas ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
            <input className="text-base font-semibold font-display bg-transparent border-none focus:outline-none truncate min-w-0 max-w-[200px]" value={productName} onChange={e => { setProductName(e.target.value); setDirty(true); }} />
            {isDirty && <span className="badge-warning text-[10px] shrink-0">Unsaved</span>}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button onClick={() => setZoom(Math.max(25, zoom - 10))} className="btn-ghost btn-sm p-1"><ZoomOut size={14} /></button>
            <span className="text-[11px] font-medium w-8 text-center">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="btn-ghost btn-sm p-1"><ZoomIn size={14} /></button>
            <div className="w-px h-4 bg-surface-200 dark:bg-surface-700 mx-1" />
            <button onClick={() => setShowTemplates(true)} className="btn-secondary btn-sm text-xs py-1 px-2.5"><LayoutGrid size={12} /> Templates</button>
            <div className="w-px h-4 bg-surface-200 dark:bg-surface-700 mx-1" />
            <button onClick={handleSave} disabled={!isDirty || saving} className="btn-primary btn-sm text-xs py-1 px-2.5">
              {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
              Save
            </button>
            <div className="relative group">
              <button className="btn-secondary btn-sm text-xs py-1 px-2.5"><Download size={12} /> Export</button>
              <div className="absolute right-0 top-full mt-1 w-28 bg-white dark:bg-surface-800 rounded-lg shadow-xl border border-surface-200 dark:border-surface-700 py-0.5 hidden group-hover:block z-20">
                {['pdf', 'png', 'jpg', 'svg'].map(fmt => (
                  <button key={fmt} onClick={() => handleExport(fmt)} className="flex items-center gap-1.5 w-full px-2.5 py-1.5 text-xs hover:bg-surface-50 dark:hover:bg-surface-700">
                    {exporting === fmt ? <Loader2 size={11} className="animate-spin" /> : <FileText size={11} />}
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {showCanvas && (
          <div className="flex-1 flex items-center justify-center p-4 overflow-auto" onClick={() => setSelectedEl(null)}>
            <div
              ref={canvasRef}
              className="relative shadow-lg rounded-lg overflow-hidden cursor-crosshair"
              style={{
                width: (designState?.metadata?.width || 800) * (zoom / 100),
                height: (designState?.metadata?.height || 600) * (zoom / 100),
                backgroundColor: designState?.colors?.background || '#fff',
                transition: dragging ? 'none' : 'all 0.15s',
              }}
            >
              {(!designState?.elements || designState.elements.length === 0) && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="text-center animate-pulse">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
                      <Sparkles size={28} className="text-white" />
                    </div>
                    <p className="text-sm font-medium text-surface-400">Generating your professional template...</p>
                    <p className="text-xs text-surface-300 mt-1">Loading premium design with colors, fonts, and layout</p>
                  </div>
                </div>
              )}
              {designState?.elements?.map(el => {
                if (!el.visible) return null;
                const isSel = isElSelected(el.id);
                const elBoxShadow = isSel
                  ? '0 0 0 2px #fff, 0 0 0 4px var(--color-primary-500, #3b82f6), 0 8px 25px rgba(0,0,0,0.12)'
                  : '0 2px 8px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)';
                return (
                  <div key={el.id}
                    onMouseDown={e => handleCanvasMouseDown(e, el.id)}
                    className={`absolute ${el.locked ? 'cursor-default' : 'cursor-move'} ${isSel ? 'z-40' : 'hover:z-30'}`}
                    style={{
                      left: el.x * (zoom / 100), top: el.y * (zoom / 100),
                      width: el.width * (zoom / 100), height: el.height * (zoom / 100),
                      transform: `rotate(${el.rotation}deg)`, opacity: el.opacity,
                      zIndex: el.zIndex, transition: dragging?.id === el.id ? 'none' : undefined,
                      boxShadow: elBoxShadow,
                      borderRadius: el.type === 'shape' ? `${(Number(el.content?.borderRadius) || 0) * (zoom / 100)}px` : '2px',
                    }}
                  >
                    {el.type === 'text' && (
                      <div className="w-full h-full overflow-hidden" style={{
                        fontFamily: (el.style?.fontFamily as any) || designState?.fonts?.body || 'Inter',
                        color: String(el.content?.color || designState?.colors?.text || '#1e293b'),
                        fontSize: (el.style?.fontSize || '13px') as any,
                        fontWeight: (el.style?.fontWeight || '400') as any,
                        lineHeight: (el.style?.lineHeight || '1.5') as any,
                        textTransform: el.style?.textTransform as any,
                        letterSpacing: el.style?.letterSpacing as any,
                        whiteSpace: (el.style?.whiteSpace as any) || 'pre-wrap',
                        WebkitFontSmoothing: 'antialiased',
                        MozOsxFontSmoothing: 'grayscale',
                        textRendering: 'optimizeLegibility',
                      }}>{String(el.content?.text || '')}</div>
                    )}
                    {el.type === 'image' && typeof el.content?.src === 'string' && (
                      <img src={el.content.src} alt="" className="w-full h-full object-cover" draggable={false} />
                    )}
                    {el.type === 'shape' && (
                      <div className="w-full h-full" style={{
                        backgroundColor: String(el.content?.fillColor || designState?.colors?.primary || '#ccc'),
                        borderRadius: `${el.content?.borderRadius || 0}px`,
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.1), 0 4px 12px ${String(el.content?.fillColor || designState?.colors?.primary || '#ccc')}40`,
                      }} />
                    )}
                    {isSel && !el.locked && (
                      <>
                        <div className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-primary-500 rounded-full border-2 border-white shadow-md cursor-nw-resize" />
                        <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-primary-500 rounded-full border-2 border-white shadow-md cursor-ne-resize" />
                        <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-primary-500 rounded-full border-2 border-white shadow-md cursor-sw-resize" />
                        <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-primary-500 rounded-full border-2 border-white shadow-md cursor-se-resize" />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!showCanvas && (
          <div className="flex-1 flex items-center justify-center text-surface-400">
            <p className="text-sm">Canvas hidden. Click <Eye size={14} className="inline" /> to show.</p>
          </div>
        )}
      </div>

      <div className={`${showCanvas ? 'w-96' : 'w-full max-w-lg'} bg-white dark:bg-surface-800 border-l border-surface-200 dark:border-surface-700 flex flex-col shrink-0`}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200 dark:border-surface-700 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={15} className="text-amber-500 shrink-0" />
            <span className="text-sm font-semibold truncate">AI Assistant</span>
            <span className="text-[10px] text-surface-400">{generator.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setShowPrefs(!showPrefs)} className={`btn-ghost btn-sm p-1 ${showPrefs ? 'text-primary-500' : ''}`}><Settings size={13} /></button>
          </div>
        </div>

        {showPrefs && (
          <div className="px-4 py-3 border-b border-surface-200 dark:border-surface-700 space-y-3 bg-surface-50 dark:bg-surface-900/50">
            {designState && (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  {(generator.config?.themes || []).slice(0, 5).map((t: any) => (
                    <button key={t.id} onClick={() => {
                      if (!designState) return;
                      setDesignState({ ...designState, themeId: t.id, colors: { primary: t.primaryColor, secondary: t.secondaryColor, accent: t.accentColor, background: t.backgroundColor, text: t.textColor }, fonts: { ...designState.fonts, heading: t.fontFamily } });
                      setDirty(true);
                    }} className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] border transition-all ${designState.themeId === t.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-surface-200 dark:border-surface-700'}`}>
                      <div className="flex gap-px">{[t.primaryColor, t.accentColor].map((c: string, i: number) => <div key={i} className="w-2 h-2 rounded-full" style={{ background: c }} />)}</div>
                      {t.name}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {Object.entries(designState.colors).map(([k, v]) => (
                    <label key={k} className="flex items-center gap-1 text-[10px]">
                      <input type="color" value={v} onChange={e => {
                        const updated = { ...designState, colors: { ...designState.colors, [k]: e.target.value } };
                        setDesignState(updated);
                        setDirty(true);
                      }} className="w-5 h-5 rounded cursor-pointer border border-surface-200" />
                      <span className="text-surface-500 hidden sm:inline">{k.slice(0, 3)}</span>
                    </label>
                  ))}
                  {(['heading', 'body'] as const).map(t => (
                    <select key={t} value={designState.fonts[t]} onChange={e => {
                      setDesignState({ ...designState, fonts: { ...designState.fonts, [t]: e.target.value } });
                      setDirty(true);
                    }} className="text-[10px] py-0.5 px-1 rounded border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800">
                      <option value="Inter">Inter</option><option value="Poppins">Poppins</option>
                      <option value="Playfair Display">Playfair Display</option>
                      <option value="Montserrat">Montserrat</option><option value="Space Grotesk">Space Grotesk</option>
                      <option value="DM Serif Display">DM Serif Display</option><option value="Lora">Lora</option>
                      <option value="Lato">Lato</option><option value="Roboto">Roboto</option>
                    </select>
                  ))}
                  <div className="flex items-center gap-1">
                    <button onClick={() => setZoom(Math.max(25, zoom - 10))} className="btn-ghost p-0.5"><ZoomOut size={12} /></button>
                    <span className="text-[10px] w-6 text-center">{zoom}%</span>
                    <button onClick={() => setZoom(Math.min(150, zoom + 10))} className="btn-ghost p-0.5"><ZoomIn size={12} /></button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-8 text-surface-400">
              <Sparkles size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">Your professional template is ready</p>
              <p className="text-xs mt-1 text-surface-400">Edit text directly on the canvas or tell me your details and I'll update it.</p>
              <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                {["I want to customize it", "Use my details", "Change the style"].map(s => (
                  <button key={s} onClick={() => sendMessage(s)} className="px-2.5 py-1 text-xs bg-surface-100 dark:bg-surface-700 rounded-full hover:bg-primary-50 hover:text-primary-600 transition-colors">{s}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-primary-500 text-white rounded-br-md'
                  : 'bg-surface-100 dark:bg-surface-700 text-surface-800 dark:text-surface-200 rounded-bl-md'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="px-3 py-2 rounded-2xl bg-surface-100 dark:bg-surface-700 rounded-bl-md">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-surface-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 bg-surface-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 bg-surface-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="p-3 border-t border-surface-200 dark:border-surface-700 shrink-0">
          {selectedElData && !selectedElData.locked && (
            <div className="mb-2 p-2 bg-surface-50 dark:bg-surface-900 rounded-lg border border-surface-200 dark:border-surface-700 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[10px] uppercase text-surface-400">Element: {selectedElData.type}</span>
                <div className="flex gap-1">
                  <button onClick={() => removeEl(selectedElData.id)} className="p-0.5 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 rounded"><Trash2 size={11} /></button>
                  <button onClick={duplicateEl} className="p-0.5 hover:bg-surface-200 dark:hover:bg-surface-700 rounded"><Copy size={11} /></button>
                  <button onClick={() => updateEl(selectedElData.id, { visible: !selectedElData.visible })} className="p-0.5 hover:bg-surface-200 dark:hover:bg-surface-700 rounded">{selectedElData.visible ? <Eye size={11} /> : <EyeOff size={11} />}</button>
                </div>
              </div>
              {selectedElData.type === 'text' && (
                <textarea className="input text-[11px] py-1 h-12 resize-none" value={String(selectedElData.content?.text || '')} onChange={e => updateEl(selectedElData.id, { content: { ...selectedElData.content, text: e.target.value } })} />
              )}
              <div className="grid grid-cols-4 gap-1">
                <div><label className="text-[9px] text-surface-400">X</label><input type="number" className="input text-[11px] py-0.5" value={selectedElData.x} onChange={e => updateEl(selectedElData.id, { x: Number(e.target.value) })} /></div>
                <div><label className="text-[9px] text-surface-400">Y</label><input type="number" className="input text-[11px] py-0.5" value={selectedElData.y} onChange={e => updateEl(selectedElData.id, { y: Number(e.target.value) })} /></div>
                <div><label className="text-[9px] text-surface-400">W</label><input type="number" className="input text-[11px] py-0.5" value={selectedElData.width} onChange={e => updateEl(selectedElData.id, { width: Number(e.target.value) })} /></div>
                <div><label className="text-[9px] text-surface-400">H</label><input type="number" className="input text-[11px] py-0.5" value={selectedElData.height} onChange={e => updateEl(selectedElData.id, { height: Number(e.target.value) })} /></div>
              </div>
            </div>
          )}

          <form onSubmit={e => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
            <input
              className="input text-sm py-2 flex-1"
              placeholder={chatLoading ? 'Thinking...' : `Tell me your details to customize the ${generator.name}...`}
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={chatLoading}
              autoFocus
            />
            <button type="submit" disabled={chatLoading || !input.trim()} className="btn-primary p-2.5 rounded-xl">
              {chatLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </form>
          {elCount > 0 && (
            <p className="text-[10px] text-surface-400 text-center mt-1.5">{elCount} elements · Drag to reposition · Click to edit</p>
          )}
        </div>
      </div>
    </div>

    {showTemplates && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowTemplates(false)}>
        <div className="bg-white dark:bg-surface-800 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-700 w-full max-w-6xl max-h-[90vh] flex flex-col m-4" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200 dark:border-surface-700 shrink-0">
            <div>
              <h2 className="text-xl font-bold font-display">Template Gallery</h2>
              <p className="text-xs text-surface-500 mt-1">Choose a professionally designed template or create a custom one with AI</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setShowTemplates(false); setShowSavedTemplates(true); loadSavedTemplates(); }} className="btn-ghost btn-sm text-xs py-1.5 px-3 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"><FileText size={13} className="mr-1" /> My Templates</button>
              <button onClick={() => setShowTemplates(false)} className="btn-ghost btn-sm p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"><X size={18} /></button>
            </div>
          </div>
          <div className="flex border-b border-surface-200 dark:border-surface-700 px-6 shrink-0">
            <button onClick={() => setShowAIGenerate(false)} className={`relative py-3 px-5 text-sm font-medium border-b-2 transition-colors ${!showAIGenerate ? 'border-primary-500 text-primary-600' : 'border-transparent text-surface-500 hover:text-surface-700'}`}>
              Pre-made Templates
              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-surface-100 dark:bg-surface-700 text-surface-500">{templates.length}</span>
            </button>
            <button onClick={() => setShowAIGenerate(true)} className={`relative py-3 px-5 text-sm font-medium border-b-2 transition-colors flex items-center gap-1.5 ${showAIGenerate ? 'border-primary-500 text-primary-600' : 'border-transparent text-surface-500 hover:text-surface-700'}`}>
              <Sparkles size={14} /> AI Generate
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {!showAIGenerate ? (
              <>
                {/* Style filter bar */}
                <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
                  <button onClick={() => setSelectedStyle('all')} className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${selectedStyle === 'all' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'border-surface-200 dark:border-surface-700 text-surface-600 hover:border-surface-300 dark:hover:border-surface-600'}`}>All Styles</button>
                  {availableStyles.map(s => (
                    <button key={s.id} onClick={() => setSelectedStyle(s.id)} className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium rounded-lg border transition-all capitalize ${selectedStyle === s.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'border-surface-200 dark:border-surface-700 text-surface-600 hover:border-surface-300 dark:hover:border-surface-600'}`}>{s.name}</button>
                  ))}
                </div>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs text-surface-500">{templatesLoading ? 'Loading...' : `${premiumTemplates.length > 0 ? premiumTemplates.length : templates.length} professionally designed templates · fully editable`}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {(premiumTemplates.length > 0 ? premiumTemplates : templates).map((entry: any, i: number) => {
                    const isPremium = premiumTemplates.length > 0;
                    const colors = isPremium ? entry.designState?.colors || {} : {};
                    const styleTag = isPremium ? entry.style : '';
                    const dims = isPremium ? entry.dimensions : (generator?.config ? `${generator.config.canvasWidth || 1050}×${generator.config.canvasHeight || 600}` : '—');
                    const isDefault = !isPremium && i === 0;
                    return (
                      <div key={`${isPremium ? 'prem' : 'local'}-${i}`} className="group relative bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 cursor-pointer" onClick={() => {
                        if (isPremium) {
                          setDesignState(entry.designState);
                          setSessionData(entry.designState?.sections || {});
                          setDirty(true);
                          setShowTemplates(false);
                          setMessages(prev => [...prev, { role: 'assistant', content: `Loaded **${entry.name}**. Edit directly on the canvas or tell me what to customize.` }]);
                        } else {
                          applyTemplate(entry);
                        }
                      }}>
                        <div className="relative h-28 flex items-end p-4 overflow-hidden" style={{ background: isPremium ? `linear-gradient(135deg, ${colors.primary || '#3b82f6'} 0%, ${colors.accent || colors.primary || '#1d4ed8'} 100%)` : `linear-gradient(135deg, ${((generator?.config?.themes || [])[0] || {}).primaryColor || '#3b82f6'} 0%, ${((generator?.config?.themes || [])[0] || {}).accentColor || '#10b981'} 100%)` }}>
                          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 50%), radial-gradient(circle at 40% 80%, white 0%, transparent 50%)' }} />
                          <div className="relative flex items-center gap-2">
                            <div className="flex -space-x-1.5">
                              <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: isPremium ? colors.primary : '#3b82f6' }} />
                              <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: isPremium ? (colors.secondary || colors.accent) : '#64748b' }} />
                              <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: isPremium ? (colors.accent || colors.primary) : '#10b981' }} />
                            </div>
                            <span className="text-[10px] font-medium text-white/80 bg-white/15 backdrop-blur-sm px-2 py-0.5 rounded-full capitalize">{isPremium ? entry.styleName || styleTag : 'standard'}</span>
                          </div>
                          {isDefault && <span className="absolute top-3 right-3 text-[10px] font-bold text-white bg-primary-500 shadow-sm px-2 py-0.5 rounded-full">DEFAULT</span>}
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-surface-900 dark:text-white leading-snug">{isPremium ? entry.name : 'Standard Template'}</h3>
                          </div>
                          <p className="text-[11px] text-surface-500 mt-1.5 leading-relaxed line-clamp-2">{isPremium ? entry.description : 'Professional template'}</p>
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100 dark:border-surface-800">
                            <span className="text-[10px] text-surface-400 font-mono">{dims}</span>
                            <button className="text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 px-3 py-1.5 rounded-lg transition-colors shadow-sm">Use Template</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="max-w-2xl mx-auto">
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-surface-900 dark:text-white mb-2">Describe your ideal template</label>
                  <p className="text-xs text-surface-500 mb-3">Tell the AI what you need — style, colors, layout, or content. The more detail, the better the result.</p>
                  <textarea
                    className="input w-full h-32 resize-none text-sm py-3 px-4 rounded-xl border-surface-200 dark:border-surface-700 focus:border-primary-400 focus:ring-2 focus:ring-primary-100 dark:focus:ring-primary-900/30 transition-all"
                    placeholder={`Describe the ${generator?.name || 'template'} you want...`}
                    value={aiPrompt}
                    onChange={e => setAiPrompt(e.target.value)}
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      'A modern corporate design with dark teal accents',
                      'Minimalist with lots of whitespace and clean lines',
                      'Bold and creative with vibrant colors',
                      'Elegant with warm earth tones and serif fonts',
                      'Premium luxury style with gold accents',
                    ].map(s => (
                      <button key={s} onClick={() => setAiPrompt(s)} className="text-[11px] text-surface-400 hover:text-primary-500 hover:border-primary-200 px-2.5 py-1 rounded-full border border-surface-200 dark:border-surface-700 transition-colors">{s}</button>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-surface-900 dark:text-white mb-2">Style</label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {[
                      { id: 'modern', label: 'Modern', color: '#2563eb' },
                      { id: 'corporate', label: 'Corporate', color: '#1e3a5f' },
                      { id: 'minimalist', label: 'Minimalist', color: '#18181b' },
                      { id: 'elegant', label: 'Elegant', color: '#7c2d12' },
                      { id: 'creative', label: 'Creative', color: '#7c3aed' },
                      { id: 'luxury', label: 'Luxury', color: '#d4a574' },
                    ].map(s => (
                      <button key={s.id} onClick={() => setAiSelectedStyle(s.id)} className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${aiSelectedStyle === s.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600'}`}>
                        <span className="w-6 h-6 rounded-full shadow-sm" style={{ background: s.color }} />
                        <span className="text-[11px] font-medium capitalize">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <p className="text-sm font-semibold text-surface-900 dark:text-white mb-3">Quick start</p>
                  <div className="grid grid-cols-2 gap-2">
                    {quickPrompts.map(qp => (
                      <button key={qp.label} onClick={() => handleQuickPrompt(qp.label)} className="group px-4 py-3 text-left rounded-xl border border-surface-200 dark:border-surface-700 hover:border-primary-300 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-all">
                        <span className="text-sm font-medium text-surface-900 dark:text-white group-hover:text-primary-600 transition-colors">{qp.label}</span>
                        <span className="block text-[11px] text-surface-400 mt-0.5">{qp.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleAIGenerate}
                  disabled={!aiPrompt.trim() || aiGenerating}
                  className="w-full py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary-500/25 flex items-center justify-center gap-2"
                >
                  {aiGenerating ? (
                    <><Loader2 size={18} className="animate-spin" /> Generating your template...</>
                  ) : (
                    <><Sparkles size={18} /> Generate Template</>
                  )}
                </button>
                <p className="text-[11px] text-surface-400 text-center mt-3">Powered by GPT-4o · Claude 3.5 · Gemini 1.5 Pro — auto-fallback ensures you always get a result</p>
              </div>
            )}
          </div>
        </div>
      </div>
    )}

    {showSavedTemplates && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowSavedTemplates(false)}>
        <div className="bg-white dark:bg-surface-800 rounded-2xl shadow-2xl border border-surface-200 dark:border-surface-700 w-full max-w-5xl max-h-[90vh] flex flex-col m-4" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200 dark:border-surface-700 shrink-0">
            <div>
              <h2 className="text-xl font-bold font-display">My Saved Templates</h2>
              <p className="text-xs text-surface-500 mt-1">Previously generated and saved templates for {generator?.name || 'this generator'}</p>
            </div>
            <button onClick={() => setShowSavedTemplates(false)} className="btn-ghost btn-sm p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors"><X size={18} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {savedTemplates.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-surface-400">
                <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
                  <FileText size={28} className="opacity-50" />
                </div>
                <p className="text-sm font-medium text-surface-500">No saved templates</p>
                <p className="text-xs mt-1 text-surface-400">Use the <span className="text-primary-500">AI Generate</span> feature to create and save custom templates</p>
                <button onClick={() => { setShowSavedTemplates(false); setShowTemplates(true); setShowAIGenerate(true); }} className="mt-4 text-xs font-medium text-white bg-primary-500 hover:bg-primary-600 px-4 py-2 rounded-lg transition-colors">Create a Template</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {savedTemplates.map((tpl: any) => (
                  <div key={tpl.id} className="group relative bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden hover:shadow-xl hover:-translate-y-0.5 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 cursor-pointer" onClick={() => {
                    setDesignState(tpl.designState);
                    setDirty(true);
                    setShowSavedTemplates(false);
                    setMessages(prev => [...prev, { role: 'assistant', content: `Loaded your saved template: **${tpl.name}**. Edit directly on the canvas or tell me what to customize.` }]);
                  }}>
                    <div className="relative h-24 flex items-end p-4 overflow-hidden" style={{ background: `linear-gradient(135deg, ${tpl.designState?.colors?.primary || '#3b82f6'} 0%, ${tpl.designState?.colors?.accent || tpl.designState?.colors?.primary || '#1d4ed8'} 100%)` }}>
                      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 80% 30%, white 0%, transparent 50%), radial-gradient(circle at 20% 70%, white 0%, transparent 50%)' }} />
                      <div className="relative flex items-center gap-2">
                        <span className="text-[10px] font-semibold text-white bg-white/15 backdrop-blur-sm px-2 py-0.5 rounded-full capitalize">{tpl.style || 'modern'}</span>
                        <span className="text-[10px] text-white/60">AI · {tpl.isAiGenerated ? 'Generated' : 'Saved'}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-surface-900 dark:text-white truncate">{tpl.name}</h3>
                      <p className="text-[11px] text-surface-500 mt-1.5 leading-relaxed line-clamp-2">{tpl.description || 'Professional template created with AI'}</p>
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100 dark:border-surface-800">
                        <span className="text-[10px] text-surface-400">{new Date(tpl.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        <div className="flex gap-1.5">
                          <button className="text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 px-3 py-1.5 rounded-lg transition-colors shadow-sm">Load</button>
                          <button onClick={e => { e.stopPropagation(); userApi.deleteTemplate(tpl.id).then(() => loadSavedTemplates()); }} className="text-xs font-medium text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-2.5 py-1.5 rounded-lg transition-colors">Delete</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )}
  </>);
}
