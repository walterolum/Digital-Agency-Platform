import { Queue, Job } from 'bullmq';
import { config } from '../../config';
import { aiLogger } from '../monitoring/logger';
import { AIFeature, JobStatus } from '../types';

const connection = { url: config.redis.url };

export class AIJobQueue {
  private queue: Queue;
  private jobs: Map<string, { status: JobStatus; result?: unknown; error?: string; progress: number; createdAt: Date }> = new Map();

  constructor() {
    this.queue = new Queue('ai-jobs', { connection });
    aiLogger.info('AI Job Queue initialized');
  }

  async enqueue(params: {
    type: AIFeature;
    userId: string;
    generatorKey?: string;
    payload: Record<string, unknown>;
    options?: { priority?: number; delay?: number };
  }): Promise<string> {
    const job = await this.queue.add(
      params.type,
      {
        type: params.type,
        userId: params.userId,
        generatorKey: params.generatorKey,
        payload: params.payload,
      },
      { priority: params.options?.priority ?? 1, delay: params.options?.delay ?? 0 }
    );

    const jobId = job.id!;
    this.jobs.set(jobId, { status: 'queued', progress: 0, createdAt: new Date() });
    aiLogger.info('Job enqueued', { jobId, type: params.type, userId: params.userId });
    return jobId;
  }

  async getStatus(jobId: string): Promise<JobStatus | null> {
    const job = await this.queue.getJob(jobId);
    if (!job) return null;
    const state = await job.getState();
    const statusMap: Record<string, JobStatus> = {
      waiting: 'queued',
      delayed: 'queued',
      active: 'processing',
      completed: 'completed',
      failed: 'failed',
    };
    return statusMap[state] || 'queued';
  }

  async getJobDetails(jobId: string): Promise<{
    status: string;
    progress: number;
    result?: unknown;
    error?: string;
    createdAt: Date;
    processedAt?: Date;
    finishedAt?: Date;
  } | null> {
    const job = await this.queue.getJob(jobId);
    if (!job) return null;
    return {
      status: await job.getState(),
      progress: job.progress as number || 0,
      result: job.returnvalue,
      error: job.failedReason,
      createdAt: job.timestamp ? new Date(job.timestamp) : new Date(),
      processedAt: job.processedOn ? new Date(job.processedOn) : undefined,
      finishedAt: job.finishedOn ? new Date(job.finishedOn) : undefined,
    };
  }

  async cancelJob(jobId: string): Promise<boolean> {
    const job = await this.queue.getJob(jobId);
    if (!job) return false;
    await job.remove();
    return true;
  }

  async getQueueMetrics(): Promise<{ waiting: number; active: number; completed: number; failed: number; delayed: number }> {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      this.queue.getWaitingCount(),
      this.queue.getActiveCount(),
      this.queue.getCompletedCount(),
      this.queue.getFailedCount(),
      this.queue.getDelayedCount(),
    ]);
    return { waiting, active, completed, failed, delayed };
  }

  async close(): Promise<void> {
    await this.queue.close();
    aiLogger.info('AI Job Queue closed');
  }
}

export const aiJobQueue = new AIJobQueue();
