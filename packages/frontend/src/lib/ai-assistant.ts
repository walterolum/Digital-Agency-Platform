export interface AISuggestion {
  type: 'improve' | 'complete' | 'grammar' | 'suggest' | 'example' | 'warning';
  fieldId: string;
  label: string;
  text: string;
  source?: string;
}

export interface AIEnhancement {
  original: string;
  enhanced: string;
  changes: string[];
}

const SUGGESTION_LIBRARY: Record<string, Record<string, AISuggestion[]>> = {
  summary: {
    default: [
      { type: 'example', fieldId: 'summary', label: 'Professional Summary Example', text: 'Accomplished professional with 10+ years of experience driving measurable results in [industry]. Proven track record of leading cross-functional teams, implementing innovative solutions, and delivering [key outcome]. Adept at [key skill 1], [key skill 2], and [key skill 3] with a passion for [value].', source: 'Industry Standard' },
      { type: 'suggest', fieldId: 'summary', label: 'Add Metrics', text: 'Consider adding quantifiable achievements (e.g., "increased revenue by 35%", "managed $5M budget") to strengthen your summary.', source: 'Best Practice' },
      { type: 'improve', fieldId: 'summary', label: 'Strong Opening', text: 'Start with a powerful opening statement that captures your unique value proposition and career narrative.', source: 'Career Expert' },
    ],
    'cv-resume': [
      { type: 'suggest', fieldId: 'summary', label: 'ATS Keywords', text: 'Include industry-standard keywords from your target role to pass Applicant Tracking Systems. Common keywords: strategic planning, cross-functional leadership, P&L management, stakeholder engagement.', source: 'ATS Optimization' },
      { type: 'example', fieldId: 'summary', label: 'Executive Summary', text: 'Visionary [Title] with a decade of success in driving organizational growth, building high-performance teams, and delivering transformative results. Expert in [Industry] with deep expertise in [Specialty]. Committed to driving excellence and innovation at scale.', source: 'Executive Template' },
    ],
  },
  headline: {
    default: [
      { type: 'improve', fieldId: 'headline', label: 'Power Words', text: 'Use power words like "Transform", "Accelerate", "Innovate", "Elevate" to make your headline more impactful.', source: 'Copywriting' },
      { type: 'suggest', fieldId: 'headline', label: 'Keep It Concise', text: 'The most effective headlines are 5-8 words that clearly communicate your unique value.', source: 'Marketing' },
    ],
  },
  description: {
    default: [
      { type: 'grammar', fieldId: 'description', label: 'Active Voice', text: 'Use active voice instead of passive. Replace "was responsible for" with "led", "managed", or "delivered".', source: 'Writing Coach' },
      { type: 'suggest', fieldId: 'description', label: 'STAR Method', text: 'Structure achievements using Situation, Task, Action, Result format for maximum impact.', source: 'Career Coach' },
    ],
  },
  companyName: {
    default: [
      { type: 'complete', fieldId: 'companyName', label: 'Include Industry', text: 'Consider adding your industry after the company name (e.g., "Acme Corp (SaaS)") for context.', source: 'Profile Expert' },
    ],
  },
};

export function getAISuggestions(fieldId: string, generatorKey: string): AISuggestion[] {
  const generatorSpecific = SUGGESTION_LIBRARY[fieldId]?.[generatorKey] || [];
  const defaultSuggestions = SUGGESTION_LIBRARY[fieldId]?.default || [];
  return [...generatorSpecific, ...defaultSuggestions];
}

