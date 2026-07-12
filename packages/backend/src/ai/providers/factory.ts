import { AIProvider } from './base';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { GeminiProvider } from './gemini';
import { FallbackProvider } from './fallback';
import { AIProviderName, AICompletionRequest, AIResult } from '../types';
import { aiLogger } from '../monitoring/logger';

export class AIProviderFactory {
  private providers: Map<AIProviderName, AIProvider> = new Map();
  private fallbackOrder: AIProviderName[] = ['openai', 'anthropic', 'gemini', 'fallback'];

  constructor() {
    this.register(new OpenAIProvider());
    this.register(new AnthropicProvider());
    this.register(new GeminiProvider());
    this.register(new FallbackProvider());
  }

  register(provider: AIProvider): void {
    this.providers.set(provider.name, provider);
  }

  getProvider(name: AIProviderName): AIProvider | undefined {
    return this.providers.get(name);
  }

  getAvailableProviders(): AIProvider[] {
    return Array.from(this.providers.values()).filter(p => p.isAvailable);
  }

  async completeWithFallback(
    request: AICompletionRequest,
    preferredProvider?: AIProviderName
  ): Promise<AIResult> {
    const order = preferredProvider
      ? [preferredProvider, ...this.fallbackOrder.filter(p => p !== preferredProvider)]
      : this.fallbackOrder;

    const errors: string[] = [];

    for (const name of order) {
      const provider = this.providers.get(name);
      if (!provider || !provider.isAvailable) {
        if (name !== 'fallback') {
          errors.push(`${name}: unavailable (no API key or circuit open)`);
        }
        continue;
      }

      try {
        aiLogger.debug('Attempting AI completion', { provider: name, model: provider.models[0]?.name });
        const result = await provider.complete(request);
        aiLogger.info('AI completion succeeded', {
          provider: name,
          model: result.model,
          latency: result.latency,
          tokens: result.usage?.totalTokens,
        });
        return result;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        aiLogger.warn('AI provider failed, trying next', { provider: name, error: msg });
        errors.push(`${name}: ${msg}`);
      }
    }

    aiLogger.error('All AI providers failed', { errors });
    throw new Error(`All AI providers failed: ${errors.join('; ')}`);
  }

  getModels(): { provider: AIProviderName; models: string[] }[] {
    return Array.from(this.providers.entries()).map(([name, provider]) => ({
      provider: name,
      models: provider.models.map(m => m.name),
    }));
  }
}

export const aiProviderFactory = new AIProviderFactory();
