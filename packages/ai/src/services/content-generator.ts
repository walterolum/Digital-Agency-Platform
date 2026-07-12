import { OpenAIProvider } from '../providers/openai';
import { ContentType, BrandSuggestion, DesignSuggestion } from '../types';

const SYSTEM_PROMPTS = {
  default: 'You are a professional content creator for a digital agency platform. Generate high-quality, engaging content.',
  grammar: 'You are a professional editor. Fix grammar and spelling errors. Return only the corrected text.',
  professional: 'You are a professional writer. Rewrite the text to be more professional and polished.',
  concise: 'You are an editor. Make the text more concise and impactful while preserving the key message.',
  creative: 'You are a creative copywriter. Rewrite the text to be more engaging and creative.',
  translate: 'You are a professional translator. Translate the text accurately while preserving the tone.',
};

export class ContentGenerator {
  private provider: OpenAIProvider;

  constructor(apiKey: string) {
    this.provider = new OpenAIProvider({
      provider: 'openai',
      apiKey,
      model: 'gpt-4-turbo',
      maxTokens: 2000,
      temperature: 0.7,
    });
  }

  async generate(generatorKey: string, prompt: string, context?: Record<string, unknown>): Promise<string> {
    const systemPrompt = `You are a professional content creator for a digital agency platform.
Generate content for a ${generatorKey.replace(/-/g, ' ')}.
The content should be well-structured, professional, and engaging.
Context: ${JSON.stringify(context || {})}`;

    const response = await this.provider.generate({
      prompt,
      systemPrompt,
      temperature: 0.7,
    });

    return response.content;
  }

  async improve(content: ContentType): Promise<string> {
    const systemPrompt = SYSTEM_PROMPTS[content.type] || SYSTEM_PROMPTS.default;
    const prompt = content.type === 'translate'
      ? `Translate the following text to ${content.targetLanguage || 'English'}:\n\n${content.text}`
      : `Improve the following text:\n\n${content.text}`;

    const response = await this.provider.generate({
      prompt,
      systemPrompt,
      temperature: 0.3,
    });

    return response.content;
  }

  async suggestDesign(generatorKey: string, industry?: string, style?: string): Promise<DesignSuggestion> {
    const prompt = `Suggest a design for a ${generatorKey.replace(/-/g, ' ')} in the ${industry || 'general'} industry with a ${style || 'modern'} style.
Return a JSON object with: colors (array of 5 hex codes), fonts (object with heading and body), layout (string description).`;

    const response = await this.provider.generate({
      prompt,
      systemPrompt: 'You are a professional UI/UX designer. Return only valid JSON.',
      temperature: 0.5,
    });

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        colors: ['#1B3A5C', '#4A90D9', '#F5F7FA', '#333333', '#FFFFFF'],
        fonts: { heading: 'Poppins', body: 'Inter' },
        layout: 'Clean, modern layout',
        description: 'Professional design with optimal readability',
      };
    }
  }

  async suggestBrandNames(industry: string, keywords?: string): Promise<BrandSuggestion> {
    const prompt = `Suggest 5 business names and 5 slogans for a ${industry} company${keywords ? ` related to: ${keywords}` : ''}.
Return a JSON object with: names (string array), slogans (string array), colors (array of 5 hex codes).`;

    const response = await this.provider.generate({
      prompt,
      systemPrompt: 'You are a branding expert. Return only valid JSON.',
      temperature: 0.8,
    });

    try {
      return JSON.parse(response.content);
    } catch {
      return {
        names: [`${industry} Pro`, `${industry} Studio`, `Creative ${industry}`, `${industry} Hub`, `Pro ${industry}`],
        slogans: ['Your Vision, Our Expertise', 'Excellence Delivered', 'Creating Tomorrow Today'],
        colors: ['#2D3436', '#0984E3', '#00B894', '#6C5CE7', '#FDCB6E'],
      };
    }
  }
}
