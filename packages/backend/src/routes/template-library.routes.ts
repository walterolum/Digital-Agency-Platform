import { Router, Response, NextFunction } from 'express';
import { authenticate as authMiddleware, optionalAuth as optionalAuthMiddleware } from '../middleware/authenticate';

const authenticate = authMiddleware as any;
const optionalAuth = optionalAuthMiddleware as any;
import { AppError } from '../middleware/error-handler';
import {
  generatePremiumTemplate,
  generateTemplatesForGenerator,
  generateAllTemplates,
  getTemplateStyles,
  personalizeTemplate,
  searchTemplates,
  PremiumTemplate,
} from '../services/template-library';
import { aiProviderFactory } from '../ai/providers/factory';
import { aiMetrics } from '../ai/monitoring/metrics';
import { aiLogger } from '../ai/monitoring/logger';
import { generateAITemplate } from '../services/ai-template';

const router = Router();

function asyncHandler(fn: (req: any, res: Response, next: NextFunction) => Promise<any>) {
  return (req: any, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

router.get('/', authenticate, asyncHandler(async (req: any, res: Response) => {
  const { generatorKey, style, query, limit } = req.query as any;
  const templates = searchTemplates(query, { style, generatorKey }, parseInt(limit) || 50);
  res.json({ success: true, data: templates, meta: { total: templates.length, styles: getTemplateStyles().length } });
}));

router.get('/styles', asyncHandler(async (_req: any, res: Response) => {
  const styles = getTemplateStyles();
  res.json({ success: true, data: styles });
}));

router.get('/:generatorKey', authenticate, asyncHandler(async (req: any, res: Response) => {
  const { generatorKey } = req.params;
  const { style } = req.query as any;
  if (style) {
    const template = generatePremiumTemplate(generatorKey, style);
    return res.json({ success: true, data: template });
  }
  const templates = generateTemplatesForGenerator(generatorKey);
  res.json({ success: true, data: templates });
}));

router.post('/:generatorKey/personalize', authenticate, asyncHandler(async (req: any, res: Response) => {
  const { generatorKey } = req.params;
  const { designState, colors, fonts, style } = req.body;
  if (!designState) throw new AppError(400, 'designState is required', 'VALIDATION_ERROR');
  const personalized = personalizeTemplate(designState, { colors, fonts, style });
  res.json({ success: true, data: personalized });
}));

router.post('/:generatorKey/ai-variation', authenticate, asyncHandler(async (req: any, res: Response) => {
  const { generatorKey } = req.params;
  const { style, prompt } = req.body;

  const start = Date.now();
  const result = await generateAITemplate(generatorKey, prompt || `Create a ${style || 'modern'} variation`, { style });
  aiMetrics.recordSuccess({
    provider: result.provider as any,
    feature: 'template-generation',
    latency: Date.now() - start,
    cached: false,
  });

  res.json({ success: true, data: result });
}));

router.post('/:generatorKey/apply-style', authenticate, asyncHandler(async (req: any, res: Response) => {
  const { generatorKey } = req.params;
  const { style, designState } = req.body;
  if (!designState || !style) throw new AppError(400, 'designState and style are required', 'VALIDATION_ERROR');
  const personalized = personalizeTemplate(designState, { style });
  res.json({ success: true, data: personalized });
}));

router.post('/ai-generate', authenticate, asyncHandler(async (req: any, res: Response) => {
  const { generatorKey, prompt, style, layoutType } = req.body;
  if (!generatorKey) throw new AppError(400, 'generatorKey is required', 'VALIDATION_ERROR');
  const result = await generateAITemplate(generatorKey, prompt || '', { style, layoutType });
  res.json({ success: true, data: result });
}));

export const templateLibraryRouter = router;
