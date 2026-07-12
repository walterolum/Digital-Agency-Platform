import { aiLogger } from './monitoring/logger';
import { aiCache } from './cache/cache-manager';
import { promptManager } from './prompts/manager';
import { registerAllPrompts } from './prompts/templates';
import { aiRegistry } from './registry';
import { aiJobQueue, AIJobQueue } from './queue/job-queue';
import { startWorkers } from './queue/workers';
import { aiProviderFactory } from './providers/factory';

export async function initializeAIModule(): Promise<void> {
  aiLogger.info('=== AI Module Initialization ===');

  await aiRegistry.initialize();
  await aiCache.initialize();
  await promptManager.initialize();
  registerAllPrompts();

  aiLogger.info('Available providers:', {
    providers: aiProviderFactory.getAvailableProviders().map(p => p.name),
  });
  aiLogger.info('Available models:', {
    models: aiProviderFactory.getModels(),
  });
  aiLogger.info('Registered capabilities:', {
    capabilities: aiRegistry.listCapabilities().map(c => `${c.feature}:${c.name}`),
  });
  aiLogger.info('Registered services:', {
    services: aiRegistry.listServices().map(s => `${s.name} v${s.version}`),
  });

  startWorkers();

  aiLogger.info('=== AI Module Initialized ===');
}

export { aiLogger, aiCache, promptManager, aiRegistry, aiJobQueue, aiProviderFactory };
