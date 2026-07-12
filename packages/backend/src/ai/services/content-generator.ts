import { AIProviderName, AIFeature } from '../types';
import { aiProviderFactory } from '../providers/factory';
import { aiCache } from '../cache/cache-manager';
import { aiMetrics } from '../monitoring/metrics';
import { aiLogger } from '../monitoring/logger';
import { promptManager } from '../prompts/manager';
import { aiRegistry } from '../registry';

export interface ContentGeneratorInput {
  generatorName: string;
  industry: string;
  tone: string;
  audience: string;
  focus: string;
  length: string;
}

export async function generateContent(input: ContentGeneratorInput): Promise<string> {
  const start = Date.now();
  const cacheKey = `content:${JSON.stringify(input)}`;
  const cached = await aiCache.get<string>(cacheKey);
  if (cached) {
    aiMetrics.recordSuccess({ provider: 'cache' as AIProviderName, feature: 'content-generation', latency: 0, cached: true });
    return cached;
  }

  const vars: Record<string, string> = {
    generatorName: input.generatorName,
    industry: input.industry,
    tone: input.tone,
    audience: input.audience,
    focus: input.focus,
    length: input.length,
  };
  const compiled = promptManager.compile('content-generation', vars);
  if (!compiled) throw new Error('Content generation prompt not found');

  try {
    const result = await aiProviderFactory.completeWithFallback(
      { systemPrompt: compiled.systemPrompt, userPrompt: compiled.userPrompt },
      'openai'
    );

    await aiCache.set(cacheKey, result.content, 600);
    aiMetrics.recordSuccess({ provider: result.provider, feature: 'content-generation', latency: Date.now() - start, tokens: result.usage?.totalTokens, cost: result.usage?.cost, cached: false });
    return result.content;
  } catch (err) {
    aiMetrics.recordFailure({ feature: 'content-generation', errorType: err instanceof Error ? err.name : 'Unknown' });
    aiLogger.error('Content generation failed', { error: String(err) });
    throw err;
  }
}

export interface ContentImprovementInput {
  content: string;
  direction: string;
  tone: string;
  instructions: string;
}

export async function improveContent(input: ContentImprovementInput): Promise<string> {
  const start = Date.now();

  const vars: Record<string, string> = {
    content: input.content,
    direction: input.direction,
    tone: input.tone,
    instructions: input.instructions,
  };
  const compiled = promptManager.compile('content-improvement', vars);
  if (!compiled) throw new Error('Content improvement prompt not found');

  try {
    const result = await aiProviderFactory.completeWithFallback(
      { systemPrompt: compiled.systemPrompt, userPrompt: compiled.userPrompt }
    );
    aiMetrics.recordSuccess({ provider: result.provider, feature: 'content-generation', latency: Date.now() - start, tokens: result.usage?.totalTokens, cached: false });
    return result.content;
  } catch (err) {
    aiMetrics.recordFailure({ feature: 'content-generation', errorType: err instanceof Error ? err.name : 'Unknown' });
    aiLogger.error('Content improvement failed', { error: String(err) });
    throw err;
  }
}

aiRegistry.registerCapability({
  name: 'generate-content',
  description: 'Generate professional content for any design',
  feature: 'content-generation',
  handler: async (context) => {
    return generateContent({
      generatorName: context.generatorKey || 'template',
      industry: (context.options?.industry as string) || 'General',
      tone: (context.options?.tone as string) || 'Professional',
      audience: (context.options?.audience as string) || 'General',
      focus: context.prompt,
      length: (context.options?.length as string) || 'Medium',
    });
  },
});

aiRegistry.registerCapability({
  name: 'improve-content',
  description: 'Improve existing content with AI editing',
  feature: 'content-generation',
  handler: async (context) => {
    return improveContent({
      content: context.prompt,
      direction: (context.options?.direction as string) || 'Improve clarity and impact',
      tone: (context.options?.tone as string) || 'Professional',
      instructions: (context.options?.instructions as string) || '',
    });
  },
});
