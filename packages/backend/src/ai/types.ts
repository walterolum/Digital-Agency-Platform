export type AIProviderName = 'openai' | 'anthropic' | 'gemini' | 'fallback';
export type AIModelName = string;
export type AIFeature = 'template-generation' | 'content-generation' | 'chat' | 'design-assistance' | 'content-improvement' | 'brand-suggestions';
export type JobStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
export type CircuitState = 'closed' | 'open' | 'half-open';

export interface AIModel {
  name: AIModelName;
  provider: AIProviderName;
  maxTokens: number;
  costPer1KInput: number;
  costPer1KOutput: number;
  supportsJson: boolean;
  supportsStreaming: boolean;
}

export interface CompletionOptions {
  maxTokens?: number;
  temperature?: number;
  topP?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
  stop?: string[];
  jsonMode?: boolean;
  stream?: boolean;
  signal?: AbortSignal;
}

export interface AIResult {
  content: string;
  provider: AIProviderName;
  model: AIModelName;
  usage?: {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    cost: number;
  };
  latency: number;
  cached: boolean;
}

export interface AICompletionRequest {
  systemPrompt: string;
  userPrompt: string;
  options?: CompletionOptions;
}

export interface AIJob {
  id: string;
  type: AIFeature;
  userId: string;
  generatorKey?: string;
  payload: Record<string, unknown>;
  status: JobStatus;
  result?: unknown;
  error?: string;
  progress?: number;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface AIUsageRecord {
  userId: string;
  feature: AIFeature;
  provider: AIProviderName;
  model: AIModelName;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  latency: number;
  cached: boolean;
  success: boolean;
  timestamp: Date;
}

export interface PromptTemplate {
  id: string;
  key: string;
  version: number;
  name: string;
  description: string;
  systemPrompt: string;
  userPromptTemplate: string;
  variables: string[];
  model?: AIModelName;
  temperature?: number;
  maxTokens?: number;
  isActive: boolean;
  createdAt: Date;
}

export interface ProviderConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
  maxRetries?: number;
  circuitBreakerThreshold?: number;
  circuitBreakerResetTimeout?: number;
}

export interface CacheEntry<T = unknown> {
  value: T;
  expiry: number;
  createdAt: number;
}

export interface AIMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  cachedRequests: number;
  averageLatency: number;
  totalCost: number;
  totalTokens: number;
  requestsByProvider: Record<string, number>;
  requestsByFeature: Record<string, number>;
  errorsByType: Record<string, number>;
}

export interface CapabilityHandler {
  name: string;
  description: string;
  feature: AIFeature;
  handler: (context: CapabilityContext) => Promise<unknown>;
}

export interface CapabilityContext {
  userId: string;
  userRole: string;
  generatorKey?: string;
  prompt: string;
  options?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface AIServiceManifest {
  name: string;
  version: string;
  description: string;
  features: AIFeature[];
  dependencies: string[];
}
