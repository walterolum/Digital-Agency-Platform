import { PromptTemplate, AIFeature } from '../types';
import { aiLogger } from '../monitoring/logger';
import { aiCache } from '../cache/cache-manager';

class PromptManager {
  private prompts: Map<string, PromptTemplate> = new Map();
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;
  }

  register(prompt: PromptTemplate): void {
    const key = `${prompt.key}:v${prompt.version}`;
    this.prompts.set(key, prompt);
    aiLogger.debug('Registered prompt template', { key: prompt.key, version: prompt.version, name: prompt.name });
  }

  get(key: string, version?: number): PromptTemplate | undefined {
    if (version) return this.prompts.get(`${key}:v${version}`);
    const all = Array.from(this.prompts.values()).filter(p => p.key === key && p.isActive);
    all.sort((a, b) => b.version - a.version);
    return all[0];
  }

  getLatest(key: string): PromptTemplate | undefined {
    return this.get(key);
  }

  compile(key: string, variables: Record<string, string>, version?: number): { systemPrompt: string; userPrompt: string } | null {
    const template = this.get(key, version);
    if (!template) return null;

    let systemPrompt = template.systemPrompt;
    let userPrompt = template.userPromptTemplate;

    const entries = Object.entries(variables);
    for (const [varName, value] of entries) {
      systemPrompt = systemPrompt.replace(new RegExp(`\\{\\{${varName}\\}\\}`, 'g'), value);
      userPrompt = userPrompt.replace(new RegExp(`\\{\\{${varName}\\}\\}`, 'g'), value);
    }

    return { systemPrompt, userPrompt };
  }

  list(): { key: string; version: number; name: string; isActive: boolean }[] {
    return Array.from(this.prompts.values()).map(p => ({
      key: p.key,
      version: p.version,
      name: p.name,
      isActive: p.isActive,
    }));
  }

  async getCompiledWithCache(
    key: string,
    variables: Record<string, string>,
    version?: number
  ): Promise<{ systemPrompt: string; userPrompt: string } | null> {
    const cacheKey = `prompt:${key}:v${version || 'latest'}:${JSON.stringify(variables)}`;
    return aiCache.computeIfAbsent(cacheKey, async () => {
      return this.compile(key, variables, version);
    }, 600);
  }
}

export const promptManager = new PromptManager();
