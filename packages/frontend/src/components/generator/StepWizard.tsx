import React, { useState, useCallback } from 'react';
import { StepSection, StepField, validateStep } from '../../lib/steps';
import AIAssistantPanel from './AIAssistantPanel';
import { Sparkles, ChevronLeft, ChevronRight, Check, AlertCircle, Lightbulb } from 'lucide-react';

interface StepWizardProps {
  steps: StepSection[];
  data: Record<string, any>;
  onChange: (data: Record<string, any>) => void;
  generatorKey: string;
}

export default function StepWizard({ steps, data, onChange, generatorKey }: StepWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [activeField, setActiveField] = useState<string | null>(null);
  const [showAIPanel, setShowAIPanel] = useState(false);

  const section = steps[currentStep];

  const requiredFields = steps.flatMap(s => s.fields.filter(f => f.required).map(f => f.id));

  const handleFieldChange = useCallback((fieldId: string, value: any) => {
    onChange({ ...data, [fieldId]: value });
    if (touched[fieldId]) {
      const fields = steps[currentStep].fields;
      const newErrors = validateStep(fields, { ...data, [fieldId]: value });
      setErrors(prev => ({ ...prev, ...newErrors }));
      if (!newErrors[fieldId]) {
        setErrors(prev => { const copy = { ...prev }; delete copy[fieldId]; return copy; });
      }
    }
  }, [data, onChange, steps, currentStep, touched]);

  const handleBlur = useCallback((fieldId: string) => {
    setTouched(prev => ({ ...prev, [fieldId]: true }));
    const fields = steps[currentStep].fields;
    const newErrors = validateStep(fields, data);
    setErrors(prev => ({ ...prev, ...newErrors }));
  }, [data, steps, currentStep]);

  const handleApplySuggestion = useCallback((fieldId: string, value: string) => {
    onChange({ ...data, [fieldId]: value });
    setTouched(prev => ({ ...prev, [fieldId]: true }));
  }, [data, onChange]);

  const goNext = useCallback(() => {
    const fields = steps[currentStep].fields;
    const newErrors = validateStep(fields, data);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
      setActiveField(null);
    }
  }, [steps, currentStep, data]);

  const goBack = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
    setActiveField(null);
  }, []);

  const goToStep = useCallback((index: number) => {
    if (index < currentStep) {
      setCurrentStep(index);
      setActiveField(null);
      return;
    }
    const fields = steps[currentStep].fields;
    const newErrors = validateStep(fields, data);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setCurrentStep(index);
      setActiveField(null);
    }
  }, [steps, currentStep, data]);

  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;
  const activeFieldMeta = section.fields.find(f => f.id === activeField);

  const stepCompletion = steps.map((s, i) => {
    const fields = s.fields;
    const filledCount = fields.filter(f => {
      if (!f.required) return true;
      const val = data[f.id];
      return val && String(val).trim().length > 0;
    }).length;
    return { total: fields.filter(f => f.required).length, filled: filledCount };
  });

  const allRequiredFilled = section.fields
    .filter(f => f.required)
    .every(f => data[f.id] && String(data[f.id]).trim().length > 0);

  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col min-w-0">
        {section.description && (
          <div className="flex items-start gap-2 p-3 mb-3 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-lg border border-indigo-100">
            <Lightbulb size={14} className="text-indigo-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-[11px] text-indigo-700 font-medium">{section.description}</p>
              <p className="text-[10px] text-indigo-500 mt-0.5">Fill in the details below — AI will help refine your content</p>
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-0.5 space-y-4">
          {section.fields.map(field => {
            const isActive = activeField === field.id;
            return (
              <div
                key={field.id}
                className={`relative rounded-xl border-2 transition-all ${
                  isActive
                    ? 'border-indigo-300 bg-indigo-50/30 shadow-sm shadow-indigo-100'
                    : errors[field.id]
                      ? 'border-red-200 bg-red-50/20'
                      : 'border-transparent hover:border-gray-100'
                }`}
                onClick={() => { setActiveField(field.id); setShowAIPanel(true); }}
              >
                <div className="p-3">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-sm font-semibold text-gray-800">
                      {field.label}
                      {field.required && <span className="text-red-400 ml-0.5">*</span>}
                    </label>
                    {data[field.id] && String(data[field.id]).trim().length > 0 && !errors[field.id] && (
                      <Check size={14} className="text-green-500 shrink-0" />
                    )}
                  </div>
                  <FieldInputWithAI
                    field={field}
                    value={data[field.id] ?? ''}
                    error={errors[field.id]}
                    onChange={val => handleFieldChange(field.id, val)}
                    onBlur={() => handleBlur(field.id)}
                    onFocus={() => { setActiveField(field.id); setShowAIPanel(true); }}
                  />
                  {errors[field.id] && (
                    <p className="mt-1 text-xs text-red-500 font-medium flex items-center gap-1">
                      <AlertCircle size={11} /> {errors[field.id]}
                    </p>
                  )}
                </div>
                {isActive && (
                  <div className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                )}
              </div>
            );
          })}

          {section.fields.length > 0 && fieldCompletionRank(section.fields, data).length > 0 && (
            <div className="p-2 bg-gray-50 rounded-lg border border-gray-100">
              <p className="text-[10px] font-medium text-gray-500 mb-1">AI Insights</p>
              <div className="flex gap-2">
                {section.fields.filter(f => f.required && (!data[f.id] || !String(data[f.id]).trim())).length > 0 && (
                  <span className="text-[9px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    {section.fields.filter(f => f.required && (!data[f.id] || !String(data[f.id]).trim())).length} required field(s) remaining
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
          <div>
            {!isFirst && (
              <button onClick={goBack} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all">
                <ChevronLeft size={14} /> Back
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-gray-400 font-medium">
              Step {currentStep + 1} of {steps.length}
              <span className="ml-1">
                ({stepCompletion[currentStep].filled}/{stepCompletion[currentStep].total} filled)
              </span>
            </span>
            {isLast ? (
              <button
                onClick={goNext}
                disabled={!allRequiredFilled}
                className={`inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-lg transition-all shadow-sm ${
                  allRequiredFilled
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Check size={14} /> Complete
              </button>
            ) : (
              <button
                onClick={goNext}
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-all shadow-sm"
              >
                Next <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {showAIPanel && (
        <div className="w-64 ml-3 border-l border-gray-200 pl-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-indigo-500" />
              <span className="text-xs font-semibold text-gray-700">AI Assistant</span>
            </div>
            <button onClick={() => setShowAIPanel(false)} className="text-gray-400 hover:text-gray-600">
              <span className="text-lg leading-none">&times;</span>
            </button>
          </div>
          <AIAssistantPanel
            generatorKey={generatorKey}
            currentFieldId={activeField}
            currentFieldLabel={activeFieldMeta?.label || ''}
            fieldValue={activeField ? data[activeField] : null}
            formData={data}
            requiredFields={requiredFields}
            onApplySuggestion={handleApplySuggestion}
          />
        </div>
      )}
    </div>
  );
}

function fieldCompletionRank(fields: StepField[], data: Record<string, any>): { field: StepField; completeness: number }[] {
  return fields.map(f => {
    const val = data[f.id];
    if (!val) return { field: f, completeness: 0 };
    const str = String(val).trim();
    if (str.length === 0) return { field: f, completeness: 0 };
    if (str.length < 20) return { field: f, completeness: 50 };
    if (str.length < 50) return { field: f, completeness: 75 };
    return { field: f, completeness: 100 };
  });
}

function FieldInputWithAI({
  field,
  value,
  error,
  onChange,
  onBlur,
  onFocus,
}: {
  field: StepField;
  value: any;
  error?: string;
  onChange: (val: any) => void;
  onBlur: () => void;
  onFocus: () => void;
}) {
  const baseInputClass = `w-full px-3 py-2 text-sm border rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
    error
      ? 'border-red-300 focus:ring-red-200 bg-red-50'
      : 'border-gray-200 focus:ring-indigo-200 focus:border-indigo-400 bg-white'
  }`;

  const renderInput = () => {
    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            onFocus={onFocus}
            placeholder={field.placeholder}
            rows={value && String(value).length > 100 ? 5 : 3}
            className={`${baseInputClass} resize-none`}
          />
        );
      case 'select':
        return (
          <select
            value={value}
            onChange={e => onChange(e.target.value)}
            onBlur={onBlur}
            onFocus={onFocus}
            className={baseInputClass}
          >
            <option value="">Select...</option>
            {field.options?.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );
      case 'boolean':
        return (
          <label className="flex items-center gap-3 cursor-pointer py-1">
            <input
              type="checkbox"
              checked={!!value}
              onChange={e => onChange(e.target.checked)}
              onBlur={onBlur}
              onFocus={onFocus}
              className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">{field.placeholder || 'Enable'}</span>
          </label>
        );
      default:
        return (
          <input
            type={field.type === 'array' ? 'text' : field.type}
            value={field.type === 'array' ? (Array.isArray(value) ? value.join(', ') : value) : value}
            onChange={e =>
              field.type === 'array'
                ? onChange(e.target.value.split(',').map((s: string) => s.trim()))
                : onChange(e.target.value)
            }
            onBlur={onBlur}
            onFocus={onFocus}
            placeholder={field.placeholder}
            className={baseInputClass}
          />
        );
    }
  };

  return <div onClick={e => e.stopPropagation()}>{renderInput()}</div>;
}