export function enhanceContent(text: string, fieldType: string): AIEnhancement | null {
  if (!text || text.length < 5) return null;

  const enhancements: Record<string, (t: string) => AIEnhancement | null> = {
    summary: (t) => {
      const changes: string[] = [];
      let enhanced = t;

      if (!t.includes('experience') && !t.includes('years')) {
        changes.push('Added experience context');
        enhanced += ' With extensive experience delivering results.';
      }
      const hasMetrics = /\d+%|\$\d+|\d+\+/.test(t);
      if (!hasMetrics) {
        changes.push('Consider adding quantifiable achievements');
      }
      const weakStarts = ['i am', 'i\'m', 'my name is', 'this is'];
      const startsWeak = weakStarts.some(w => t.toLowerCase().startsWith(w));
      if (startsWeak) {
        changes.push('Strengthened opening statement');
        enhanced = enhanced.replace(/^(i am|i'm|my name is|this is)\s+/i, '');
      }

      return changes.length > 0 ? { original: t, enhanced, changes } : null;
    },
    headline: (t) => {
      const changes: string[] = [];
      let enhanced = t;
      const powerWords = ['transform', 'accelerate', 'innovate', 'elevate', 'revolutionize', 'amplify'];
      const hasPowerWord = powerWords.some(w => t.toLowerCase().includes(w));
      if (!hasPowerWord && t.length > 3) {
        changes.push('Added impactful power word');
        enhanced = `${powerWords[t.length % powerWords.length]} Your ${t}`;
      }
      return changes.length > 0 ? { original: t, enhanced, changes } : null;
    },
    description: (t) => {
      const changes: string[] = [];
      let enhanced = t;
      const passivePhrases = ['was responsible for', 'was in charge of', 'was tasked with', 'duties included'];
      const hasPassive = passivePhrases.some(p => t.toLowerCase().includes(p));
      if (hasPassive) {
        changes.push('Converted passive voice to active voice');
        passivePhrases.forEach(p => {
          enhanced = enhanced.replace(new RegExp(p, 'gi'), 'led');
        });
      }
      return changes.length > 0 ? { original: t, enhanced, changes } : null;
    },
    skills: (t) => {
      const changes: string[] = [];
      const skillCount = t.split(',').filter(s => s.trim()).length;
      if (skillCount < 5) {
        changes.push(`Add more skills (currently ${skillCount}, recommend 8-12)`);
      }
      return changes.length > 0 ? { original: t, enhanced: t, changes } : null;
    },
  };

  const enhancer = enhancements[fieldType];
  return enhancer ? enhancer(text) : null;
}

const FIELD_EXAMPLES: Record<string, string[]> = {
  fullName: ['James Mitchell', 'Elena Voss', 'Marcus Chen', 'Aisha Patel', 'Olivia Hart'],
  title: ['Senior Creative Director', 'CEO & Founder', 'Lead Product Designer', 'VP of Engineering', 'Brand Strategy Consultant'],
  companyName: ['Mitchell & Associates', 'Voss Creative Agency', 'Pixel & Code Labs', 'Nexaflow Inc.', 'Hart Strategy Group'],
  tagline: ['Excellence delivered daily.', 'Where creativity meets results.', 'Building the future, one line at a time.', 'Innovate. Inspire. Impact.', 'Strategy that speaks volumes.'],
  headline: ['Transform Your Digital Presence', 'Accelerate Business Growth', 'Design Experiences That Matter', 'Build Something Extraordinary', 'Innovate With Confidence'],
  eventName: ['Summer Festival 2026', 'Annual Tech Summit', 'Charity Gala Night', 'Product Launch Event', 'Leadership Conference'],
  degree: ['MBA, Business Administration', 'BFA, Graphic Design', 'MSc, Computer Science', 'BA, Marketing', 'PhD, Organizational Psychology'],
  institution: ['Harvard Business School', 'Stanford University', 'MIT', 'Rhode Island School of Design', 'London School of Economics'],
  position: ['Senior Designer', 'Lead Developer', 'Marketing Director', 'Product Manager', 'Consultant'],
};

export function getFieldExamples(fieldId: string): string[] {
  return FIELD_EXAMPLES[fieldId] || [];
}

export function getSmartAutofill(data: Record<string, any>, fieldId: string): string | null {
  const mappings: Record<string, (d: Record<string, any>) => string | null> = {
    email: (d) => d.fullName ? `${d.fullName.toLowerCase().replace(/\s+/g, '.')}@email.com` : null,
    website: (d) => d.companyName ? `www.${d.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com` : null,
    linkedin: (d) => d.fullName ? `linkedin.com/in/${d.fullName.toLowerCase().replace(/\s+/g, '')}` : null,
    tagline: (d) => d.companyName ? `Excellence at ${d.companyName}` : null,
    headline: (d) => d.companyName ? `Welcome to ${d.companyName}` : null,
    summary: (d) => {
      if (d.title && d.companyName) {
        return `Accomplished ${d.title} at ${d.companyName} with a proven track record of driving results through strategic leadership and innovative solutions. Adept at building high-performing teams and delivering exceptional value to clients and stakeholders.`;
      }
      return null;
    },
    opening: (d) => {
      if (d.hiringManager && d.position) {
        return `Dear ${d.hiringManager},\n\nI am writing to express my strong interest in the ${d.position} position at ${d.companyName || 'your company'}. With my background in delivering impactful results, I am confident I would be a valuable addition to your team.`;
      }
      return null;
    },
  };

  const fn = mappings[fieldId];
  return fn ? fn(data) : null;
}

export function getGrammarCorrections(text: string): { corrected: string; issues: string[] } | null {
  if (!text || text.length < 3) return null;
  const issues: string[] = [];
  let corrected = text;

  const corrections: { pattern: RegExp; replacement: string; issue: string }[] = [
    { pattern: /\bi\b/g, replacement: 'I', issue: 'Capitalize "I"' },
    { pattern: /\bi'm\b/gi, replacement: "I'm", issue: 'Capitalize "I\'m"' },
    { pattern: /\bi've\b/gi, replacement: "I've", issue: 'Capitalize "I\'ve"' },
    { pattern: /\bi'll\b/gi, replacement: "I'll", issue: 'Capitalize "I\'ll"' },
    { pattern: /\bdont\b/gi, replacement: "don't", issue: 'Add apostrophe to "don\'t"' },
    { pattern: /\bdidnt\b/gi, replacement: "didn't", issue: 'Add apostrophe to "didn\'t"' },
    { pattern: /\bwont\b/gi, replacement: "won't", issue: 'Add apostrophe to "won\'t"' },
    { pattern: /\bcouldnt\b/gi, replacement: "couldn't", issue: 'Add apostrophe to "couldn\'t"' },
    { pattern: /\bwouldnt\b/gi, replacement: "wouldn't", issue: 'Add apostrophe to "wouldn\'t"' },
    { pattern: /\bcant\b/gi, replacement: "can't", issue: 'Add apostrophe to "can\'t"' },
    { pattern: /\bits\b/gi, replacement: "it's", issue: 'Use "it\'s" instead of "its"' },
  ];

  corrections.forEach(({ pattern, replacement, issue }) => {
    if (pattern.test(corrected)) {
      corrected = corrected.replace(pattern, replacement);
      issues.push(issue);
    }
  });

  if (corrected.length > 0 && corrected[0] === corrected[0].toLowerCase()) {
    corrected = corrected[0].toUpperCase() + corrected.slice(1);
    issues.push('Capitalize first letter of sentence');
  }

  return issues.length > 0 ? { corrected, issues: [...new Set(issues)] } : null;
}

export function getMissingFieldRecommendations(data: Record<string, any>, requiredFields: string[]): { fieldId: string; label: string; reason: string }[] {
  const missing: { fieldId: string; label: string; reason: string }[] = [];
  const recommendationMap: Record<string, (d: Record<string, any>) => string> = {
    linkedin: () => 'Having a LinkedIn profile URL increases recruiter engagement by 71%',
    website: () => 'A portfolio website showcases your work and builds credibility',
    summary: () => 'A professional summary helps employers quickly understand your value proposition',
    tagline: () => 'A compelling tagline sets you apart from competitors',
    skills: () => 'Listing skills improves ATS match rate by 40%',
    education: () => 'Education details are checked by 89% of hiring managers',
  };

  requiredFields.forEach(field => {
    if (!data[field] || !String(data[field]).trim()) {
      const reasonFn = recommendationMap[field];
      if (reasonFn) {
        missing.push({ fieldId: field, label: field, reason: reasonFn(data) });
      }
    }
  });

  return missing;
}

export function generateAIOptions(fieldId: string, context: Record<string, any>): string[] {
  const options: Record<string, (ctx: Record<string, any>) => string[]> = {
    headline: () => [
      'Transform Your Business Today',
      'Elevate Your Brand to New Heights',
      'Innovate. Inspire. Impact.',
      'Your Vision, Our Expertise',
      'Building the Future Together',
    ],
    tagline: (ctx) => [
      'Excellence delivered every day',
      'Where quality meets innovation',
      `${ctx.companyName || 'Your Brand'} — trusted by industry leaders`,
      'Beyond expectations. Every time.',
      'Creating value that matters',
    ],
    summary: (ctx) => [
      `Accomplished ${ctx.title || 'professional'} with a proven track record in ${ctx.industry || 'the industry'}. Expert in driving strategic growth, building high-performance teams, and delivering measurable results. Passionate about ${ctx.value || 'creating exceptional value'} for clients and stakeholders.`,
      `Results-driven ${ctx.title || 'leader'} with extensive experience in ${ctx.field || 'business development'}. Demonstrated success in ${ctx.achievement || 'achieving transformative outcomes'} through innovative strategies and operational excellence.`,
      `Dynamic ${ctx.title || 'professional'} known for ${ctx.skill || 'strategic vision and execution excellence'}. Adept at ${ctx.capability || 'navigating complex challenges and delivering sustainable growth'} with a focus on ${ctx.goal || 'long-term value creation'}.`,
    ],
    description: () => [
      'Led cross-functional teams to deliver innovative solutions that exceeded performance targets by 35%. Implemented streamlined processes resulting in 40% cost reduction.',
      'Spearheaded strategic initiatives that drove 50% revenue growth over 18 months. Built and mentored a high-performing team of 15 professionals.',
      'Developed and executed comprehensive strategies that increased market share by 25%. Established key partnerships with Fortune 500 companies.',
    ],
    skills: () => [
      'Strategic Planning, Team Leadership, P&L Management, Business Development, Client Relations, Digital Transformation, Data Analysis, Project Management, Stakeholder Communication, Innovation Strategy',
    ],
    opening: (ctx) => [
      `Dear ${ctx.hiringManager || 'Hiring Manager'},\n\nI am writing to enthusiastically apply for the ${ctx.position || 'position'} at ${ctx.companyName || 'your company'}. With my background in delivering exceptional results, I am confident I would be a valuable addition to your team.`,
      `Dear ${ctx.hiringManager || 'Hiring Team'},\n\nYour posting for the ${ctx.position || 'role'} at ${ctx.companyName || 'your organization'} immediately caught my attention. As a passionate professional with proven expertise in this domain, I am excited about the opportunity to contribute to your success.`,
    ],
  };

  return options[fieldId]?.(context) || [];
}
