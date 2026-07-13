import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useGeneratorStore } from '../../store/generator-store';
import { productApi, generatorApi, userApi, templateLibraryApi } from '../../api/client';
import { buildTemplateDesign, getSampleData, getTemplates } from '../../lib/template';
import type { TemplateEntry, DesignState } from '../../lib/template';
import { getStepsForGenerator } from '../../lib/steps';
import StepWizard from '../../components/generator/StepWizard';
import LivePreview from '../../components/generator/LivePreview';
import TemplateMarketplace from '../../components/generator/TemplateMarketplace';
import { DesignControls } from '../../components/generator/DesignControls';
import { saveDraft, loadDraft, clearDraft } from '../../lib/autosave';
import { recommendTemplate } from '../../lib/design-intelligence';
import {
  Save, Download, ZoomIn, ZoomOut, FileText, Loader2, Square,
  Sparkles, Send, Image as ImageIcon, Type, Palette, Settings,
  Eye, EyeOff, Trash2, Copy, MessageSquare, Maximize2, Minimize2,
  LayoutGrid, X, PenSquare, RefreshCw, Star, PanelLeft, PanelRight,
  Monitor, Tablet, Smartphone, Undo2, Redo2, ChevronDown, ChevronLeft,
  ChevronRight, History, Bookmark,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ChatMsg { role: 'user' | 'assistant'; content: string }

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
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState<TemplateEntry[]>([]);
  const [premiumTemplates, setPremiumTemplates] = useState<any[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string>('all');
  const [availableStyles, setAvailableStyles] = useState<{ id: string; name: string; description: string }[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);

  const [editInput, setEditInput] = useState('');
  const [editingElId, setEditingElId] = useState<string | null>(null);

  const [showMarketplace, setShowMarketplace] = useState(false);
  const [recommendedStyle, setRecommendedStyle] = useState<string | undefined>(undefined);

  const [showAIGenerate, setShowAIGenerate] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSelectedStyle, setAiSelectedStyle] = useState<string>('modern');
  const [savedTemplates, setSavedTemplates] = useState<any[]>([]);
  const [showSavedTemplates, setShowSavedTemplates] = useState(false);

  const [activeTab, setActiveTab] = useState<'questionnaire' | 'canvas'>('canvas');
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);

  const steps = useMemo(() => (key ? getStepsForGenerator(key) : []), [key]);

  const handleWizardChange = useCallback((formData: Record<string, any>) => {
    setSessionData(prev => ({ ...prev, ...formData }));
    if (generator && designState) {
      const merged = { ...getSampleData(key!), ...sessionData, ...formData };
      const ds = buildTemplateDesign(generator, merged);
      setDesignState(ds);
      setDirty(true);
    }
    if (key) saveDraft(key, { ...sessionData, ...formData }, designState);
  }, [generator, designState, sessionData, key, setDesignState, setDirty]);

  useEffect(() => { if (key) document.title = `${productName} - Generator`; }, [productName, key]);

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
          const draft = loadDraft(key!);
          let ds: DesignState | null = draft?.designState || null;
          let sessionFields: Record<string, any> = draft?.data || {};
          let tplName = '';

          if (!ds) {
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
          }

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
          if (draft) {
            setMessages([{ role: 'assistant', content: `Welcome back! I've restored your draft from ${new Date(draft.savedAt).toLocaleString()}. Continue editing or tell me what to change.` }]);
            toast.success('Draft restored');
          } else {
            const welcomeMsg = `I've prepared a professionally designed **${tplName || gen.data.data.name}** template for you. Edit any text directly on the canvas, tell me your details to customize, or click **Templates** to browse all styles.`;
            setMessages([{ role: 'assistant', content: welcomeMsg }]);
          }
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
    if (generator && sessionData && Object.keys(sessionData).length > 0) {
      const recommendations = recommendTemplate(key!, sessionData, getTemplates(key!).map(t => ({ id: t.themeIndex.toString(), name: t.name, style: t.data?.style || 'modern', description: t.description })));
      if (recommendations.length > 0) {
        setRecommendedStyle(recommendations[0].style);
      }
    }
  }, [generator, sessionData]);

  useEffect(() => {
    if (showSavedTemplates) loadSavedTemplates();
  }, [showSavedTemplates]);

  useEffect(() => {
    if (showTemplates) loadPremiumTemplates();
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
        if (key) saveDraft(key, merged, ds);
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
      if (key) clearDraft(key);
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
    } catch {}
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
      } catch {}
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

  const getCanvasDimensions = () => {
    if (!designState) return { width: 1050, height: 600 };
    if (deviceMode === 'tablet') return { width: 768, height: 1024 };
    if (deviceMode === 'mobile') return { width: 375, height: 812 };
    return { width: designState.metadata.width, height: designState.metadata.height };
  };

  const canvasDims = getCanvasDimensions();

  if (!generator) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] gap-4 animate-fade-in">
        <div className="relative">
          <div className="w-14 h-14 border-[3px] border-primary-200 dark:border-primary-800 border-t-primary-500 rounded-full animate-spin" />
          <Sparkles size={18} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary-500" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-surface-600 dark:text-surface-400">Loading generator workspace...</p>
          <p className="text-xs text-surface-400 mt-1">Preparing your design canvas</p>
        </div>
      </div>
    );
  }

  const selectedElData = designState?.elements.find(e => e.id === selectedEl);
  const elCount = designState?.elements?.filter(e => !e.locked).length || 0;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] -m-6 lg:-m-8">
      {/* ─── Top Toolbar ─── */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white dark:bg-surface-900 border-b border-surface-200 dark:border-surface-700 shrink-0">
        <div className="flex items-center gap-3">
          {/* Tab switcher */}
          <div className="flex items-center gap-1 bg-surface-100 dark:bg-surface-800 rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('questionnaire')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                activeTab === 'questionnaire' ? 'bg-white dark:bg-surface-700 text-primary-600 shadow-sm' : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              <PenSquare size={13} />
              Questionnaire
            </button>
            <button
              onClick={() => setActiveTab('canvas')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                activeTab === 'canvas' ? 'bg-white dark:bg-surface-700 text-primary-600 shadow-sm' : 'text-surface-500 hover:text-surface-700'
              }`}
            >
              <Square size={13} />
              Canvas Editor
            </button>
          </div>

          {/* Product name */}
          <div className="flex items-center gap-2">
            <input
              className="text-sm font-semibold font-display bg-transparent border-none focus:outline-none focus:bg-surface-100 dark:focus:bg-surface-800 rounded-lg px-2 py-1 transition-colors max-w-[200px]"
              value={productName}
              onChange={e => { setProductName(e.target.value); setDirty(true); }}
            />
            {isDirty && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[9px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Unsaved
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Panel toggles */}
          <button
            onClick={() => setShowLeftPanel(!showLeftPanel)}
            className={`p-1.5 rounded-lg transition-colors hidden lg:flex ${showLeftPanel ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`}
            title="Toggle left panel"
          >
            <PanelLeft size={15} />
          </button>
          <button
            onClick={() => setShowRightPanel(!showRightPanel)}
            className={`p-1.5 rounded-lg transition-colors hidden lg:flex ${showRightPanel ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`}
            title="Toggle right panel"
          >
            <PanelRight size={15} />
          </button>

          <div className="w-px h-5 bg-surface-200 dark:bg-surface-700 mx-1" />

          {/* Device mode */}
          {activeTab === 'canvas' && (
            <div className="flex items-center gap-0.5 bg-surface-100 dark:bg-surface-800 rounded-lg p-0.5 mr-1">
              <button onClick={() => setDeviceMode('desktop')} className={`p-1.5 rounded-md transition-all ${deviceMode === 'desktop' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`} title="Desktop">
                <Monitor size={13} />
              </button>
              <button onClick={() => setDeviceMode('tablet')} className={`p-1.5 rounded-md transition-all ${deviceMode === 'tablet' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`} title="Tablet">
                <Tablet size={13} />
              </button>
              <button onClick={() => setDeviceMode('mobile')} className={`p-1.5 rounded-md transition-all ${deviceMode === 'mobile' ? 'bg-white dark:bg-surface-700 shadow-sm text-primary-600' : 'text-surface-400 hover:text-surface-600'}`} title="Mobile">
                <Smartphone size={13} />
              </button>
            </div>
          )}

          {/* Zoom controls */}
          {activeTab === 'canvas' && (
            <div className="flex items-center gap-0.5 bg-surface-100 dark:bg-surface-800 rounded-lg px-1.5 py-0.5">
              <button onClick={() => setZoom(Math.max(25, zoom - 10))} className="p-1 rounded hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors">
                <ZoomOut size={12} className="text-surface-500" />
              </button>
              <span className="text-[11px] font-medium w-9 text-center text-surface-600 dark:text-surface-400">{zoom}%</span>
              <button onClick={() => setZoom(Math.min(200, zoom + 10))} className="p-1 rounded hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors">
                <ZoomIn size={12} className="text-surface-500" />
              </button>
            </div>
          )}

          <div className="w-px h-5 bg-surface-200 dark:bg-surface-700 mx-1" />

          {/* Templates */}
          <button onClick={() => setShowMarketplace(true)} className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors">
            <LayoutGrid size={13} className="text-surface-500" /> Templates
          </button>

          {/* Save */}
          <button
            onClick={handleSave}
            disabled={!isDirty || saving}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
          >
            {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />} Save
          </button>

          {/* Export dropdown */}
          <div className="relative group">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors">
              <Download size={12} /> Export
            </button>
            <div className="absolute right-0 top-full mt-1 w-36 bg-white dark:bg-surface-800 rounded-xl shadow-strong border border-surface-200 dark:border-surface-700 py-1 hidden group-hover:block z-50 animate-fade-down origin-top-right">
              {['pdf', 'png', 'jpg', 'svg', 'docx'].map(fmt => (
                <button
                  key={fmt}
                  onClick={() => handleExport(fmt)}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs text-surface-700 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors"
                >
                  {exporting === fmt ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
                  {fmt.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Main Content ─── */}
      {activeTab === 'questionnaire' ? (
        <div className="flex flex-1 min-h-0">
          <div className={`${showLeftPanel ? 'w-[480px]' : 'w-0'} bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700 overflow-hidden transition-all duration-300 flex-shrink-0`}>
            <div className="h-full overflow-y-auto scrollbar-thin p-6">
              <StepWizard steps={steps} data={sessionData} onChange={handleWizardChange} generatorKey={key!} />
            </div>
          </div>
          <div className="flex-1 bg-surface-50 dark:bg-surface-950 flex items-center justify-center p-6 min-w-0">
            <LivePreview designState={designState} />
          </div>
        </div>
      ) : (
        /* ─── 3-Panel Canvas Workspace ─── */
        <div className="flex flex-1 min-h-0">
          {/* Left Panel — AI Chat / Questionnaire */}
          {showLeftPanel && (
            <div className="w-80 xl:w-96 bg-white dark:bg-surface-900 border-r border-surface-200 dark:border-surface-700 flex flex-col shrink-0 overflow-hidden">
              {/* Chat Header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-surface-200 dark:border-surface-700 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                    <Sparkles size={13} className="text-white" />
                  </div>
                  <span className="text-sm font-semibold">AI Assistant</span>
                  <span className="text-[10px] text-surface-400 font-medium">{generator?.name}</span>
                </div>
                <button onClick={() => setShowPrefs(!showPrefs)} className={`p-1 rounded-lg transition-colors ${showPrefs ? 'text-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`}>
                  <Settings size={13} />
                </button>
              </div>

              {/* Theme preferences panel */}
              {showPrefs && (
                <div className="px-4 py-3 border-b border-surface-200 dark:border-surface-700 space-y-3 bg-surface-50 dark:bg-surface-900/50">
                  {designState && (
                    <>
                      <div>
                        <label className="text-[10px] font-semibold uppercase tracking-wider text-surface-400 block mb-1.5">Theme</label>
                        <div className="flex flex-wrap gap-1.5">
                          {(generator.config?.themes || []).slice(0, 6).map((t: any) => (
                            <button
                              key={t.id}
                              onClick={() => {
                                if (!designState) return;
                                setDesignState({ ...designState, themeId: t.id, colors: { primary: t.primaryColor, secondary: t.secondaryColor, accent: t.accentColor, background: t.backgroundColor, text: t.textColor }, fonts: { ...designState.fonts, heading: t.fontFamily } });
                                setDirty(true);
                              }}
                              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border transition-all ${
                                designState.themeId === t.id
                                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600'
                                  : 'border-surface-200 dark:border-surface-700 text-surface-500 hover:border-surface-300 dark:hover:border-surface-600'
                              }`}
                            >
                              <div className="flex gap-px">
                                {[t.primaryColor, t.accentColor].map((c: string, i: number) => (
                                  <div key={i} className="w-2.5 h-2.5 rounded-full ring-1 ring-inset ring-black/5" style={{ background: c }} />
                                ))}
                              </div>
                              {t.name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {(['heading', 'body'] as const).map(t => (
                          <select
                            key={t}
                            value={designState.fonts[t]}
                            onChange={e => {
                              setDesignState({ ...designState, fonts: { ...designState.fonts, [t]: e.target.value } });
                              setDirty(true);
                            }}
                            className="flex-1 text-[10px] py-1 px-1.5 rounded-lg border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 outline-none focus:border-primary-500"
                          >
                            <option value="Inter">Inter</option>
                            <option value="Poppins">Poppins</option>
                            <option value="Playfair Display">Playfair Display</option>
                            <option value="Montserrat">Montserrat</option>
                            <option value="Space Grotesk">Space Grotesk</option>
                            <option value="DM Serif Display">DM Serif Display</option>
                            <option value="Lora">Lora</option>
                            <option value="Lato">Lato</option>
                            <option value="Roboto">Roboto</option>
                          </select>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin">
                {messages.length === 0 && (
                  <div className="text-center py-10 text-surface-400">
                    <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30 flex items-center justify-center">
                      <Sparkles size={22} className="text-primary-500" />
                    </div>
                    <p className="text-sm font-medium text-surface-600 dark:text-surface-400">Your professional template is ready</p>
                    <p className="text-xs mt-1 text-surface-400">Edit text directly on the canvas or tell me your details.</p>
                    <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
                      {["I want to customize it", "Use my details", "Change the style"].map(s => (
                        <button
                          key={s}
                          onClick={() => sendMessage(s)}
                          className="px-3 py-1.5 text-xs bg-surface-100 dark:bg-surface-800 rounded-full text-surface-600 dark:text-surface-400 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 dark:hover:text-primary-400 transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-up`} style={{ animationDelay: `${i * 50}ms` }}>
                    <div className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary-500 text-white rounded-2xl rounded-br-md'
                        : 'bg-surface-100 dark:bg-surface-800 text-surface-800 dark:text-surface-200 rounded-2xl rounded-bl-md'
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="px-4 py-3 rounded-2xl bg-surface-100 dark:bg-surface-800 rounded-bl-md">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t border-surface-200 dark:border-surface-700 shrink-0">
                <form onSubmit={e => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
                  <input
                    className="flex-1 text-sm bg-surface-100 dark:bg-surface-800 border-0 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-primary-500/30 placeholder:text-surface-400"
                    placeholder={chatLoading ? 'Thinking...' : `Tell me your details...`}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    disabled={chatLoading}
                  />
                  <button type="submit" disabled={chatLoading || !input.trim()} className="w-9 h-9 flex items-center justify-center rounded-xl bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all">
                    {chatLoading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* Center — Canvas */}
          <div className="flex-1 flex flex-col bg-surface-100 dark:bg-surface-950 min-w-0">
            {/* Canvas toolbar */}
            <div className="flex items-center justify-between px-4 py-2 bg-white dark:bg-surface-900 border-b border-surface-200 dark:border-surface-700">
              <div className="flex items-center gap-2">
                <span className="text-xs text-surface-400 font-mono">{canvasDims.width}x{canvasDims.height}</span>
                <span className="text-[10px] text-surface-300">•</span>
                <span className="text-xs text-surface-400">{elCount} elements</span>
              </div>
              <div className="flex items-center gap-1">
                {selectedElData && (
                  <div className="flex items-center gap-1 mr-2 text-[10px] text-surface-500 bg-surface-100 dark:bg-surface-800 rounded-lg px-2 py-1">
                    <span className="font-medium capitalize">{selectedElData.type}</span>
                    <span className="text-surface-300">selected</span>
                  </div>
                )}
              </div>
            </div>

            {/* Canvas area */}
            <div
              className="flex-1 flex items-center justify-center p-4 overflow-auto scrollbar-thin bg-surface-50 dark:bg-surface-950"
              onClick={() => setSelectedEl(null)}
              style={{
                backgroundImage: 'radial-gradient(circle, var(--surface-300) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              <div
                ref={canvasRef}
                className="relative shadow-strong rounded-lg overflow-hidden cursor-crosshair transition-shadow duration-200"
                style={{
                  width: canvasDims.width * (zoom / 100),
                  height: canvasDims.height * (zoom / 100),
                  backgroundColor: designState?.colors?.background || '#fff',
                  transition: dragging ? 'none' : 'width 0.2s, height 0.2s',
                  maxWidth: '100%',
                  maxHeight: '100%',
                }}
              >
                {(!designState?.elements || designState.elements.length === 0) && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center animate-pulse-soft">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
                        <Sparkles size={28} className="text-white" />
                      </div>
                      <p className="text-sm font-medium text-surface-400">Generating your template...</p>
                      <p className="text-xs text-surface-300 mt-1">Loading premium design</p>
                    </div>
                  </div>
                )}
                {designState?.elements?.map(el => {
                  if (!el.visible) return null;
                  const isSel = isElSelected(el.id);
                  const scale = zoom / 100;
                  // Adjust for device mode
                  const xOffset = el.x * scale;
                  const yOffset = el.y * scale;

                  return (
                    <div
                      key={el.id}
                      onMouseDown={e => handleCanvasMouseDown(e, el.id)}
                      className={`absolute ${el.locked ? 'cursor-default' : 'cursor-move'} ${isSel ? 'z-40 ring-2 ring-primary-500 ring-offset-2 ring-offset-white rounded-sm' : 'z-10 hover:ring-1 hover:ring-primary-300 hover:ring-offset-1 hover:ring-offset-white/80'}`}
                      style={{
                        left: xOffset,
                        top: yOffset,
                        width: el.width * scale,
                        height: el.height * scale,
                        transform: `rotate(${el.rotation}deg)`,
                        opacity: el.opacity,
                        zIndex: el.zIndex,
                        transition: dragging?.id === el.id ? 'none' : 'box-shadow 0.15s',
                      }}
                    >
                      {el.type === 'text' && (
                        <div
                          className="w-full h-full overflow-hidden px-1"
                          style={{
                            fontFamily: String(el.style?.fontFamily || designState?.fonts?.body || 'Inter'),
                            color: String(el.content?.color || designState?.colors?.text || '#1e293b'),
                            fontSize: typeof el.style?.fontSize === 'number' ? `${el.style.fontSize * scale}px` : (el.style?.fontSize as string || '13px'),
                            fontWeight: (el.style?.fontWeight as string) || '400',
                            lineHeight: (el.style?.lineHeight as string) || '1.5',
                            textTransform: el.style?.textTransform as any,
                            letterSpacing: el.style?.letterSpacing as any,
                            whiteSpace: (el.style?.whiteSpace as any) || 'pre-wrap',
                            WebkitFontSmoothing: 'antialiased',
                            MozOsxFontSmoothing: 'grayscale',
                          }}
                        >
                          {String(el.content?.text || '')}
                        </div>
                      )}
                      {el.type === 'image' && typeof el.content?.src === 'string' && (
                        <img src={el.content.src} alt="" className="w-full h-full object-cover" draggable={false} />
                      )}
                      {el.type === 'shape' && (
                        <div
                          className="w-full h-full"
                          style={{
                            backgroundColor: String(el.content?.fillColor || designState?.colors?.primary || '#ccc'),
                            borderRadius: `${(Number(el.content?.borderRadius) || 0) * scale}px`,
                          }}
                        />
                      )}
                      {isSel && !el.locked && (
                        <>
                          <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-primary-500 rounded-full shadow-md cursor-nw-resize" />
                          <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-primary-500 rounded-full shadow-md cursor-ne-resize" />
                          <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-white border-2 border-primary-500 rounded-full shadow-md cursor-sw-resize" />
                          <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-white border-2 border-primary-500 rounded-full shadow-md cursor-se-resize" />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel — Design Controls */}
          {showRightPanel && (
            <div className="w-72 xl:w-80 bg-white dark:bg-surface-900 border-l border-surface-200 dark:border-surface-700 flex flex-col shrink-0 overflow-hidden">
              <DesignControls
                designState={designState as any}
                selectedElementId={selectedEl}
                onUpdateColors={(colors) => {
                  if (!designState) return;
                  setDesignState({ ...designState, colors: { ...designState.colors, ...colors } });
                  setDirty(true);
                }}
                onUpdateFonts={(fonts) => {
                  if (!designState) return;
                  setDesignState({ ...designState, fonts: { ...designState.fonts, ...fonts } });
                  setDirty(true);
                }}
                onUpdateElement={updateEl}
                onRemoveElement={removeEl}
                onDuplicateElement={duplicateEl}
                onSelectElement={(id) => setSelectedEl(id)}
                zoom={zoom}
                onZoomChange={setZoom}
              />
            </div>
          )}
        </div>
      )}

      {/* ─── Modals ─── */}
      {showMarketplace && key && (
        <TemplateMarketplace
          generatorKey={key}
          onSelectTemplate={(style) => {
            const entry = getTemplates(key).find(t => t.data?.style === style) || getTemplates(key)[0];
            if (entry) applyTemplate(entry);
            setShowMarketplace(false);
          }}
          onClose={() => setShowMarketplace(false)}
          recommendedStyle={recommendedStyle}
        />
      )}

      {showTemplates && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setShowTemplates(false)}>
          <div className="bg-white dark:bg-surface-900 rounded-2xl shadow-modal border border-surface-200 dark:border-surface-700 w-full max-w-6xl max-h-[90vh] flex flex-col m-4 animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-surface-200 dark:border-surface-700 shrink-0">
              <div>
                <h2 className="text-xl font-bold font-display">Template Gallery</h2>
                <p className="text-xs text-surface-500 mt-1">Choose from professionally designed templates or generate with AI</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setShowTemplates(false); setShowSavedTemplates(true); loadSavedTemplates(); }} className="btn-ghost btn-sm text-xs py-1.5 px-3 rounded-lg">
                  <Bookmark size={13} className="mr-1" /> My Templates
                </button>
                <button onClick={() => setShowTemplates(false)} className="btn-ghost btn-sm p-1.5 rounded-lg"><X size={18} /></button>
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
                  <div className="flex gap-2 mb-4 overflow-x-auto scrollbar-none pb-1">
                    <button onClick={() => setSelectedStyle('all')} className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium rounded-lg border transition-all ${selectedStyle === 'all' ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'border-surface-200 dark:border-surface-700 text-surface-600 hover:border-surface-300 dark:hover:border-surface-600'}`}>All Styles</button>
                    {availableStyles.map(s => (
                      <button key={s.id} onClick={() => setSelectedStyle(s.id)} className={`whitespace-nowrap px-3 py-1.5 text-xs font-medium rounded-lg border transition-all capitalize ${selectedStyle === s.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'border-surface-200 dark:border-surface-700 text-surface-600 hover:border-surface-300 dark:hover:border-surface-600'}`}>{s.name}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {(premiumTemplates.length > 0 ? premiumTemplates : templates).map((entry: any, i: number) => {
                      const isPremium = premiumTemplates.length > 0;
                      const colors = isPremium ? entry.designState?.colors || {} : {};
                      const styleTag = isPremium ? entry.style : '';
                      const dims = isPremium ? entry.dimensions : (generator?.config ? `${generator.config.canvasWidth || 1050}x${generator.config.canvasHeight || 600}` : '-');
                      return (
                        <div
                          key={`${isPremium ? 'prem' : 'local'}-${i}`}
                          className="group relative bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 overflow-hidden hover:shadow-strong hover:-translate-y-0.5 hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 cursor-pointer"
                          onClick={() => {
                            if (isPremium) {
                              setDesignState(entry.designState);
                              setSessionData(entry.designState?.sections || {});
                              setDirty(true);
                              setShowTemplates(false);
                              setMessages(prev => [...prev, { role: 'assistant', content: `Loaded **${entry.name}**. Edit directly on the canvas or tell me what to customize.` }]);
                            } else {
                              applyTemplate(entry);
                            }
                          }}
                        >
                          <div className="relative h-28 flex items-end p-4 overflow-hidden" style={{ background: `linear-gradient(135deg, ${colors.primary || '#6366f1'} 0%, ${colors.accent || colors.primary || '#4f46e5'} 100%)` }}>
                            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 50%)' }} />
                            <div className="relative flex items-center gap-2">
                              <div className="flex -space-x-1.5">
                                <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: colors.primary || '#6366f1' }} />
                                <span className="w-4 h-4 rounded-full border-2 border-white/40 shadow-sm" style={{ background: colors.secondary || colors.accent || '#14b8a6' }} />
                              </div>
                              <span className="text-[10px] font-medium text-white/80 bg-white/15 backdrop-blur-sm px-2 py-0.5 rounded-full capitalize">{isPremium ? styleTag : 'standard'}</span>
                            </div>
                          </div>
                          <div className="p-4">
                            <h3 className="text-sm font-semibold truncate">{isPremium ? entry.name : 'Standard Template'}</h3>
                            <p className="text-[11px] text-surface-500 mt-1 line-clamp-2">{isPremium ? entry.description : 'Professional template'}</p>
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-surface-100 dark:border-surface-800">
                              <span className="text-[10px] text-surface-400 font-mono">{dims}</span>
                              <button className="text-xs font-semibold text-white bg-primary-500 hover:bg-primary-600 px-3 py-1.5 rounded-lg transition-colors">Use Template</button>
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
                    <label className="block text-sm font-semibold mb-2">Describe your ideal template</label>
                    <p className="text-xs text-surface-500 mb-3">Tell the AI what you need — style, colors, layout, or content.</p>
                    <textarea
                      className="input w-full h-32 resize-none text-sm"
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
                    <label className="block text-sm font-semibold mb-2">Style</label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {[
                        { id: 'modern', label: 'Modern', color: '#6366f1' },
                        { id: 'corporate', label: 'Corporate', color: '#1e3a5f' },
                        { id: 'minimalist', label: 'Minimalist', color: '#18181b' },
                        { id: 'elegant', label: 'Elegant', color: '#7c2d12' },
                        { id: 'creative', label: 'Creative', color: '#7c3aed' },
                        { id: 'luxury', label: 'Luxury', color: '#d4a574' },
                      ].map(s => (
                        <button
                          key={s.id}
                          onClick={() => setAiSelectedStyle(s.id)}
                          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${aiSelectedStyle === s.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'}`}
                        >
                          <span className="w-6 h-6 rounded-full shadow-sm" style={{ background: s.color }} />
                          <span className="text-[11px] font-medium capitalize">{s.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm font-semibold mb-3">Quick start</p>
                    <div className="grid grid-cols-2 gap-2">
                      {quickPrompts.map(qp => (
                        <button key={qp.label} onClick={() => handleQuickPrompt(qp.label)} className="group px-4 py-3 text-left rounded-xl border border-surface-200 dark:border-surface-700 hover:border-primary-300 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-all">
                          <span className="text-sm font-medium group-hover:text-primary-600 transition-colors">{qp.label}</span>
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
                    {aiGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    {aiGenerating ? 'Generating...' : 'Generate with AI'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
