import type { DesignState } from './template';

export interface TemplateRecommendation {
  id: string;
  name: string;
  description: string;
  score: number;
  reasons: string[];
  style: string;
}

export interface ColorSuggestion {
  name: string;
  colors: { primary: string; secondary: string; accent: string; background: string; text: string };
  mood: string;
  industry: string[];
}

export interface LayoutRecommendation {
  id: string;
  name: string;
  description: string;
  sections: string[];
  idealFor: string[];
}

const COLOR_PALETTES: ColorSuggestion[] = [
  { name: 'Corporate Blue', colors: { primary: '#1e3a5f', secondary: '#475569', accent: '#c9a84c', background: '#f8fafc', text: '#1e293b' }, mood: 'Professional, Trustworthy', industry: ['Finance', 'Legal', 'Consulting', 'Insurance'] },
  { name: 'Creative Purple', colors: { primary: '#7c3aed', secondary: '#f43f5e', accent: '#fbbf24', background: '#fdf8f6', text: '#0c0a09' }, mood: 'Bold, Energetic', industry: ['Design', 'Marketing', 'Media', 'Entertainment'] },
  { name: 'Modern Teal', colors: { primary: '#0d9488', secondary: '#64748b', accent: '#2563eb', background: '#ffffff', text: '#0f172a' }, mood: 'Clean, Innovative', industry: ['Technology', 'SaaS', 'Startup', 'Engineering'] },
  { name: 'Luxury Gold', colors: { primary: '#111827', secondary: '#78716c', accent: '#d4a574', background: '#faf8f5', text: '#1c1917' }, mood: 'Elegant, Premium', industry: ['Real Estate', 'Luxury', 'Hospitality', 'Fashion'] },
  { name: 'Natural Green', colors: { primary: '#166534', secondary: '#4ade80', accent: '#facc15', background: '#f7fee7', text: '#052e16' }, mood: 'Fresh, Sustainable', industry: ['Environment', 'Health', 'Organic', 'Wellness'] },
  { name: 'Energetic Coral', colors: { primary: '#be123c', secondary: '#fb7185', accent: '#fcd34d', background: '#fff1f2', text: '#881337' }, mood: 'Vibrant, Passionate', industry: ['Fashion', 'Beauty', 'Fitness', 'Lifestyle'] },
  { name: 'Tech Navy', colors: { primary: '#0f172a', secondary: '#334155', accent: '#38bdf8', background: '#ffffff', text: '#020617' }, mood: 'Modern, Technical', industry: ['Technology', 'Engineering', 'DevOps', 'Cybersecurity'] },
  { name: 'Warm Earth', colors: { primary: '#78350f', secondary: '#d97706', accent: '#fef3c7', background: '#fffbeb', text: '#451a03' }, mood: 'Warm, Approachable', industry: ['Education', 'Non-profit', 'Community', 'Real Estate'] },
];

const LAYOUTS: LayoutRecommendation[] = [
  { id: 'two-column', name: 'Two-Column', description: 'Sidebar with contact/skills, main area with experience', sections: ['sidebar', 'main'], idealFor: ['cv-resume', 'resume', 'company-profile'] },
  { id: 'full-width', name: 'Full Width', description: 'Single column with clear hierarchy from top to bottom', sections: ['header', 'body', 'footer'], idealFor: ['cover-letter', 'invoice', 'report', 'proposal'] },
  { id: 'magazine', name: 'Magazine', description: 'Bold header with multi-column content grid', sections: ['hero', 'grid', 'sidebar'], idealFor: ['presentation', 'portfolio', 'brochure'] },
  { id: 'centered', name: 'Centered', description: 'Content centered with generous whitespace', sections: ['center'], idealFor: ['certificate', 'menu', 'social-post'] },
  { id: 'hero', name: 'Hero', description: 'Large hero section with strong visual impact', sections: ['hero', 'features', 'footer'], idealFor: ['landing-page', 'website', 'social-banner'] },
  { id: 'grid', name: 'Grid', description: 'Card-based grid layout for showcasing items', sections: ['grid'], idealFor: ['portfolio', 'brand-kit', 'menu'] },
  { id: 'split', name: 'Split', description: 'Two equal halves with balanced visual weight', sections: ['left', 'right'], idealFor: ['business-card', 'logo', 'presentation'] },
];

