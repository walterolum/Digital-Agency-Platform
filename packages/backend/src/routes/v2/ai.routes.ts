import { Router, Response, NextFunction } from 'express';
import { authenticate as authMiddleware, optionalAuth as optionalAuthMiddleware } from '../../middleware/authenticate';
import { aiRateLimit } from '../../ai/midware/rate-limit';
import { requireAIFeature } from '../../ai/midware/rbac';
import { aiAuditLog } from '../../ai/midware/audit';
import { aiProviderFactory } from '../../ai/providers/factory';
import { aiJobQueue } from '../../ai/queue/job-queue';
import { aiCache } from '../../ai/cache/cache-manager';
import { promptManager } from '../../ai/prompts/manager';
import { aiRegistry } from '../../ai/registry';
import { aiMetrics } from '../../ai/monitoring/metrics';
import { generateTemplate } from '../../ai/services/template-generator';
import { generateContent, improveContent } from '../../ai/services/content-generator';
import { handleChat, getDesignAssistance } from '../../ai/services/chat.service';
import { AppError } from '../../middleware/error-handler';

const router = Router();
const authenticate = authMiddleware as any;
const optionalAuth = optionalAuthMiddleware as any;

function asyncHandler(fn: (req: any, res: Response, next: NextFunction) => Promise<void>) {
  return (req: any, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

router.get('/providers', authenticate, asyncHandler(async (req: any, res: Response) => {
  const providers = aiProviderFactory.getModels();
  res.json({ success: true, data: { providers, defaultModel: 'gpt-4o' } });
}));

router.post('/generate', authenticate, aiRateLimit, requireAIFeature('template-generation'), aiAuditLog('generate'), asyncHandler(async (req: any, res: Response) => {
  const { generatorKey, prompt, style, layoutType, palette, model } = req.body;
  if (!prompt || !generatorKey) throw new AppError(400, 'prompt and generatorKey are required', 'VALIDATION_ERROR');
  const result = await generateTemplate(generatorKey, prompt, { style, layoutType, palette: palette ? [palette] : undefined, model });
  res.json({ success: true, data: result });
}));

router.post('/generate/async', authenticate, aiRateLimit, requireAIFeature('template-generation'), aiAuditLog('generate-async'), asyncHandler(async (req: any, res: Response) => {
  const { generatorKey, prompt, style, layoutType } = req.body;
  if (!prompt || !generatorKey) throw new AppError(400, 'prompt and generatorKey are required', 'VALIDATION_ERROR');
  const jobId = await aiJobQueue.enqueue({
    type: 'template-generation',
    userId: req.user.id,
    generatorKey,
    payload: { key: generatorKey, prompt, style, layoutType },
  });
  res.status(202).json({ success: true, data: { jobId, status: 'queued' } });
}));

router.post('/generate/content', authenticate, aiRateLimit, requireAIFeature('content-generation'), aiAuditLog('generate-content'), asyncHandler(async (req: any, res: Response) => {
  const { generatorName, industry, tone, audience, focus, length } = req.body;
  const content = await generateContent({ generatorName: generatorName || 'template', industry: industry || 'General', tone: tone || 'Professional', audience: audience || 'General', focus: focus || req.body.prompt || '', length: length || 'Medium' });
  res.json({ success: true, data: { content } });
}));

router.post('/improve/content', authenticate, aiRateLimit, requireAIFeature('content-improvement'), aiAuditLog('improve-content'), asyncHandler(async (req: any, res: Response) => {
  const { content, direction, tone, instructions } = req.body;
  if (!content) throw new AppError(400, 'content is required', 'VALIDATION_ERROR');
  const improved = await improveContent({ content, direction: direction || 'Improve clarity and impact', tone: tone || 'Professional', instructions: instructions || '' });
  res.json({ success: true, data: { improved } });
}));

router.post('/chat', optionalAuth, aiRateLimit, aiAuditLog('chat'), asyncHandler(async (req: any, res: Response) => {
  const { message, history, generatorName, generatorKey, collectedData, designState } = req.body;
  if (!message) throw new AppError(400, 'message is required', 'VALIDATION_ERROR');
  const result = await handleChat({ message, history: history || [], generatorName, generatorKey, collectedData, designState });
  res.json({ success: true, data: result });
}));

router.post('/design-assistance', authenticate, aiRateLimit, requireAIFeature('design-assistance'), aiAuditLog('design-assistance'), asyncHandler(async (req: any, res: Response) => {
  const { generatorName, colors, fonts, elementCount, width, height, userRequest } = req.body;
  const advice = await getDesignAssistance({ generatorName: generatorName || 'template', colors: colors || '', fonts: fonts || '', elementCount: elementCount || 0, width: width || 800, height: height || 600, userRequest: userRequest || req.body.prompt || '' });
  res.json({ success: true, data: { advice } });
}));

router.get('/capabilities', authenticate, asyncHandler(async (req: any, res: Response) => {
  const capabilities = aiRegistry.listCapabilities().map((c: any) => ({ name: c.name, description: c.description, feature: c.feature }));
  res.json({ success: true, data: { capabilities } });
}));

router.post('/capabilities/:feature/:name', authenticate, aiRateLimit, asyncHandler(async (req: any, res: Response) => {
  const { feature, name } = req.params;
  const { prompt, options } = req.body;
  const result = await aiRegistry.executeCapability(feature, name, {
    userId: req.user.id,
    userRole: req.user.role,
    generatorKey: req.body.generatorKey,
    prompt: prompt || '',
    options,
  });
  res.json({ success: true, data: result });
}));

router.get('/prompts', authenticate, asyncHandler(async (req: any, res: Response) => {
  const prompts = promptManager.list();
  res.json({ success: true, data: { prompts } });
}));

router.get('/jobs/:jobId', authenticate, asyncHandler(async (req: any, res: Response) => {
  const details = await aiJobQueue.getJobDetails(req.params.jobId);
  if (!details) throw new AppError(404, 'Job not found', 'JOB_NOT_FOUND');
  res.json({ success: true, data: details });
}));

router.get('/jobs', authenticate, asyncHandler(async (req: any, res: Response) => {
  const metrics = await aiJobQueue.getQueueMetrics();
  res.json({ success: true, data: metrics });
}));

router.delete('/jobs/:jobId', authenticate, asyncHandler(async (req: any, res: Response) => {
  const cancelled = await aiJobQueue.cancelJob(req.params.jobId);
  if (!cancelled) throw new AppError(404, 'Job not found', 'JOB_NOT_FOUND');
  res.json({ success: true, data: { cancelled: true } });
}));

router.get('/metrics', authenticate, asyncHandler(async (req: any, res: Response) => {
  const metrics = aiMetrics.getMetrics();
  res.json({ success: true, data: metrics });
}));

router.get('/cache/status', authenticate, asyncHandler(async (req: any, res: Response) => {
  res.json({ success: true, data: { size: aiCache.size } });
}));

router.delete('/cache', authenticate, asyncHandler(async (req: any, res: Response) => {
  await aiCache.clear();
  res.json({ success: true, data: { cleared: true } });
}));

router.get('/health', asyncHandler(async (req: any, res: Response) => {
  const providerCount = aiProviderFactory.getAvailableProviders().length;
  res.json({
    success: true,
    data: {
      status: providerCount > 0 ? 'healthy' : 'degraded',
      providers: providerCount,
      capabilities: aiRegistry.listCapabilities().length,
      jobQueue: await aiJobQueue.getQueueMetrics(),
    },
  });
}));

export const aiV2Router = router;
