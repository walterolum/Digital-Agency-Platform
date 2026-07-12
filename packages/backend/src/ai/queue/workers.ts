import { Worker, Job } from 'bullmq';
import { config } from '../../config';
import { aiLogger } from '../monitoring/logger';
import { aiMetrics } from '../monitoring/metrics';
import { AIFeature, AIProviderName } from '../types';

const connection = { url: config.redis.url };

async function processJob(job: Job): Promise<unknown> {
  const { type, userId, generatorKey, payload } = job.data as {
    type: AIFeature;
    userId: string;
    generatorKey?: string;
    payload: Record<string, unknown>;
  };

  aiLogger.info('Processing job', { jobId: job.id, type, userId });

  switch (type) {
    case 'template-generation': {
      const { generateAITemplate } = require('../../services/ai-template');
      const result = await generateAITemplate(generatorKey || payload.key as string, payload.prompt as string, {
        style: payload.style as string,
        layoutType: payload.layoutType as string,
      });
      return result;
    }

    case 'content-generation': {
      const { aiProviderFactory } = require('../providers/factory');
      const result = await aiProviderFactory.completeWithFallback({
        systemPrompt: payload.systemPrompt as string || 'You are a professional content writer.',
        userPrompt: payload.prompt as string,
        options: { temperature: 0.8, maxTokens: 2000 },
      });
      return result;
    }

    default:
      throw new Error(`Unknown job type: ${type}`);
  }
}

export function startWorkers(): void {
  const worker = new Worker('ai-jobs', async (job: Job) => {
    const start = Date.now();
    try {
      const result = await processJob(job);
      aiMetrics.recordSuccess({
        provider: 'bullmq' as AIProviderName,
        feature: job.data.type as AIFeature,
        latency: Date.now() - start,
        cached: false,
      });
      return result;
    } catch (err) {
      aiMetrics.recordFailure({
        feature: job.data.type as AIFeature,
        errorType: err instanceof Error ? err.name : 'Unknown',
      });
      throw err;
    }
  }, { connection, concurrency: 5 });

  worker.on('completed', (job: Job) => {
    aiLogger.info('Job completed', { jobId: job.id, type: job.data.type });
  });

  worker.on('failed', (job: Job | undefined, err: Error) => {
    aiLogger.error('Job failed', { jobId: job?.id, error: err.message });
  });

  aiLogger.info('AI Job Workers started (concurrency: 5)');
}