const INDUSTRY_STYLES: Record<string, string[]> = {
  technology: ['modern', 'dark', 'neon'],
  finance: ['corporate', 'luxury', 'elegant'],
  design: ['creative', 'minimalist', 'magazine'],
  education: ['vintage', 'elegant', 'minimalist'],
  healthcare: ['modern', 'elegant', 'corporate'],
  retail: ['creative', 'luxury', 'modern'],
  realestate: ['luxury', 'elegant', 'corporate'],
  media: ['creative', 'magazine', 'modern'],
  consulting: ['corporate', 'modern', 'minimalist'],
  nonprofit: ['vintage', 'elegant', 'minimalist'],
};

export function recommendTemplate(
  generatorKey: string,
  data: Record<string, any>,
  availableTemplates: { id: string; name: string; style: string; description: string }[]
): TemplateRecommendation[] {
  const scores: TemplateRecommendation[] = availableTemplates.map(tpl => {
    let score = 50;
    const reasons: string[] = [];

    const industries = INDUSTRY_STYLES;
    for (const [industry, styles] of Object.entries(industries)) {
      if (styles.includes(tpl.style)) {
        const industryKeywords = data.industry?.toLowerCase() || data.companyName?.toLowerCase() || '';
        if (industryKeywords.includes(industry.replace(/([A-Z])/g, ' $1').trim().toLowerCase())) {
          score += 20;
          reasons.push(`Matches ${industry} industry best practices`);
          break;
        }
      }
    }

    if (data.style && data.style === tpl.style) {
      score += 15;
      reasons.push('Matches your selected style preference');
    }

    if (tpl.style === 'modern' || tpl.style === 'corporate') {
      score += 10;
      reasons.push('Widely accepted professional standard');
    }

    if (tpl.description && data.industry) {
      if (tpl.description.toLowerCase().includes(data.industry.toLowerCase())) {
        score += 10;
        reasons.push('Template description aligns with your industry');
      }
    }

    const generatorSpecific: Record<string, string[]> = {
      'cv-resume': ['corporate', 'modern', 'minimalist', 'premium-resume'],
      resume: ['corporate', 'modern', 'minimalist', 'premium-resume'],
      'cover-letter': ['corporate', 'minimalist', 'elegant'],
      'business-card': ['modern', 'luxury', 'creative'],
      invoice: ['corporate', 'modern', 'minimalist'],
      'landing-page': ['modern', 'creative', 'dark'],
      'social-post': ['creative', 'modern', 'neon'],
      flyer: ['creative', 'modern', 'neon'],
      poster: ['creative', 'magazine', 'dark'],
      presentation: ['modern', 'dark', 'corporate'],
      portfolio: ['modern', 'minimalist', 'creative'],
    };

    const preferred = generatorSpecific[generatorKey];
    if (preferred?.includes(tpl.style)) {
      score += 5;
      reasons.push(`Recommended style for ${generatorKey}`);
    }

    return { id: tpl.id, name: tpl.name, description: tpl.description, score: Math.min(100, score), reasons, style: tpl.style };
  });

  return scores.sort((a, b) => b.score - a.score);
}

export function suggestColors(data: Record<string, any>): ColorSuggestion[] {
  const industry = (data.industry || '').toLowerCase();
  const matches = COLOR_PALETTES.filter(p =>
    p.industry.some(i => industry.includes(i.toLowerCase()))
  );
  if (matches.length === 0) {
    return COLOR_PALETTES.slice(0, 4);
  }
  return [...matches, ...COLOR_PALETTES.filter(p => !matches.includes(p))].slice(0, 4);
}

export function recommendLayout(generatorKey: string, data: Record<string, any>): LayoutRecommendation[] {
  const scores = LAYOUTS.map(layout => {
    let score = 0;
    if (layout.idealFor.includes(generatorKey)) score += 40;
    if (data.sections && Array.isArray(data.sections)) {
      const matchCount = layout.sections.filter(s => data.sections.includes(s)).length;
      score += matchCount * 10;
    }
    return { ...layout, score };
  });
  return scores.sort((a, b) => b.score - a.score);
}

