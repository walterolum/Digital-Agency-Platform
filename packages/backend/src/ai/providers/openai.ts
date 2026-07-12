import { AIProvider } from './base';
import { AIProviderName, AIModel, AIResult, AICompletionRequest } from '../types';
import { config } from '../../config';

const MODELS: AIModel[] = [
  { name: 'gpt-4o', provider: 'openai', maxTokens: 16384, costPer1KInput: 0.005, costPer1KOutput: 0.015, supportsJson: true, supportsStreaming: true },
  { name: 'gpt-4-turbo', provider: 'openai', maxTokens: 8192, costPer1KInput: 0.01, costPer1KOutput: 0.03, supportsJson: true, supportsStreaming: true },
  { name: 'gpt-3.5-turbo', provider: 'openai', maxTokens: 4096, costPer1KInput: 0.001, costPer1KOutput: 0.002, supportsJson: true, supportsStreaming: true },
];

export class OpenAIProvider extends AIProvider {
  constructor() {
    super('openai', MODELS, {
      apiKey: config.ai.openaiKey,
      baseUrl: 'https://api.openai.com/v1',
      timeout: 30000,
      maxRetries: 2,
      circuitBreakerThreshold: 5,
      circuitBreakerResetTimeout: 30000,
    });
  }

  async complete(request: AICompletionRequest): Promise<AIResult> {
    const start = Date.now();
    const model = request.options?.jsonMode ? 'gpt-4o' : 'gpt-4-turbo';
    const body: Record<string, unknown> = {
      model,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
      max_tokens: request.options?.maxTokens ?? 4000,
      temperature: request.options?.temperature ?? 0.8,
      top_p: request.options?.topP ?? 1,
      frequency_penalty: request.options?.frequencyPenalty ?? 0,
      presence_penalty: request.options?.presencePenalty ?? 0,
    };
    if (request.options?.jsonMode) {
      body.response_format = { type: 'json_object' };
    }
    if (request.options?.stop) {
      body.stop = request.options.stop;
    }

    const res = await this.fetchWithRetry(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { ...this.buildHeaders(), Authorization: `Bearer ${this.config.apiKey}` },
      body: JSON.stringify(body),
    });

    if (!res) {
      this.onFailure();
      throw new Error(`OpenAI request failed after retries`);
    }
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      this.onFailure();
      throw new Error(`OpenAI API error ${res.status}: ${errBody}`);
    }

    const data = await res.json() as any;
    const content = data.choices?.[0]?.message?.content || '';
    const usage = data.usage || { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
    const modelInfo = this.models.find(m => m.name === model)!;
    const inputCost = (usage.prompt_tokens / 1000) * modelInfo.costPer1KInput;
    const outputCost = (usage.completion_tokens / 1000) * modelInfo.costPer1KOutput;

    this.onSuccess();
    return {
      content,
      provider: 'openai',
      model,
      usage: {
        inputTokens: usage.prompt_tokens,
        outputTokens: usage.completion_tokens,
        totalTokens: usage.total_tokens,
        cost: inputCost + outputCost,
      },
      latency: Date.now() - start,
      cached: false,
    };
  }
}
