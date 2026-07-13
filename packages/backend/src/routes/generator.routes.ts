import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { GENERATORS, GENERATOR_KEYS, IDesignState } from '@digital-agency/shared';
import { exportDesign } from '@digital-agency/generators';
import { handleGeneratorChat, getGeneratorInfo, orchestrateWorkflow, handleEnterpriseChat } from '../services/generator-ai';
import { generateAITemplate } from '../services/ai-template';

export const generatorRouter = Router();

generatorRouter.get('/', async (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: GENERATORS,
  });
});

generatorRouter.get('/:key', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const generator = GENERATORS.find((g) => g.key === req.params.key);
    if (!generator) {
      return res.status(404).json({
        success: false,
        error: { code: 'GENERATOR_NOT_FOUND', message: `Generator '${req.params.key}' not found` },
      });
    }
    res.json({ success: true, data: generator });
  } catch (error) {
    next(error);
  }
});

generatorRouter.get('/:key/templates', async (req: Request, res: Response) => {
  const templates = [
    { id: 'default', name: 'Default', thumbnail: '/templates/default.png', isPremium: false },
    { id: 'modern', name: 'Modern', thumbnail: '/templates/modern.png', isPremium: false },
    { id: 'classic', name: 'Classic', thumbnail: '/templates/classic.png', isPremium: false },
    { id: 'minimal', name: 'Minimal', thumbnail: '/templates/minimal.png', isPremium: false },
    { id: 'premium-1', name: 'Premium Dark', thumbnail: '/templates/premium-dark.png', isPremium: true },
    { id: 'premium-2', name: 'Premium Gold', thumbnail: '/templates/premium-gold.png', isPremium: true },
  ];

  res.json({ success: true, data: templates });
});

generatorRouter.get('/:key/fonts', async (_req: Request, res: Response) => {
  const fonts = [
    { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
    { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
    { family: 'Roboto', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
    { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
    { family: 'Montserrat', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
    { family: 'Open Sans', variants: ['regular', 'semi-bold', 'bold'], category: 'sans-serif' },
    { family: 'Lora', variants: ['regular', 'medium', 'bold'], category: 'serif' },
    { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    { family: 'Space Grotesk', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
  ];
  res.json({ success: true, data: fonts });
});

generatorRouter.get('/:key/colors', async (_req: Request, res: Response) => {
  const palettes = [
    { id: 'corporate', name: 'Corporate', colors: ['#1B3A5C', '#4A90D9', '#F5F7FA', '#333333', '#FFFFFF'] },
    { id: 'creative', name: 'Creative', colors: ['#6C3EB8', '#FF6B6B', '#FFE66D', '#2D3436', '#FFFFFF'] },
    { id: 'nature', name: 'Nature', colors: ['#2D6A4F', '#52B788', '#D8F3DC', '#1B4332', '#FFFFFF'] },
    { id: 'luxury', name: 'Luxury', colors: ['#1A1A2E', '#C9A84C', '#E8E0D5', '#16213E', '#FFFFFF'] },
    { id: 'minimal', name: 'Minimal', colors: ['#1E1E1E', '#6B7280', '#F3F4F6', '#111827', '#FFFFFF'] },
    { id: 'vibrant', name: 'Vibrant', colors: ['#FF3366', '#FF9933', '#33CC99', '#6633FF', '#FFFFFF'] },
    { id: 'ocean', name: 'Ocean', colors: ['#0077B6', '#00B4D8', '#CAF0F8', '#023E8A', '#FFFFFF'] },
    { id: 'sunset', name: 'Sunset', colors: ['#FF6B35', '#F7C59F', '#EFEFD0', '#004E89', '#FFFFFF'] },
  ];
  res.json({ success: true, data: palettes });
});

generatorRouter.post('/:key/export', authenticate as any, async (req: Request, res: Response) => {
  const authReq = req as AuthRequest;
  try {
    const { designState, format } = req.body;
    if (!designState || !format) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_PARAMS', message: 'designState and format are required' },
      });
    }

    const supportedFormats = ['svg', 'png', 'jpg', 'pdf', 'docx'];
    if (!supportedFormats.includes(format)) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_FORMAT', message: `Format must be one of: ${supportedFormats.join(', ')}` },
      });
    }

    const buffer = await exportDesign(designState as IDesignState, format);

    const mimeTypes: Record<string, string> = {
      svg: 'image/svg+xml',
      png: 'image/png',
      jpg: 'image/jpeg',
      pdf: 'application/pdf',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };

    res.set({
      'Content-Type': mimeTypes[format] || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${designState.generatorKey || 'design'}.${format}"`,
      'Content-Length': buffer.length.toString(),
    });
    res.send(buffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: 'EXPORT_FAILED', message: `Export failed: ${(error as Error).message}` },
    });
  }
});

generatorRouter.get('/:key/info', async (req: Request, res: Response) => {
  const info = getGeneratorInfo(req.params.key);
  if (!info.generator) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Generator not found' } });
  }
  res.json({ success: true, data: info });
});

generatorRouter.post('/:key/ai-generate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, style, layoutType, palette, model } = req.body;
    const key = req.params.key;

    const gen = GENERATORS.find(g => g.key === key);
    if (!gen) {
      return res.status(404).json({
        success: false,
        error: { code: 'GENERATOR_NOT_FOUND', message: `Generator '${key}' not found` },
      });
    }

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Prompt is required' },
      });
    }

    const result = await generateAITemplate(key, prompt, { style, layoutType, palette, model });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

generatorRouter.post('/:key/chat', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { messages, sessionData } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_INPUT', message: 'messages array is required' } });
    }
    const response = await handleGeneratorChat(req.params.key, messages, sessionData || {});
    res.json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
});

generatorRouter.post('/orchestrate', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { request } = req.body;
    if (!request || typeof request !== 'string') {
      return res.status(400).json({ success: false, error: { code: 'INVALID_INPUT', message: 'request string is required' } });
    }
    const plan = await orchestrateWorkflow(request);
    res.json({ success: true, data: plan });
  } catch (error) {
    next(error);
  }
});

generatorRouter.post('/enterprise/:module/chat', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, error: { code: 'INVALID_INPUT', message: 'messages array is required' } });
    }
    const response = await handleEnterpriseChat(req.params.module, messages);
    res.json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
});