export function analyzeContentQuality(ds: DesignState): { score: number; issues: string[]; suggestions: string[] } {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let score = 100;

  const elements = ds.elements || [];

  const textElements = elements.filter(e => e.type === 'text' && e.content?.text);
  const placeholders = textElements.filter(e => {
    const text = String(e.content?.text || '');
    return text.includes('e.g.') || text.includes('Your ') || text.length < 3;
  });

  if (placeholders.length > 0) {
    score -= placeholders.length * 5;
    issues.push(`${placeholders.length} elements still contain placeholder text`);
    suggestions.push('Replace placeholder text with your actual content for a professional finish');
  }

  const emptyAreas = elements.filter(e => e.type === 'shape' && e.width > 100 && e.height > 100 && !e.content?.text);
  if (emptyAreas.length > 0) {
    score -= 5;
    suggestions.push('Consider adding content to large empty areas');
  }

  const shortTexts = textElements.filter(e => String(e.content?.text || '').trim().length < 10);
  if (shortTexts.length > 2) {
    score -= 5;
    suggestions.push('Some text elements are very short — expand for better readability');
  }

  if (elements.length < 5) {
    score -= 10;
    issues.push('Design has very few elements');
    suggestions.push('Add more sections to create a complete, professional design');
  }

  if (elements.length > 50) {
    score -= 5;
    suggestions.push('Consider simplifying — too many elements may affect visual clarity');
  }

  const hasImage = elements.some(e => e.type === 'image');
  if (!hasImage && elements.length > 3) {
    score -= 5;
    suggestions.push('Add images or icons to increase visual appeal');
  }

  const colors = ds.colors;
  if (colors) {
    const colorValues = [colors.primary, colors.secondary, colors.accent, colors.background, colors.text];
    const uniqueColors = new Set(colorValues);
    if (uniqueColors.size < 3) {
      score -= 5;
      suggestions.push('Your color palette is too limited — add more variety');
    }
    if (colors.primary === colors.accent) {
      score -= 5;
      issues.push('Primary and accent colors are identical');
      suggestions.push('Choose a different accent color for better visual hierarchy');
    }
  }

  return {
    score: Math.max(0, score),
    issues: [...new Set(issues)],
    suggestions: [...new Set(suggestions)],
  };
}

export function generateMissingSections(generatorKey: string, currentSections: string[]): { id: string; name: string; reason: string }[] {
  const sectionMap: Record<string, { id: string; name: string; reason: string }[]> = {
    'cv-resume': [
      { id: 'summary', name: 'Professional Summary', reason: 'Essential for giving employers a quick overview of your qualifications' },
      { id: 'experience', name: 'Work Experience', reason: 'Core section that demonstrates your career progression' },
      { id: 'education', name: 'Education', reason: 'Required by most employers to verify qualifications' },
      { id: 'skills', name: 'Skills', reason: 'Helps pass ATS screening and shows technical competence' },
      { id: 'certifications', name: 'Certifications', reason: 'Adds credibility and demonstrates continuous learning' },
      { id: 'languages', name: 'Languages', reason: 'Valuable for global companies and multilingual roles' },
      { id: 'projects', name: 'Projects', reason: 'Showcases practical application of your skills' },
    ],
    'business-card': [
      { id: 'social', name: 'Social Links', reason: 'Modern business cards include digital presence' },
      { id: 'qr', name: 'QR Code', reason: 'Enables instant digital contact sharing' },
    ],
    'landing-page': [
      { id: 'testimonials', name: 'Testimonials', reason: 'Social proof increases conversion rates by 34%' },
      { id: 'pricing', name: 'Pricing Section', reason: 'Transparent pricing builds trust with visitors' },
      { id: 'faq', name: 'FAQ', reason: 'Addresses common objections and reduces support queries' },
    ],
  };

  const available = sectionMap[generatorKey] || [];
  return available.filter(s => !currentSections.includes(s.id));
}
