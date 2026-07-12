import { AIProviderName, AIModel, AIResult, CompletionOptions, AICompletionRequest, CircuitState, ProviderConfig } from '../types';

export abstract class AIProvider {
  readonly name: AIProviderName;
  readonly models: AIModel[];
  protected config: ProviderConfig;

  private _circuitState: CircuitState = 'closed';
  private _failureCount = 0;
  private _lastFailureTime = 0;
  private _halfOpenAttempts = 0;

  constructor(name: AIProviderName, models: AIModel[], config: ProviderConfig) {
    this.name = name;
    this.models = models;
    this.config = config;
  }

  get circuitState(): CircuitState {
    return this._circuitState;
  }

  get isAvailable(): boolean {
    if (this._circuitState === 'open') {
      const elapsed = Date.now() - this._lastFailureTime;
      if (elapsed >= (this.config.circuitBreakerResetTimeout || 30000)) {
        this._circuitState = 'half-open';
        this._halfOpenAttempts = 0;
      }
    }
    if (this._circuitState === 'half-open' && this._halfOpenAttempts >= 1) {
      return false;
    }
    return this._circuitState !== 'open' && !!this.config.apiKey;
  }

  protected onSuccess(): void {
    this._circuitState = 'closed';
    this._failureCount = 0;
    this._halfOpenAttempts = 0;
  }

  protected onFailure(): void {
    this._failureCount++;
    this._lastFailureTime = Date.now();
    const threshold = this.config.circuitBreakerThreshold || 5;
    if (this._failureCount >= threshold) {
      this._circuitState = 'open';
    }
    if (this._circuitState === 'half-open') {
      this._halfOpenAttempts++;
      if (this._halfOpenAttempts >= 1) {
        this._circuitState = 'open';
      }
    }
  }

  abstract complete(request: AICompletionRequest): Promise<AIResult>;

  protected buildHeaders(): Record<string, string> {
    return { 'Content-Type': 'application/json' };
  }

  protected async fetchWithRetry(url: string, options: RequestInit, retries?: number): Promise<Response | null> {
    const maxRetries = retries ?? this.config.maxRetries ?? 2;
    for (let i = 0; i <= maxRetries; i++) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), this.config.timeout || 30000);
        const res = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(timeout);
        return res;
      } catch (err) {
        if (i === maxRetries) return null;
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
      }
    }
    return null;
  }
}
