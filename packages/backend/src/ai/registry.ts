import { AIProviderName, AIFeature, CapabilityHandler, CapabilityContext, AIServiceManifest, CompletionOptions } from './types';
import { aiProviderFactory } from './providers/factory';
import { aiCache } from './cache/cache-manager';
import { aiLogger } from './monitoring/logger';

class AIRegistry {
  private capabilities: Map<string, CapabilityHandler> = new Map();
  private serviceManifests: Map<string, AIServiceManifest> = new Map();
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    aiLogger.info('AI Registry initializing');
    this.initialized = true;
  }

  registerCapability(handler: CapabilityHandler): void {
    const key = `${handler.feature}:${handler.name}`;
    this.capabilities.set(key, handler);
    aiLogger.debug('Registered AI capability', { key, feature: handler.feature, name: handler.name });
  }

  registerService(manifest: AIServiceManifest): void {
    this.serviceManifests.set(manifest.name, manifest);
    aiLogger.debug('Registered AI service', { name: manifest.name, version: manifest.version });
  }

  getCapability(feature: AIFeature, name: string): CapabilityHandler | undefined {
    return this.capabilities.get(`${feature}:${name}`);
  }

  getCapabilitiesByFeature(feature: AIFeature): CapabilityHandler[] {
    return Array.from(this.capabilities.values()).filter(c => c.feature === feature);
  }

  getService(name: string): AIServiceManifest | undefined {
    return this.serviceManifests.get(name);
  }

  listServices(): AIServiceManifest[] {
    return Array.from(this.serviceManifests.values());
  }

  listCapabilities(): CapabilityHandler[] {
    return Array.from(this.capabilities.values());
  }

  async executeCapability(
    feature: AIFeature,
    name: string,
    context: CapabilityContext
  ): Promise<unknown> {
    const handler = this.getCapability(feature, name);
    if (!handler) {
      throw new Error(`Capability '${feature}:${name}' not found`);
    }

    const cacheKey = `capability:${feature}:${name}:${JSON.stringify(context)}`;
    const cached = await aiCache.get(cacheKey);
    if (cached !== null) return cached;

    const start = Date.now();
    try {
      const result = await handler.handler(context);
      await aiCache.set(cacheKey, JSON.stringify(result), 300);
      aiLogger.info('Capability executed', { feature, name, latency: Date.now() - start });
      return result;
    } catch (err) {
      aiLogger.error('Capability execution failed', { feature, name, error: String(err) });
      throw err;
    }
  }
}

export const aiRegistry = new AIRegistry();
