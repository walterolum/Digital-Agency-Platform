import { OpenAIProvider } from '../providers/openai';

export interface DesignRecommendation {
  type: 'layout' | 'typography' | 'color' | 'imagery' | 'spacing';
  title: string;
  description: string;
  confidence: number;
  suggestion: Record<string, unknown>;
}

export class DesignAssistant {
  private provider: OpenAIProvider;

  constructor(apiKey: string) {
    this.provider = new OpenAIProvider({
      provider: 'openai',
      apiKey,
      model: 'gpt-4-turbo',
      maxTokens: 1500,
      temperature: 0.5,
    });
  }

  async recommendLayout(generatorKey: string, contentType: string): Promise<DesignRecommendation[]> {
    const prompt = `Analyze this ${generatorKey} design for ${contentType} content.
Provide 3 layout improvement recommendations as a JSON array.
Each recommendation should have: type, title, description, confidence (0-1), suggestion object.`;

    const response = await this.provider.generate({
      prompt,
      systemPrompt: 'You are a professional UI/UX design consultant. Return only valid JSON.',
      temperature: 0.5,
    });

    try {
      return JSON.parse(response.content);
    } catch {
      return [{
        type: 'layout',
        title: 'Improve Visual Hierarchy',
        description: 'Use size and spacing to guide the viewer\'s attention',
        confidence: 0.85,
        suggestion: { spacing: 24, alignment: 'left' },
      }];
    }
  }

  async suggestImprovements(designState: any): Promise<DesignRecommendation[]> {
    const recommendations: DesignRecommendation[] = [];

    const { colors, fonts, elements, metadata } = designState;

    if (this.hasLowContrast(colors.background, colors.text)) {
      recommendations.push({
        type: 'color',
        title: 'Improve Text Contrast',
        description: 'Current text-to-background contrast ratio may affect readability. Consider darker text or lighter background.',
        confidence: 0.9,
        suggestion: { textColor: this.suggestContrastColor(colors.background) },
      });
    }

    if (elements.length < 3) {
      recommendations.push({
        type: 'layout',
        title: 'Add More Elements',
        description: 'A sparse design may look incomplete. Consider adding supporting elements.',
        confidence: 0.6,
        suggestion: { suggestedElements: 3 },
      });
    }

    if (metadata.width < 500 || metadata.height < 300) {
      recommendations.push({
        type: 'spacing',
        title: 'Increase Canvas Size',
        description: 'Small canvas size may limit design possibilities.',
        confidence: 0.7,
        suggestion: { recommendedWidth: Math.max(800, metadata.width), recommendedHeight: Math.max(600, metadata.height) },
      });
    }

    return recommendations;
  }

  private hasLowContrast(bg: string, text: string): boolean {
    const getLuminance = (hex: string) => {
      const rgb = parseInt(hex.slice(1), 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = (rgb >> 0) & 0xff;
      return 0.299 * r + 0.587 * g + 0.114 * b;
    };

    const bgLum = getLuminance(bg);
    const textLum = getLuminance(text);
    const contrast = Math.abs(bgLum - textLum);
    return contrast < 128;
  }

  private suggestContrastColor(bg: string): string {
    const rgb = parseInt(bg.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.5 ? '#1a1a2e' : '#f1f5f9';
  }
}
