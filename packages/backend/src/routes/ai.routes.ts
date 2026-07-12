import { Router, Request, Response, NextFunction } from 'express';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { generateWithAiSchema } from '@digital-agency/shared';
import { config } from '../config';

export const aiRouter = Router();

aiRouter.use(authenticate as any);

aiRouter.post('/generate', validate(generateWithAiSchema), async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    if (!config.features.enableAi) {
      return res.json({
        success: true,
        data: {
          content: 'AI features are currently disabled. Please check your plan or contact support.',
          usage: { credits: 0 },
        },
      });
    }

    const { generatorKey, prompt, section, context } = req.body;

    const systemPrompt = `You are a professional content creator for a digital agency platform. 
Generate high-quality, professional content for a ${generatorKey}. 
The content should be well-structured, engaging, and appropriate for the target audience.
Respond with only the generated content, no explanations.`;

    let apiKey = config.ai.openaiKey;

    if (!apiKey) {
      return res.json({
        success: true,
        data: {
          content: generateFallbackContent(generatorKey, prompt),
          usage: { credits: 0, source: 'fallback' },
        },
      });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: config.ai.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Generate content for a ${generatorKey}. Context: ${JSON.stringify(context || {})}. Prompt: ${prompt}` },
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json() as any;
    const content = data.choices?.[0]?.message?.content || '';

    res.json({
      success: true,
      data: {
        content,
        usage: { credits: 1, tokens: data.usage?.total_tokens || 0 },
      },
    });
  } catch (error) {
    next(error);
  }
});

aiRouter.post('/improve', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { content, type } = req.body;
    const improvements = {
      'grammar': `Fix grammar and spelling in the following text. Return only the corrected text:\n\n${content}`,
      'professional': `Rewrite the following text to be more professional and polished:\n\n${content}`,
      'concise': `Rewrite the following text to be more concise and impactful:\n\n${content}`,
      'creative': `Rewrite the following text to be more creative and engaging:\n\n${content}`,
      'translate': `Translate the following text to ${req.body.targetLanguage || 'English'}:\n\n${content}`,
    };

    const prompt = improvements[type as keyof typeof improvements] || improvements.professional;

    if (!config.ai.openaiKey) {
      return res.json({
        success: true,
        data: { content: `[Improved version of your content]\n\n${content}`, usage: { credits: 0, source: 'fallback' } },
      });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.ai.openaiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a professional editor. Improve the given text as instructed. Return only the improved text.' },
          { role: 'user', content: prompt },
        ],
        max_tokens: 2000,
        temperature: 0.5,
      }),
    });

    const data = await response.json() as any;
    res.json({
      success: true,
      data: { content: data.choices?.[0]?.message?.content || content, usage: { credits: 1 } },
    });
  } catch (error) {
    next(error);
  }
});

aiRouter.post('/suggest-design', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { generatorKey, industry, style } = req.body;

    const suggestions = {
      colors: ['#1B3A5C', '#4A90D9', '#F5F7FA'],
      fonts: { heading: 'Poppins', body: 'Inter' },
      layout: 'Clean, modern layout with ample whitespace',
      description: `Professional ${generatorKey} design tailored for ${industry || 'general'} industry with ${style || 'modern'} styling`,
    };

    res.json({ success: true, data: suggestions });
  } catch (error) {
    next(error);
  }
});

aiRouter.post('/brand-suggestions', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { industry, name } = req.body;
    res.json({
      success: true,
      data: {
        names: [`${name} Pro`, `${name} Studio`, `${name} Creative`, `${name} Digital`, `${name} Hub`],
        slogans: [
          'Your Vision, Our Expertise',
          'Creating Tomorrow, Today',
          'Excellence Delivered Every Time',
          'Where Ideas Become Reality',
          'Transform Your Digital Presence',
        ],
        colors: ['#2D3436', '#0984E3', '#00B894', '#6C5CE7', '#FDCB6E'],
      },
    });
  } catch (error) {
    next(error);
  }
});

function generateFallbackContent(generatorKey: string, prompt: string): string {
  return `[AI-Generated Content for ${generatorKey}]

Based on your request: "${prompt}"

We create professional, tailored content for your ${generatorKey.replace('-', ' ')}. 
Our AI-powered platform helps you generate high-quality digital assets quickly and efficiently.

Key Features:
- Professional design tailored to your brand
- Optimized for both digital and print use
- Fully customizable with your colors and fonts
- Ready for immediate download and use

Get started by customizing this template to match your brand identity.`;
}
