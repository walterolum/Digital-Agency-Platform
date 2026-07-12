import { AIProvider } from './base';
import { AIProviderName, AIModel, AIResult, AICompletionRequest } from '../types';

const MODELS: AIModel[] = [
  { name: 'deterministic', provider: 'fallback', maxTokens: 0, costPer1KInput: 0, costPer1KOutput: 0, supportsJson: true, supportsStreaming: false },
];

export class FallbackProvider extends AIProvider {
  constructor() {
    super('fallback', MODELS, {
      apiKey: '__fallback__',
      timeout: 100,
      maxRetries: 0,
    });
  }

  get isAvailable(): boolean {
    return true;
  }

  async complete(request: AICompletionRequest): Promise<AIResult> {
    const start = Date.now();
    const promptLower = request.userPrompt.toLowerCase();
    const hasKeyword = (words: string[]) => words.some(w => promptLower.includes(w));

    const detectedStyle = hasKeyword(['luxury', 'premium', 'gold', 'exclusive']) ? 'luxury'
      : hasKeyword(['elegant', 'warm', 'refined', 'sophisticated']) ? 'elegant'
      : hasKeyword(['minimal', 'clean', 'simple', 'modern', 'sleek']) ? 'minimalist'
      : hasKeyword(['creative', 'bold', 'playful', 'vibrant']) ? 'creative'
      : hasKeyword(['corporate', 'professional', 'business', 'formal']) ? 'corporate'
      : 'modern';

    const PALETTES: Record<string, { primary: string; secondary: string; accent: string; background: string; text: string }> = {
      'modern-blue': { primary: '#2563eb', secondary: '#64748b', accent: '#06b6d4', background: '#ffffff', text: '#0f172a' },
      'corporate-navy': { primary: '#1e3a5f', secondary: '#475569', accent: '#c9a84c', background: '#f8fafc', text: '#1e293b' },
      'minimal-charcoal': { primary: '#18181b', secondary: '#71717a', accent: '#e4e4e7', background: '#fafafa', text: '#18181b' },
      'elegant-terracotta': { primary: '#7c2d12', secondary: '#57534e', accent: '#d6d3d1', background: '#faf7f4', text: '#292524' },
      'creative-plum': { primary: '#7c3aed', secondary: '#f43f5e', accent: '#fbbf24', background: '#fdf8f6', text: '#0c0a09' },
      'luxury-gold': { primary: '#111827', secondary: '#78716c', accent: '#d4a574', background: '#faf8f5', text: '#1c1917' },
    };

    const STYLE_MAP: Record<string, string[]> = {
      modern: ['modern-blue'],
      corporate: ['corporate-navy'],
      minimalist: ['minimal-charcoal'],
      elegant: ['elegant-terracotta'],
      creative: ['creative-plum'],
      luxury: ['luxury-gold'],
    };

    const styleKeys = STYLE_MAP[detectedStyle] || STYLE_MAP.modern;
    const key = styleKeys[Math.floor(Math.random() * styleKeys.length)];
    const colors = PALETTES[key] || PALETTES['modern-blue'];

    const response = {
      designState: {
        colors: { primary: colors.primary, secondary: colors.secondary, accent: colors.accent, background: colors.background, text: colors.text },
        fonts: { heading: 'Inter', body: 'Inter' },
        themeId: 'fallback',
        elements: [],
        metadata: { width: 800, height: 600, orientation: 'landscape' as const },
        generatorKey: 'unknown',
        sections: {},
      },
      name: `Professional ${request.userPrompt.split(' ').slice(0, 3).join(' ') || 'Design'}`,
      description: `Professional template with ${detectedStyle} design`,
      style: detectedStyle,
      provider: 'fallback',
      model: 'deterministic',
    };

    return {
      content: JSON.stringify(response),
      provider: 'fallback',
      model: 'deterministic',
      latency: Date.now() - start,
      cached: false,
    };
  }
}
