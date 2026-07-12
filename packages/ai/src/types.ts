export type AIProvider = 'openai' | 'anthropic';

export interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

export interface AIGenerationRequest {
  prompt: string;
  systemPrompt?: string;
  context?: Record<string, unknown>;
  maxTokens?: number;
  temperature?: number;
}

export interface AIGenerationResponse {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface ContentType {
  type: 'grammar' | 'professional' | 'concise' | 'creative' | 'translate';
  text: string;
  targetLanguage?: string;
}

export interface DesignSuggestion {
  colors: string[];
  fonts: { heading: string; body: string };
  layout: string;
  description: string;
}

export interface BrandSuggestion {
  names: string[];
  slogans: string[];
  colors: string[];
  description?: string;
}
