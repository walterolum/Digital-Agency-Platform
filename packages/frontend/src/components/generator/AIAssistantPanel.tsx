import React, { useState, useMemo, useCallback } from 'react';
import { getAISuggestions, enhanceContent, getFieldExamples, getSmartAutofill, getGrammarCorrections, getMissingFieldRecommendations, generateAIOptions } from '../../lib/ai-assistant';
import { Sparkles, Lightbulb, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Copy, X } from 'lucide-react';

interface AIAssistantPanelProps {
  generatorKey: string;
  currentFieldId: string | null;
  currentFieldLabel: string;
  fieldValue: any;
  formData: Record<string, any>;
  requiredFields: string[];
  onApplySuggestion: (fieldId: string, value: string) => void;
}

export default function AIAssistantPanel({
  generatorKey,
  currentFieldId,
  currentFieldLabel,
  fieldValue,
  formData,
  requiredFields,
  onApplySuggestion,
}: AIAssistantPanelProps) {
  const [activeTab, setActiveTab] = useState<'suggestions' | 'examples' | 'options' | 'missing'>('suggestions');

  const suggestions = useMemo(() => {
    if (!currentFieldId) return [];
    return getAISuggestions(currentFieldId, generatorKey);
  }, [currentFieldId, generatorKey]);

  const enhancement = useMemo(() => {
    if (!currentFieldId || !fieldValue || typeof fieldValue !== 'string') return null;
    return enhanceContent(fieldValue, currentFieldId);
  }, [currentFieldId, fieldValue]);

  const examples = useMemo(() => {
    if (!currentFieldId) return [];
    return getFieldExamples(currentFieldId);
  }, [currentFieldId]);

  const autofill = useMemo(() => {
    if (!currentFieldId) return null;
    return getSmartAutofill(formData, currentFieldId);
  }, [currentFieldId, formData]);

  const grammar = useMemo(() => {
    if (!currentFieldId || !fieldValue || typeof fieldValue !== 'string') return null;
    return getGrammarCorrections(fieldValue);
  }, [currentFieldId, fieldValue]);

  const missing = useMemo(() => {
    return getMissingFieldRecommendations(formData, requiredFields);
  }, [formData, requiredFields]);

  const aiOptions = useMemo(() => {
    if (!currentFieldId) return [];
    return generateAIOptions(currentFieldId, formData);
  }, [currentFieldId, formData]);

  const handleApply = useCallback((text: string) => {
    if (currentFieldId) onApplySuggestion(currentFieldId, text);
  }, [currentFieldId, onApplySuggestion]);

  if (!currentFieldId) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center mb-3 shadow-lg">
          <Sparkles size={22} className="text-white" />
        </div>
        <p className="text-sm font-semibold text-gray-800">AI Assistant</p>
        <p className="text-xs text-gray-400 mt-1">Click on any field to get AI-powered suggestions</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-indigo-100">
        <Sparkles size={14} className="text-indigo-500" />
        <span className="text-xs font-semibold text-indigo-700">AI Suggestions for {currentFieldLabel}</span>
      </div>

      <div className="flex border-b border-gray-100">
        {[
          { id: 'suggestions' as const, label: 'Tips', count: suggestions.length },
          { id: 'examples' as const, label: 'Examples', count: examples.length },
          { id: 'options' as const, label: 'Generate', count: aiOptions.length },
          { id: 'missing' as const, label: 'Missing', count: missing.length },
        ].filter(t => t.count > 0 || t.id === 'suggestions').map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 text-[10px] font-medium border-b-2 transition-all ${
              activeTab === tab.id
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            {tab.label}
            {tab.count > 0 && <span className="ml-1 text-[9px] px-1 py-0.5 rounded-full bg-indigo-100 text-indigo-600">{tab.count}</span>}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {enhancement && enhancement.changes.length > 0 && (
          <div className="p-2 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-1.5 mb-1">
              <CheckCircle2 size={12} className="text-green-500" />
              <span className="text-[10px] font-semibold text-green-700">Content Enhancement Available</span>
            </div>
            <div className="flex flex-wrap gap-1 mb-1">
              {enhancement.changes.slice(0, 2).map((c, i) => (
                <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-100 text-green-700">{c}</span>
              ))}
            </div>
            <button onClick={() => handleApply(enhancement.enhanced)} className="flex items-center gap-1 text-[10px] font-medium text-green-700 hover:text-green-800 mt-1">
              <RefreshCw size={10} /> Apply Enhancement
            </button>
          </div>
        )}

        {grammar && grammar.issues.length > 0 && (
          <div className="p-2 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center gap-1.5 mb-1">
              <AlertCircle size={12} className="text-amber-500" />
              <span className="text-[10px] font-semibold text-amber-700">Grammar & Style</span>
            </div>
            <ul className="space-y-0.5">
              {grammar.issues.slice(0, 3).map((issue, i) => (
                <li key={i} className="text-[9px] text-amber-600 flex items-start gap-1">
                  <span>•</span> {issue}
                </li>
              ))}
            </ul>
            <button onClick={() => handleApply(grammar.corrected)} className="flex items-center gap-1 text-[10px] font-medium text-amber-700 hover:text-amber-800 mt-1">
              <RefreshCw size={10} /> Apply Corrections
            </button>
          </div>
        )}

        {autofill && (!fieldValue || String(fieldValue).trim().length === 0) && (
          <div className="p-2 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-1.5 mb-1">
              <Lightbulb size={12} className="text-blue-500" />
              <span className="text-[10px] font-semibold text-blue-700">Auto-fill Available</span>
            </div>
            <p className="text-[9px] text-blue-600 mb-1 leading-relaxed">{autofill}</p>
            <button onClick={() => handleApply(autofill)} className="flex items-center gap-1 text-[10px] font-medium text-blue-700 hover:text-blue-800">
              <ArrowRight size={10} /> Use Auto-fill
            </button>
          </div>
        )}

        {activeTab === 'suggestions' && suggestions.map((s, i) => (
          <div key={i} className="p-2 bg-gray-50 rounded-lg border border-gray-100 hover:border-indigo-200 transition-colors group cursor-pointer" onClick={() => { if (s.text) handleApply(s.text); }}>
            <div className="flex items-center justify-between mb-0.5">
              <div className="flex items-center gap-1.5">
                {s.type === 'example' && <Lightbulb size={11} className="text-amber-500" />}
                {s.type === 'suggest' && <Lightbulb size={11} className="text-blue-500" />}
                {s.type === 'grammar' && <CheckCircle2 size={11} className="text-green-500" />}
                {s.type === 'warning' && <AlertCircle size={11} className="text-red-500" />}
                <span className="text-[10px] font-semibold text-gray-700">{s.label}</span>
              </div>
              <span className="text-[8px] text-gray-400">{s.source}</span>
            </div>
            <p className="text-[10px] text-gray-500 leading-relaxed">{s.text}</p>
            <div className="hidden group-hover:flex items-center gap-1 mt-1 text-[9px] text-indigo-600 font-medium">
              <Copy size={9} /> Click to apply
            </div>
          </div>
        ))}

        {activeTab === 'examples' && examples.map((ex, i) => (
          <div key={i} className="p-2 bg-white rounded-lg border border-gray-100 hover:border-indigo-200 transition-colors group cursor-pointer" onClick={() => handleApply(ex)}>
            <div className="flex items-center gap-1.5 mb-0.5">
              <Lightbulb size={11} className="text-amber-500" />
              <span className="text-[10px] font-semibold text-gray-700">Example {i + 1}</span>
            </div>
            <p className="text-[10px] text-gray-500">{ex}</p>
            <div className="hidden group-hover:flex items-center gap-1 mt-1 text-[9px] text-indigo-600 font-medium">
              <Copy size={9} /> Use this example
            </div>
          </div>
        ))}

        {activeTab === 'options' && aiOptions.map((opt, i) => (
          <div key={i} className="p-2 bg-white rounded-lg border border-indigo-100 hover:border-indigo-300 transition-colors group cursor-pointer" onClick={() => handleApply(opt)}>
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles size={11} className="text-indigo-500" />
              <span className="text-[10px] font-semibold text-indigo-700">Option {i + 1}</span>
            </div>
            <p className="text-[10px] text-gray-600 leading-relaxed">{opt}</p>
            <div className="hidden group-hover:flex items-center gap-1 mt-1 text-[9px] text-indigo-600 font-medium">
              <ArrowRight size={9} /> Select this option
            </div>
          </div>
        ))}

        {activeTab === 'missing' && missing.length > 0 ? (
          missing.map((m, i) => (
            <div key={i} className="p-2 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex items-center gap-1.5 mb-0.5">
                <AlertCircle size={11} className="text-amber-500" />
                <span className="text-[10px] font-semibold text-amber-700 capitalize">{m.label}</span>
              </div>
              <p className="text-[10px] text-amber-600">{m.reason}</p>
            </div>
          ))
        ) : activeTab === 'missing' && (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <CheckCircle2 size={20} className="mb-1 text-green-400" />
            <p className="text-[10px] font-medium">No missing fields detected</p>
          </div>
        )}

        {activeTab === 'suggestions' && suggestions.length === 0 && !enhancement && !grammar && !autofill && (
          <div className="flex flex-col items-center justify-center py-8 text-gray-400">
            <p className="text-[10px] font-medium">No suggestions for this field</p>
          </div>
        )}
      </div>
    </div>
  );
}
