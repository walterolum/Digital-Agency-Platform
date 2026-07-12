import { AIProvider } from './base';
import { AIProviderName, AIModel, AIResult, AICompletionRequest } from '../types';
import { config } from '../../config';

const MODELS: AIModel[] = [
  { name: 'claude-3-5-sonnet-20241022', provider: 'anthropic', maxTokens: 8192, costPer1KInput: 0.003, costPer1KOutput: 0.015, supportsJson: false, supportsStreaming: true },
  { name: 'claude-3-haiku-20240307', provider: 'anthropic', maxTokens: 4096, costPer1KInput: 0.00025, costPer1KOutput: 0.00125, supportsJson: false, supportsStreaming: true },
];

export class AnthropicProvider extends AIProvider {
  constructor() {
    super('anthropic', MODELS, {
      apiKey: config.ai.anthropicKey,
      baseUrl: 'https://api.anthropic.com/v1',
      timeout: 30000,
      maxRetries: 2,
      circuitBreakerThreshold: 5,
      circuitBreakerResetTimeout: 30000,
    });
  }

  async complete(request: AICompletionRequest): Promise<AIResult> {
    const start = Date.now();
    const modelName = 'claude-3-5-sonnet-20241022';

    const body: Record<string, unknown> = {
      model: modelName,
      system: request.systemPrompt,
      messages: [{ role: 'user', content: request.userPrompt }],
      max_tokens: request.options?.maxTokens ?? 4000,
      temperature: request.options?.temperature ?? 0.8,
    };

    const res = await this.fetchWithRetry(`${this.config.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        ...this.buildHeaders(),
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });

    if (!res) {
      this.onFailure();
      throw new Error(`Anthropic request failed after retries`);
    }
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      this.onFailure();
      throw new Error(`Anthropic API error ${res.status}: ${errBody}`);
    }

    const data = await res.json() as any;
    const content = data.content?.[0]?.text || '';
    const usage = data.usage || { input_tokens: 0, output_tokens: 0 };
    const modelInfo = this.models.find(m => m.name === modelName)!;
    const inputCost = ((usage.input_tokens || 0) / 1000) * modelInfo.costPer1KInput;
    const outputCost = ((usage.output_tokens || 0) / 1000) * modelInfo.costPer1KOutput;

    this.onSuccess();
    return {
      content,
      provider: 'anthropic',
      model: modelName,
      usage: {
        inputTokens: usage.input_tokens || 0,
        outputTokens: usage.output_tokens || 0,
        totalTokens: (usage.input_tokens || 0) + (usage.output_tokens || 0),
        cost: inputCost + outputCost,
      },
      latency: Date.now() - start,
      cached: false,
    };
  }
}
