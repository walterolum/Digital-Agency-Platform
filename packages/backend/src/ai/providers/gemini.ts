import { AIProvider } from './base';
import { AIProviderName, AIModel, AIResult, AICompletionRequest } from '../types';
import { config } from '../../config';

const MODELS: AIModel[] = [
  { name: 'gemini-1.5-pro', provider: 'gemini', maxTokens: 8192, costPer1KInput: 0.0025, costPer1KOutput: 0.01, supportsJson: true, supportsStreaming: true },
  { name: 'gemini-1.5-flash', provider: 'gemini', maxTokens: 8192, costPer1KInput: 0.00015, costPer1KOutput: 0.0006, supportsJson: true, supportsStreaming: true },
];

export class GeminiProvider extends AIProvider {
  constructor() {
    super('gemini', MODELS, {
      apiKey: config.ai.geminiKey,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
      timeout: 30000,
      maxRetries: 2,
      circuitBreakerThreshold: 5,
      circuitBreakerResetTimeout: 30000,
    });
  }

  async complete(request: AICompletionRequest): Promise<AIResult> {
    const start = Date.now();
    const modelName = 'gemini-1.5-pro';

    const body: Record<string, unknown> = {
      systemInstruction: { parts: [{ text: request.systemPrompt }] },
      contents: [{ parts: [{ text: request.userPrompt }] }],
      generationConfig: {
        temperature: request.options?.temperature ?? 0.8,
        maxOutputTokens: request.options?.maxTokens ?? 4000,
        topP: request.options?.topP ?? 1,
      },
    };

    const url = `${this.config.baseUrl}/models/${modelName}:generateContent?key=${this.config.apiKey}`;
    const res = await this.fetchWithRetry(url, {
      method: 'POST',
      headers: this.buildHeaders(),
      body: JSON.stringify(body),
    });

    if (!res) {
      this.onFailure();
      throw new Error(`Gemini request failed after retries`);
    }
    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      this.onFailure();
      throw new Error(`Gemini API error ${res.status}: ${errBody}`);
    }

    const data = await res.json() as any;
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const usage = data.usageMetadata || { promptTokenCount: 0, candidatesTokenCount: 0, totalTokenCount: 0 };
    const modelInfo = this.models.find(m => m.name === modelName)!;
    const inputCost = ((usage.promptTokenCount || 0) / 1000) * modelInfo.costPer1KInput;
    const outputCost = ((usage.candidatesTokenCount || 0) / 1000) * modelInfo.costPer1KOutput;

    this.onSuccess();
    return {
      content,
      provider: 'gemini',
      model: modelName,
      usage: {
        inputTokens: usage.promptTokenCount || 0,
        outputTokens: usage.candidatesTokenCount || 0,
        totalTokens: usage.totalTokenCount || 0,
        cost: inputCost + outputCost,
      },
      latency: Date.now() - start,
      cached: false,
    };
  }
}
