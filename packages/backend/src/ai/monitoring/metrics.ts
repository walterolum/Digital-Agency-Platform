import { aiLogger } from './logger';
import { AIMetrics, AIProviderName, AIFeature } from '../types';

class AIMetricsCollector {
  private metrics: AIMetrics = this.fresh();

  private fresh(): AIMetrics {
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      cachedRequests: 0,
      averageLatency: 0,
      totalCost: 0,
      totalTokens: 0,
      requestsByProvider: {},
      requestsByFeature: {},
      errorsByType: {},
    };
  }

  recordSuccess(params: {
    provider: AIProviderName;
    feature?: AIFeature;
    latency: number;
    tokens?: number;
    cost?: number;
    cached: boolean;
  }): void {
    this.metrics.totalRequests++;
    this.metrics.successfulRequests++;
    if (params.cached) this.metrics.cachedRequests++;
    this.metrics.averageLatency = (this.metrics.averageLatency * (this.metrics.totalRequests - 1) + params.latency) / this.metrics.totalRequests;
    this.metrics.totalCost += params.cost || 0;
    this.metrics.totalTokens += params.tokens || 0;

    this.metrics.requestsByProvider[params.provider] = (this.metrics.requestsByProvider[params.provider] || 0) + 1;
    if (params.feature) {
      this.metrics.requestsByFeature[params.feature] = (this.metrics.requestsByFeature[params.feature] || 0) + 1;
    }
  }

  recordFailure(params: { provider?: AIProviderName; feature?: AIFeature; errorType: string }): void {
    this.metrics.totalRequests++;
    this.metrics.failedRequests++;
    if (params.provider) {
      this.metrics.requestsByProvider[params.provider] = (this.metrics.requestsByProvider[params.provider] || 0) + 1;
    }
    this.metrics.errorsByType[params.errorType] = (this.metrics.errorsByType[params.errorType] || 0) + 1;
  }

  getMetrics(): AIMetrics {
    return { ...this.metrics };
  }

  reset(): void {
    this.metrics = this.fresh();
    aiLogger.info('Metrics reset');
  }

  getSummary(): string {
    const m = this.metrics;
    return [
      `AI Metrics Summary:`,
      `  Total Requests: ${m.totalRequests}`,
      `  Successful: ${m.successfulRequests} (${m.totalRequests > 0 ? ((m.successfulRequests / m.totalRequests) * 100).toFixed(1) : 0}%)`,
      `  Failed: ${m.failedRequests}`,
      `  Cached: ${m.cachedRequests}`,
      `  Avg Latency: ${m.averageLatency.toFixed(0)}ms`,
      `  Total Cost: $${m.totalCost.toFixed(4)}`,
      `  Total Tokens: ${m.totalTokens.toLocaleString()}`,
      `  By Provider: ${JSON.stringify(m.requestsByProvider)}`,
      `  By Feature: ${JSON.stringify(m.requestsByFeature)}`,
    ].join('\n');
  }
}

export const aiMetrics = new AIMetricsCollector();
