import { aiProviderFactory } from '../providers/factory';
import { aiMetrics } from '../monitoring/metrics';
import { aiLogger } from '../monitoring/logger';
import { promptManager } from '../prompts/manager';
import { aiRegistry } from '../registry';

export interface ChatInput {
  message: string;
  history: { role: 'user' | 'assistant'; content: string }[];
  generatorName?: string;
  generatorKey?: string;
  collectedData?: Record<string, unknown>;
  designState?: unknown;
}

export async function handleChat(input: ChatInput): Promise<{
  reply: string;
  provider: string;
  model: string;
}> {
  const start = Date.now();

  const historyStr = input.history.map(h => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join('\n');

  const compiled = promptManager.compile('generator-chat', {
    generatorName: input.generatorName || 'General',
    collectedData: JSON.stringify(input.collectedData || {}),
    history: historyStr,
    designState: JSON.stringify(input.designState || {}),
    userMessage: input.message,
  });

  if (!compiled) throw new Error('Chat prompt not found');

  try {
    const result = await aiProviderFactory.completeWithFallback(
      { systemPrompt: compiled.systemPrompt, userPrompt: compiled.userPrompt },
      'openai'
    );

    aiMetrics.recordSuccess({
      provider: result.provider,
      feature: 'chat',
      latency: Date.now() - start,
      tokens: result.usage?.totalTokens,
      cost: result.usage?.cost,
      cached: false,
    });

    return { reply: result.content, provider: result.provider, model: result.model };
  } catch (err) {
    aiMetrics.recordFailure({ feature: 'chat', errorType: err instanceof Error ? err.name : 'Unknown' });
    aiLogger.error('Chat failed', { error: String(err) });
    throw err;
  }
}

export interface DesignAssistanceInput {
  generatorName: string;
  colors: string;
  fonts: string;
  elementCount: number;
  width: number;
  height: number;
  userRequest: string;
}

export async function getDesignAssistance(input: DesignAssistanceInput): Promise<string> {
  const start = Date.now();

  const compiled = promptManager.compile('design-assistance', {
    generatorName: input.generatorName,
    colors: input.colors,
    fonts: input.fonts,
    elementCount: String(input.elementCount),
    width: String(input.width),
    height: String(input.height),
    userRequest: input.userRequest,
  });

  if (!compiled) throw new Error('Design assistance prompt not found');

  try {
    const result = await aiProviderFactory.completeWithFallback(
      { systemPrompt: compiled.systemPrompt, userPrompt: compiled.userPrompt }
    );

    aiMetrics.recordSuccess({
      provider: result.provider,
      feature: 'design-assistance',
      latency: Date.now() - start,
      tokens: result.usage?.totalTokens,
      cached: false,
    });

    return result.content;
  } catch (err) {
    aiMetrics.recordFailure({ feature: 'design-assistance', errorType: err instanceof Error ? err.name : 'Unknown' });
    aiLogger.error('Design assistance failed', { error: String(err) });
    throw err;
  }
}

aiRegistry.registerCapability({
  name: 'chat',
  description: 'Handle conversational AI interactions',
  feature: 'chat',
  handler: async (context) => {
    const result = await handleChat({
      message: context.prompt,
      history: (context.options?.history as any[]) || [],
      generatorName: context.options?.generatorName as string,
      generatorKey: context.generatorKey,
      collectedData: context.options?.collectedData as Record<string, unknown>,
      designState: context.options?.designState,
    });
    return result.reply;
  },
});

aiRegistry.registerCapability({
  name: 'design-assistance',
  description: 'Provide design recommendations and analysis',
  feature: 'design-assistance',
  handler: async (context) => {
    return getDesignAssistance({
      generatorName: context.generatorKey || 'template',
      colors: (context.options?.colors as string) || 'Default',
      fonts: (context.options?.fonts as string) || 'Default',
      elementCount: (context.options?.elementCount as number) || 0,
      width: (context.options?.width as number) || 800,
      height: (context.options?.height as number) || 600,
      userRequest: context.prompt,
    });
  },
});
