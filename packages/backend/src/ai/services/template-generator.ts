import { IAITemplateResponse } from '@digital-agency/shared';
import { AIFeature, AIProviderName } from '../types';
import { aiProviderFactory } from '../providers/factory';
import { aiCache } from '../cache/cache-manager';
import { aiMetrics } from '../monitoring/metrics';
import { aiLogger } from '../monitoring/logger';
import { promptManager } from '../prompts/manager';
import { aiRegistry } from '../registry';

export async function generateTemplate(
  key: string,
  prompt: string,
  options: { style?: string; layoutType?: string; palette?: string[]; model?: string; preferredProvider?: string } = {}
): Promise<IAITemplateResponse> {
  const start = Date.now();

  const cacheKey = `template:${key}:${prompt}:${JSON.stringify(options)}`;
  const cached = await aiCache.get<IAITemplateResponse>(cacheKey);
  if (cached) {
    aiMetrics.recordSuccess({ provider: 'cache' as AIProviderName, feature: 'template-generation', latency: 0, cached: true });
    return cached;
  }

  const compiled = promptManager.compile('template-generation', {
    generatorName: key.replace(/-/g, ' '),
    style: options.style ? ` in ${options.style} style` : '',
    width: '800',
    height: '600',
    additionalPrompt: prompt,
    fonts: 'Inter, Poppins, Playfair Display, Montserrat, Roboto, Open Sans',
  });
  if (!compiled) throw new Error('Template generation prompt not found');

  try {
    const result = await aiProviderFactory.completeWithFallback(
      { systemPrompt: compiled.systemPrompt, userPrompt: compiled.userPrompt },
      options.preferredProvider as any
    );

    const parsed = JSON.parse(result.content);
    const response: IAITemplateResponse = parsed.designState
      ? { designState: parsed.designState, name: parsed.name || 'AI Template', description: parsed.description || '', style: parsed.style || 'modern', provider: result.provider, model: result.model }
      : { designState: parsed, name: 'AI Template', description: 'Generated template', style: options.style || 'modern', provider: result.provider, model: result.model };

    await aiCache.set(cacheKey, response, 600);
    aiMetrics.recordSuccess({ provider: result.provider, feature: 'template-generation', latency: Date.now() - start, tokens: result.usage?.totalTokens, cost: result.usage?.cost, cached: false });
    return response;
  } catch (err) {
    aiMetrics.recordFailure({ feature: 'template-generation', errorType: err instanceof Error ? err.name : 'Unknown' });
    aiLogger.error('Template generation failed', { key, error: String(err) });
    throw err;
  }
}

aiRegistry.registerCapability({
  name: 'generate-template',
  description: 'Generate a complete design template using AI',
  feature: 'template-generation',
  handler: async (context) => {
    return generateTemplate(
      context.generatorKey || 'business-card',
      context.prompt,
      context.options as any
    );
  },
});
