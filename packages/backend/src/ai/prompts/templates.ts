import { promptManager } from './manager';
import { MASTER_SYSTEM_PROMPT, DESIGN_SYSTEM_PROMPT } from '../../services/ai-core';

const { v4: uuidv4 } = require('uuid');

export function registerAllPrompts(): void {
  const prompts = [
    {
      key: 'template-generation',
      version: 1,
      name: 'Template Generation',
      description: 'Generate a complete DesignState JSON for any generator',
      systemPrompt: DESIGN_SYSTEM_PROMPT,
      userPromptTemplate: `Generate a professional {{generatorName}} template{{style}} with dimensions {{width}}x{{height}}px.
{{additionalPrompt}}
Use the following valid fonts: {{fonts}}`,
      variables: ['generatorName', 'style', 'width', 'height', 'additionalPrompt', 'fonts'],
      temperature: 0.8,
      maxTokens: 4000,
    },
    {
      key: 'generator-chat',
      version: 1,
      name: 'Generator Chat',
      description: 'Conversational AI for generator assistance',
      systemPrompt: `${MASTER_SYSTEM_PROMPT}

Current generator: {{generatorName}}
Collected data: {{collectedData}}
Conversation history: {{history}}
Design state: {{designState}}`,
      userPromptTemplate: '{{userMessage}}',
      variables: ['generatorName', 'collectedData', 'history', 'designState', 'userMessage'],
      temperature: 0.7,
      maxTokens: 2000,
    },
    {
      key: 'content-generation',
      version: 1,
      name: 'Content Generation',
      description: 'Generate professional content for designs',
      systemPrompt: `You are a professional copywriter. Generate clear, persuasive, well-structured content for digital designs.
Always use real, complete text — never placeholders or lorem ipsum.
Match the tone to the specified audience and industry.`,
      userPromptTemplate: `Generate content for a {{generatorName}}.
Industry: {{industry}}
Tone: {{tone}}
Target audience: {{audience}}
Content focus: {{focus}}
Length: {{length}}`,
      variables: ['generatorName', 'industry', 'tone', 'audience', 'focus', 'length'],
      temperature: 0.8,
      maxTokens: 2000,
    },
    {
      key: 'content-improvement',
      version: 1,
      name: 'Content Improvement',
      description: 'Improve existing content with AI',
      systemPrompt: `You are an expert editor and copywriter. Improve the given content while preserving its core message and intent.
Fix grammar, spelling, and punctuation. Enhance clarity and impact. Suggest structural improvements.
Respond with the improved version and a brief explanation of changes.`,
      userPromptTemplate: `Original content:
{{content}}
---
Improvement direction: {{direction}}
Desired tone: {{tone}}
Additional instructions: {{instructions}}`,
      variables: ['content', 'direction', 'tone', 'instructions'],
      temperature: 0.5,
      maxTokens: 2000,
    },
    {
      key: 'design-assistance',
      version: 1,
      name: 'Design Assistance',
      description: 'Provide design suggestions and analysis',
      systemPrompt: `You are a senior design consultant with expertise in visual design, typography, color theory, and layout.
Analyze the current design state and provide actionable, specific recommendations.
Focus on: visual hierarchy, color harmony, typography choices, spacing, and overall composition.`,
      userPromptTemplate: `Current design context:
Generator: {{generatorName}}
Colors: {{colors}}
Fonts: {{fonts}}
Elements count: {{elementCount}}
Dimensions: {{width}}x{{height}}px

User request: {{userRequest}}`,
      variables: ['generatorName', 'colors', 'fonts', 'elementCount', 'width', 'height', 'userRequest'],
      temperature: 0.7,
      maxTokens: 1500,
    },
    {
      key: 'brand-suggestions',
      version: 1,
      name: 'Brand Suggestions',
      description: 'Generate brand identity suggestions',
      systemPrompt: `You are a brand strategist. Generate cohesive brand identity suggestions.
Consider: color psychology, industry norms, target audience, competitive differentiation.
Provide concrete, actionable recommendations with rationale.`,
      userPromptTemplate: `Brand context:
Business name: {{businessName}}
Industry: {{industry}}
Target audience: {{targetAudience}}
Brand values: {{brandValues}}
Existing preferences: {{preferences}}

Generate: {{focus}}`,
      variables: ['businessName', 'industry', 'targetAudience', 'brandValues', 'preferences', 'focus'],
      temperature: 0.9,
      maxTokens: 2000,
    },
  ];

  for (const p of prompts) {
    promptManager.register({
      id: uuidv4(),
      ...p,
      variables: p.variables || [],
      model: undefined,
      isActive: true,
      createdAt: new Date(),
    });
  }
}
