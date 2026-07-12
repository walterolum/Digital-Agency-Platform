import { GENERATORS, IDesignState, IAITemplateResponse } from '@digital-agency/shared';
import { config } from '../config';

interface AIProviderResult {
  content: string;
  provider: string;
  model: string;
}

const CANVAS: Record<string, { w: number; h: number }> = {
  'business-card': { w: 1050, h: 600 }, 'cv-resume': { w: 800, h: 1100 },
  'cover-letter': { w: 800, h: 1100 }, invoice: { w: 800, h: 950 },
  certificate: { w: 1200, h: 900 }, 'social-post': { w: 1080, h: 1080 },
  logo: { w: 800, h: 800 }, resume: { w: 800, h: 1100 },
  flyer: { w: 800, h: 1100 }, poster: { w: 800, h: 1100 },
  brochure: { w: 1100, h: 850 }, receipt: { w: 600, h: 700 },
  letterhead: { w: 1100, h: 850 }, website: { w: 1440, h: 900 },
  'company-profile': { w: 1100, h: 850 }, 'business-proposal': { w: 1100, h: 850 },
  presentation: { w: 1920, h: 1080 }, menu: { w: 800, h: 1100 },
  'email-signature': { w: 600, h: 300 }, 'qr-code': { w: 400, h: 400 },
  'id-card': { w: 600, h: 400 }, 'event-invitation': { w: 800, h: 1000 },
  'social-banner': { w: 1500, h: 500 }, report: { w: 1100, h: 850 },
  quotation: { w: 800, h: 950 }, banner: { w: 1200, h: 600 },
  'brand-kit': { w: 1400, h: 1000 }, portfolio: { w: 1440, h: 900 },
  'landing-page': { w: 1440, h: 900 },
};

const FONTS = ['Inter', 'Poppins', 'Playfair Display', 'Montserrat', 'Roboto', 'Open Sans', 'DM Serif Display', 'Source Sans Pro', 'Lora', 'Space Grotesk'];

const PALETTES: Record<string, { primary: string; secondary: string; accent: string; background: string; text: string }> = {
  'modern-blue': { primary: '#2563eb', secondary: '#64748b', accent: '#06b6d4', background: '#ffffff', text: '#0f172a' },
  'corporate-navy': { primary: '#1e3a5f', secondary: '#475569', accent: '#c9a84c', background: '#f8fafc', text: '#1e293b' },
  'minimal-charcoal': { primary: '#18181b', secondary: '#71717a', accent: '#e4e4e7', background: '#fafafa', text: '#18181b' },
  'elegant-terracotta': { primary: '#7c2d12', secondary: '#57534e', accent: '#d6d3d1', background: '#faf7f4', text: '#292524' },
  'creative-plum': { primary: '#7c3aed', secondary: '#f43f5e', accent: '#fbbf24', background: '#fdf8f6', text: '#0c0a09' },
  'luxury-gold': { primary: '#111827', secondary: '#78716c', accent: '#d4a574', background: '#faf8f5', text: '#1c1917' },
  'ocean-teal': { primary: '#0d9488', secondary: '#0891b2', accent: '#a5f3fc', background: '#f0fdfa', text: '#134e4a' },
  'forest-green': { primary: '#166534', secondary: '#4d7c0f', accent: '#a3e635', background: '#f7fee7', text: '#14532d' },
  'sunset-warm': { primary: '#c2410c', secondary: '#ea580c', accent: '#fed7aa', background: '#fff7ed', text: '#431407' },
  'stone-neutral': { primary: '#44403c', secondary: '#78716c', accent: '#d6d3d1', background: '#fafaf9', text: '#1c1917' },
  'indigo-deep': { primary: '#3730a3', secondary: '#6366f1', accent: '#c7d2fe', background: '#eef2ff', text: '#1e1b4b' },
  'rose-elegant': { primary: '#9d174d', secondary: '#db2777', accent: '#fbcfe8', background: '#fff1f2', text: '#4a051c' },
  'slate-professional': { primary: '#334155', secondary: '#64748b', accent: '#94a3b8', background: '#f8fafc', text: '#0f172a' },
  'amber-creative': { primary: '#b45309', secondary: '#d97706', accent: '#fde68a', background: '#fffbeb', text: '#451a03' },
  'emerald-luxury': { primary: '#064e3b', secondary: '#059669', accent: '#6ee7b7', background: '#ecfdf5', text: '#022c22' },
};

const FONT_PAIRS: Record<string, { heading: string; body: string }> = {
  'modern-blue': { heading: 'Inter', body: 'Inter' },
  'corporate-navy': { heading: 'Playfair Display', body: 'Inter' },
  'minimal-charcoal': { heading: 'Space Grotesk', body: 'Inter' },
  'elegant-terracotta': { heading: 'DM Serif Display', body: 'Lora' },
  'creative-plum': { heading: 'Poppins', body: 'Inter' },
  'luxury-gold': { heading: 'Playfair Display', body: 'Montserrat' },
  'ocean-teal': { heading: 'Inter', body: 'Source Sans Pro' },
  'forest-green': { heading: 'Space Grotesk', body: 'Roboto' },
  'sunset-warm': { heading: 'DM Serif Display', body: 'Inter' },
  'stone-neutral': { heading: 'Montserrat', body: 'Open Sans' },
  'indigo-deep': { heading: 'Poppins', body: 'Inter' },
  'rose-elegant': { heading: 'Playfair Display', body: 'Lora' },
  'slate-professional': { heading: 'Inter', body: 'Roboto' },
  'amber-creative': { heading: 'Space Grotesk', body: 'Inter' },
  'emerald-luxury': { heading: 'Playfair Display', body: 'Montserrat' },
};

const STYLE_NAMES: Record<string, string> = {
  'modern-blue': 'Modern Blueprint', 'corporate-navy': 'Corporate Commander', 'minimal-charcoal': 'Minimal Edge',
  'elegant-terracotta': 'Elegant Earth', 'creative-plum': 'Creative Spark', 'luxury-gold': 'Luxury Gold',
  'ocean-teal': 'Ocean Serenity', 'forest-green': 'Forest Fresh', 'sunset-warm': 'Sunset Warmth',
  'stone-neutral': 'Stone Neutral', 'indigo-deep': 'Indigo Depth', 'rose-elegant': 'Rose Elegance',
  'slate-professional': 'Slate Professional', 'amber-creative': 'Amber Creative', 'emerald-luxury': 'Emerald Excellence',
};

const STYLE_TAGS: Record<string, string> = {
  'modern-blue': 'modern', 'corporate-navy': 'corporate', 'minimal-charcoal': 'minimalist',
  'elegant-terracotta': 'elegant', 'creative-plum': 'creative', 'luxury-gold': 'luxury',
  'ocean-teal': 'modern', 'forest-green': 'modern', 'sunset-warm': 'elegant',
  'stone-neutral': 'minimalist', 'indigo-deep': 'corporate', 'rose-elegant': 'elegant',
  'slate-professional': 'corporate', 'amber-creative': 'creative', 'emerald-luxury': 'luxury',
};

function buildDesignSystemPrompt(key: string, style?: string): string {
  const gen = GENERATORS.find(g => g.key === key);
  const dims = CANVAS[key] || { w: 800, h: 600 };
  const genName = gen?.name || key.replace(/-/g, ' ');
  const styleGuide = style ? `Preferred style: ${style}.` : '';

  return `You are a senior graphic designer at a world-class creative agency. Generate a complete, production-ready DesignState JSON for a "${genName}" with dimensions ${dims.w}x${dims.h}px.

${styleGuide}

ELEMENT TYPES: text (any text content), shape (rectangles, bars, dividers), image (with src URL)

VALID FONTS: ${FONTS.join(', ')}

DESIGN RULES (strict):
1. Minimum 40px padding from all edges
2. WCAG AA contrast ratio ≥ 4.5:1 for all text
3. Minimum 11px body font size
4. Include background shape at zIndex 0
5. Add 1-3 accent/decorative shapes (bars, dividers) for polish
6. All elements must stay within canvas bounds
7. Sort by visual hierarchy: heading first, then subheadings, then body
8. Write REAL, COMPLETE, PROFESSIONAL placeholder content — never lorem ipsum
9. Minimum 6px gap between elements
10. Include 5-10 text elements with meaningful, industry-appropriate content
11. Use proper typographic scale: heading 32-48px, subheading 18-24px, body 12-16px

Return ONLY valid JSON:
{
  "designState": {
    "colors": { "primary": "#...", "secondary": "#...", "accent": "#...", "background": "#...", "text": "#..." },
    "fonts": { "heading": "FontName", "body": "FontName" },
    "themeId": "ai-generated",
    "elements": [
      {
        "id": "el-1", "type": "shape|text|image",
        "x": number, "y": number, "width": number, "height": number,
        "rotation": 0, "opacity": 1, "zIndex": number,
        "style": { "fontSize": "14px", "fontWeight": "400", "lineHeight": "1.5", "textAlign": "left", "letterSpacing": "0", "textTransform": "none" },
        "content": { "text": "..." or "fillColor": "#..." or "src": "..." },
        "locked": false, "visible": true
      }
    ]
  },
  "name": "Template Name",
  "description": "One-sentence description",
  "style": "modern|corporate|minimalist|elegant|creative|luxury"
}`;
}

async function fetchWithRetry(url: string, options: any, retries = 2): Promise<Response | null> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, options);
      return res;
    } catch (err) {
      if (i === retries) return null;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
  return null;
}

async function callOpenAI(prompt: string, systemPrompt: string): Promise<AIProviderResult | null> {
  const key = config.ai.openaiKey;
  if (!key) return null;
  const res = await fetchWithRetry('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: 'gpt-4o',
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
      max_tokens: 4000, temperature: 0.8,
      response_format: { type: 'json_object' },
    }),
  });
  if (!res || !res.ok) return null;
  try {
    const data = await res.json() as any;
    const content = data.choices?.[0]?.message?.content || '';
    return content ? { content, provider: 'openai', model: 'gpt-4o' } : null;
  } catch { return null; }
}

async function callClaude(prompt: string, systemPrompt: string): Promise<AIProviderResult | null> {
  const key = config.ai.anthropicKey;
  if (!key) return null;
  const res = await fetchWithRetry('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 4000, temperature: 0.8,
    }),
  });
  if (!res || !res.ok) return null;
  try {
    const data = await res.json() as any;
    const content = data.content?.[0]?.text || '';
    return content ? { content, provider: 'anthropic', model: 'claude-3-5-sonnet' } : null;
  } catch { return null; }
}

async function callGemini(prompt: string, systemPrompt: string): Promise<AIProviderResult | null> {
  const key = config.ai.geminiKey;
  if (!key) return null;
  const res = await fetchWithRetry(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 4000 },
    }),
  });
  if (!res || !res.ok) return null;
  try {
    const data = await res.json() as any;
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return content ? { content, provider: 'google', model: 'gemini-1.5-pro' } : null;
  } catch { return null; }
}

function extractJson(text: string): any {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  for (const attempt of [() => JSON.parse(jsonMatch[0]), () => {
    const c = jsonMatch[0].replace(/,\s*([}\]])/g, '$1').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
    return JSON.parse(c);
  }]) {
    try { return attempt(); } catch { /* continue */ }
  }
  return null;
}

function validateDesignState(parsed: any, key: string): IDesignState | null {
  if (!parsed?.designState) return null;
  const ds = parsed.designState;
  if (!ds.colors?.primary || !ds.colors?.background || !ds.colors?.text) return null;
  if (!ds.fonts?.heading || !ds.fonts?.body) return null;
  if (!Array.isArray(ds.elements) || ds.elements.length < 2) return null;

  const dims = CANVAS[key] || { w: 800, h: 600 };
  const validEls = ds.elements.filter((el: any) => {
    if (!el.type || !['shape', 'text', 'image'].includes(el.type)) return false;
    if (typeof el.x !== 'number' || typeof el.y !== 'number' || typeof el.width !== 'number' || typeof el.height !== 'number') return false;
    if (el.x < -20 || el.y < -20 || el.x + el.width > dims.w + 20 || el.y + el.height > dims.h + 20) return false;
    return true;
  });
  if (validEls.length < 2) return null;

  if (!validEls.some((e: any) => e.zIndex === 0 && e.type === 'shape')) {
    validEls.unshift({ id: 'el-bg', type: 'shape', x: 0, y: 0, width: dims.w, height: dims.h, rotation: 0, opacity: 1, zIndex: 0, style: {}, content: { fillColor: ds.colors.background, borderRadius: 0 }, locked: true, visible: true });
  }

  return {
    generatorKey: key, themeId: 'ai-generated',
    colors: { primary: ds.colors.primary, secondary: ds.colors.secondary || ds.colors.primary, accent: ds.colors.accent || ds.colors.primary, background: ds.colors.background || '#ffffff', text: ds.colors.text || '#1e293b' },
    fonts: { heading: ds.fonts.heading || 'Inter', body: ds.fonts.body || 'Inter' },
    sections: {}, elements: validEls,
    metadata: { width: dims.w, height: dims.h, orientation: dims.w >= dims.h ? 'landscape' : 'portrait' },
  };
}

const PERSONAS = [
  { first: 'James', last: 'Mitchell', title: 'Partner & CEO', company: 'Mitchell & Associates', tagline: 'Excellence delivered daily.', address: '200 Madison Ave, New York, NY 10016' },
  { first: 'Elena', last: 'Voss', title: 'Creative Director', company: 'Voss & Sterling Agency', tagline: 'Where creativity meets results.', address: '1 Market Street, San Francisco, CA 94105' },
  { first: 'Marcus', last: 'Chen', title: 'Senior Architect', company: 'Pixel & Code Labs', tagline: 'Building the future, one line at a time.', address: '500 Pine Street, Seattle, WA 98101' },
  { first: 'Aisha', last: 'Patel', title: 'CEO & Founder', company: 'Nexaflow Inc.', tagline: 'Innovate. Inspire. Impact.', address: '233 S Wacker Dr, Chicago, IL 60606' },
  { first: 'Olivia', last: 'Hart', title: 'Brand Strategist', company: 'Hart & Co.', tagline: 'Strategy that speaks volumes.', address: '100 Federal Street, Boston, MA 02110' },
  { first: 'Liam', last: 'Nakamura', title: 'Principal Architect', company: 'Nakamura Design Studio', tagline: 'Design with purpose.', address: '1007 Pearl Street, Boulder, CO 80302' },
  { first: 'Sophia', last: 'Rivera', title: 'VP Marketing', company: 'Rivera Group', tagline: 'Ideas worth sharing.', address: '1201 Main Street, Dallas, TX 75202' },
  { first: 'Noah', last: 'Kim', title: 'Lead Engineer', company: 'Kim Technologies', tagline: 'Precision in every detail.', address: '750 7th Avenue, New York, NY 10019' },
  { first: 'Isabella', last: 'Torres', title: 'Managing Partner', company: 'Torres & Partners', tagline: 'Your vision, our expertise.', address: '355 S Grand Ave, Los Angeles, CA 90071' },
  { first: 'Ethan', last: 'Brooks', title: 'Director of Ops', company: 'Brooks Logistics', tagline: 'Beyond expectations.', address: '101 SW Main Street, Portland, OR 97204' },
];

const CONTENT_TEMPLATES: Record<string, (p: typeof PERSONAS[0], idx: number) => { heading: string; subtitle: string; lines: string[] }> = {
  'business-card': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: [`${p.company}`, `📧 ${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, '📞 +1 (212) 555-0100', `🌐 www.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, p.address],
  }),
  'cv-resume': (p, i) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: i % 2 === 0
      ? ['PROFESSIONAL SUMMARY', 'Accomplished leader with 15+ years driving growth and operational excellence. Proven track record in strategic planning, team building, and revenue expansion across Fortune 500 companies.', 'CORE COMPETENCIES', 'Strategic Planning · Team Leadership · P&L Management · Business Development · Operations', 'EXPERIENCE', `${p.company} · ${p.title}\n2018–Present · Led organization through 3x revenue growth`, 'EDUCATION', 'MBA · Harvard Business School\nB.A. Economics · Princeton University']
      : ['PROFESSIONAL SUMMARY', 'Creative professional with a decade of experience delivering award-winning solutions. Expert in brand strategy, digital design, and cross-functional creative direction.', 'EXPERTISE', 'Brand Identity · UX/UI Design · Art Direction · Content Strategy · Team Mentorship', 'EXPERIENCE', `${p.company} · ${p.title}\n2019–Present · Built and led creative team of 25 professionals`, 'EDUCATION', 'B.F.A. Graphic Design · Rhode Island School of Design'],
  }),
  resume: (p, i) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: i % 2 === 0
      ? ['PROFESSIONAL SUMMARY', 'Results-driven executive with extensive experience in organizational leadership, strategic growth, and operational excellence.', 'EXPERIENCE', `${p.company} · ${p.title}\nLed cross-functional teams to deliver 40% revenue growth`, 'EDUCATION', 'MBA · Stanford University\nB.S. Business Administration · UC Berkeley', 'SKILLS', 'Leadership, Strategy, Operations, Finance, Team Building']
      : ['PROFESSIONAL SUMMARY', 'Innovative technology leader with deep expertise in full-stack development, cloud architecture, and engineering management.', 'EXPERIENCE', `${p.company} · ${p.title}\nArchitected platform serving 500K+ users`, 'EDUCATION', 'M.S. Computer Science · MIT\nB.S. Software Engineering · Georgia Tech', 'TECHNICAL SKILLS', 'TypeScript, React, Node.js, AWS, Kubernetes, System Design'],
  }),
  'cover-letter': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: `Application for ${p.title}`,
    lines: [`${p.company}`, 'Dear Hiring Manager,', `I am writing to express my strong interest in the ${p.title} position at ${p.company}. With extensive experience driving impactful results, I am confident I would be a valuable addition to your team.`, `Throughout my career at leading organizations, I have consistently delivered measurable outcomes — growing revenue, building high-performing teams, and implementing innovative solutions that drive competitive advantage.`, 'I would welcome the opportunity to discuss how my background aligns with your needs. Thank you for your consideration.', `Sincerely,\n${p.first} ${p.last}`],
  }),
  invoice: (p, i) => ({
    heading: 'INVOICE', subtitle: `INV-2026-${String(i + 1).padStart(4, '0')}`,
    lines: [`From: ${p.company}`, `To: ${PERSONAS[(i + 5) % 10].company}`, '', 'DESCRIPTION                  QTY       RATE       AMOUNT', `${['Web Design Services', 'Brand Strategy Package', 'Consulting Retainer', 'Software Development', 'Marketing Campaign'][i % 5]}   1     ${[4500, 8500, 3200, 12000, 6500][i % 5]}.00    $${[4500, 8500, 3200, 12000, 6500][i % 5]}.00`, '', `Subtotal: $${[4500, 8500, 3200, 12000, 6500][i % 5]}.00`, 'Tax (8%): ' + `$${Math.round([4500, 8500, 3200, 12000, 6500][i % 5] * 0.08)}.00`, `Total Due: $${Math.round([4500, 8500, 3200, 12000, 6500][i % 5] * 1.08)}.00`, '', 'Payment Terms: Net 30', 'Thank you for your business!'],
  }),
  certificate: (p, i) => ({
    heading: 'Certificate of Achievement', subtitle: '',
    lines: ['This certificate is proudly presented to', `${p.first} ${p.last}`, `In recognition of outstanding contributions and exceptional dedication to ${p.company}`, '', `Awarded on ${['March 15, 2026', 'June 1, 2026', 'September 10, 2026', 'December 5, 2026'][i % 4]}`, '', `_______________________\n${p.first} ${p.last}\n${p.title}`],
  }),
  'social-post': (_, i) => ({
    heading: ['Transform Your Business Today', 'Behind the Scenes', 'Big News Coming Soon', 'Client Spotlight', 'Team Feature'][i % 5],
    subtitle: ['Drive growth with innovative solutions', 'Every great project starts with a sketch', 'Something extraordinary is brewing', 'Real results for real businesses', 'Meet the people behind the work'][i % 5],
    lines: ['', `✨ ${['We believe in delivering excellence every day.', 'Innovation is at the heart of everything we do.', 'Your success is our mission and motivation.', 'Great design speaks louder than words.', 'Building better solutions for a brighter future.'][i % 5]}`, '', '👇 Drop a comment below!', `#${['innovation', 'design', 'growth', 'success', 'teamwork'][i % 5]} #digital #creativity #business`],
  }),
  logo: (p, i) => ({
    heading: p.company, subtitle: 'Brand Identity Concept',
    lines: [`Industry: ${['Professional Services', 'Creative Agency', 'Technology', 'Consulting', 'Brand Strategy'][i % 5]}`, 'Design Direction: Modern & Minimal', `Primary Palette: ${[['#1a237e', '#ff6f61'], ['#0d47a1', '#00bfa5'], ['#311b92', '#ffab00'], ['#004d40', '#80cbc4'], ['#b71c1c', '#ffb74d']][i % 5].join(' · ')}`, 'Typography: Clean sans-serif with geometric precision', 'Versatile across digital and print media'],
  }),
  flyer: (_, i) => ({
    heading: ['SUMMER FESTIVAL 2026', 'GRAND OPENING', 'WORKSHOP SERIES', 'CHARITY GALA', 'PRODUCT LAUNCH'][i % 5],
    subtitle: ['Celebrate the season with us!', 'You are cordially invited', 'Learn. Grow. Connect.', 'Making a difference together', 'The future is here'][i % 5],
    lines: ['', `📅 ${['Saturday, July 15', 'Friday, June 10', 'Every Tuesday', 'Saturday, August 20', 'Thursday, September 8'][i % 5]}`, `📍 ${['Riverside Park', 'Convention Center', 'Community Hall', 'Grand Ballroom', 'Innovation Hub'][i % 5]}`, `⏰ ${['11 AM - 9 PM', '10 AM - 6 PM', '6 PM - 9 PM', '7 PM - Midnight', '4 PM - 8 PM'][i % 5]}`, '', 'FREE ENTRY · ALL WELCOME', 'For more info: www.eventinfo.com'],
  }),
  poster: (_, i) => ({
    heading: ['WOMEN IN TECH', 'DESIGN FOR GOOD', 'FUTURE OF WORK', 'LEADERSHIP CONFERENCE', 'STARTUP SUMMIT'][i % 5],
    subtitle: ['Empower. Connect. Inspire.', 'Design with purpose.', 'Adapt. Thrive. Grow.', 'Lead with vision.', 'Launch. Scale. Succeed.'][i % 5],
    lines: ['', `🗓 ${['March 8-10, 2026', 'April 22-24, 2026', 'May 15-17, 2026', 'June 5-7, 2026', 'July 12-14, 2026'][i % 5]}`, `📍 ${['Convention Center, NYC', 'Design Museum, SF', 'Innovation Lab, Austin', 'Business Hub, Chicago', 'Tech Park, Seattle'][i % 5]}`, '', 'Keynote Speakers · Workshops · Networking', 'Register now at www.summitevent.com'],
  }),
  brochure: (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['ABOUT US', `${['We transform ideas into measurable impact.', 'Crafting solutions that drive business forward.', 'Building brands that endure and inspire.', 'Your success is our singular mission.', 'Strategy, design, execution — delivered.'][i % 5]}`, 'OUR SERVICES', `${['Digital Strategy · Brand Identity · Web Development', 'UX Design · Content Strategy · Marketing Automation', 'Consulting · Brand Positioning · Creative Direction', 'Product Design · Growth Strategy · Analytics', 'Full-Service Agency · End-to-End Delivery'][i % 5]}`, '', 'CONTACT', `${p.address}\n${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com\n+1 (212) 555-0100`],
  }),
  receipt: (p, i) => ({
    heading: p.company, subtitle: 'Payment Receipt',
    lines: ['', `Receipt #: RCP-2026-${String(i + 1).padStart(4, '0')}`, `Date: ${['June 15, 2026', 'July 3, 2026', 'August 20, 2026', 'September 12, 2026', 'October 1, 2026'][i % 5]}`, '', `Item: ${['Consulting Services', 'Design Package', 'Software License', 'Workshop Tickets', 'Monthly Retainer'][i % 5]}`, `Amount: $${[(1200).toFixed(2), (3500).toFixed(2), (800).toFixed(2), (250).toFixed(2), (5000).toFixed(2)][i % 5]}`, `Payment: ${['Visa **** 4242', 'Mastercard **** 7890', 'Bank Transfer', 'PayPal', 'Cash'][i % 5]}`, '', 'Thank you for your payment!'],
  }),
  letterhead: (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: [p.address, `${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com · +1 (212) 555-0100`, `www.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, '', '', '', '', '', '', 'Confidentiality Notice: This communication contains confidential information.'],
  }),
  website: (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['HOME  |  ABOUT  |  SERVICES  |  PORTFOLIO  |  BLOG  |  CONTACT', '', 'WELCOME', `${['We build digital experiences that drive growth.', 'Your brand deserves exceptional design.', 'Transforming ideas into digital reality.', 'Modern solutions for modern businesses.', 'Where innovation meets craftsmanship.'][i % 5]}`, '', 'OUR SERVICES', 'Web Design & Development · E-Commerce · SEO · Brand Strategy · Content Marketing', '', 'GET IN TOUCH', `[ 📞 Contact ]  [ 📧 Email ]  [ 💬 Live Chat ]`],
  }),
  'company-profile': (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['ABOUT US', `${['We are a leading firm dedicated to delivering exceptional value.', 'Founded on principles of integrity, innovation, and impact.', 'Trusted by hundreds of clients across the globe.', 'Our team brings decades of combined expertise.', 'We turn ambitious visions into measurable outcomes.'][i % 5]}`, '', 'OUR MISSION', 'To deliver excellence through innovation, integrity, and unwavering commitment to client success.', '', 'BY THE NUMBERS', `${200 + i * 50}+ Clients  ·  ${500 + i * 100}+ Projects  ·  ${15 + i}+ Years of Excellence`],
  }),
  'business-proposal': (p, i) => ({
    heading: 'BUSINESS PROPOSAL', subtitle: `Prepared for ${PERSONAS[(i + 3) % 10].company}`,
    lines: [`From: ${p.company}`, '', 'PROJECT OVERVIEW', `${['Digital Transformation Initiative', 'Brand Identity Refresh', 'Cloud Infrastructure Migration', 'Growth Acceleration Program', 'Marketing Optimization'][i % 5]}`, '', 'SCOPE OF WORK', 'Phase 1: Discovery & Audit (2 weeks)\nPhase 2: Strategy & Planning (3 weeks)\nPhase 3: Execution (6 weeks)\nPhase 4: Review & Handover (1 week)', '', `INVESTMENT: $${[(45000), (28000), (75000), (95000), (55000)][i % 5]}`, 'TIMELINE: 12 weeks'],
  }),
  presentation: (_, i) => ({
    heading: ['Q1 GROWTH REVIEW', 'Q2 STRATEGY REVIEW', 'Q3 PERFORMANCE REVIEW', 'Q4 INNOVATION REVIEW', 'ANNUAL BRIEFING'][i % 5],
    subtitle: ['Executive Summary', 'Board Presentation', 'Leadership Briefing', 'Investor Update', 'All-Hands Meeting'][i % 5],
    lines: ['', 'KEY HIGHLIGHTS', `• Revenue grew ${[35, 42, 28, 51, 67][i % 5]}% YoY`, `• Customer base expanded by ${[22, 18, 31, 25, 40][i % 5]}%`, '• Launched 3 new products to market', '• Team grew from 45 to 65 members', '', 'STRATEGIC PRIORITIES', '1. Expand into new geographic markets\n2. Accelerate product innovation pipeline\n3. Deepen customer relationships\n4. Build operational excellence'],
  }),
  menu: (_, i) => ({
    heading: [`TRATTORIA ROSA`, 'BISTRO VERDI', 'THE NORD KITCHEN', 'PRIME GRILL', 'CAFE MIA'][i % 5],
    subtitle: `${['Authentic Italian', 'Modern American', 'Nordic', 'Prime Steakhouse', 'Mediterranean'][i % 5]} Cuisine`,
    lines: ['APPETIZERS', `Bruschetta al Pomodoro — $${[12, 14, 11, 13, 15][i % 5]}`, `Calamari Fritti — $${[14, 16, 13, 15, 17][i % 5]}`, 'MAIN COURSES', `Pasta Primavera — $${[22, 24, 21, 26, 23][i % 5]}`, `Grilled Norwegian Salmon — $${[32, 34, 30, 36, 33][i % 5]}`, 'DESSERTS', `Tiramisu — $${[10, 12, 9, 11, 13][i % 5]}`, 'BEVERAGES', `Espresso — $4 · Wine — $${[9, 12, 10, 14, 11][i % 5]} · Cocktails — $${[14, 16, 13, 15, 17][i % 5]}`],
  }),
  'email-signature': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: [p.company, `📧 ${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, '📞 +1 (212) 555-0100', `🌐 www.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, p.address],
  }),
  'id-card': (p, i) => ({
    heading: p.company, subtitle: 'EMPLOYEE IDENTIFICATION',
    lines: ['', `${p.first} ${p.last}`, p.title, `ID: EMP-${String(1000 + i * 100).padStart(4, '0')}`, '', 'Security Clearance: Level 3\nIssued: January 2026\nExpires: January 2029'],
  }),
  'event-invitation': (_, i) => ({
    heading: ['You are cordially invited', 'Join us for an evening of elegance', 'Mark your calendar', 'Save the date', 'You are invited!'][i % 5],
    subtitle: `${['Annual Gala', 'Summer Soirée', 'Networking Mixer', 'Awards Ceremony', 'Art Opening'][i % 5]} 2026`,
    lines: ['', `Hosted by ${PERSONAS[i % 10].company}`, '', `${['Saturday, June 15, 2026 · 7:00 PM', 'Friday, July 20, 2026 · 6:30 PM', 'Thursday, August 10, 2026 · 6:00 PM', 'Saturday, September 25, 2026 · 7:30 PM', 'Friday, October 12, 2026 · 7:00 PM'][i % 5]}`, `${['The Ritz-Carlton, Grand Ballroom', 'The Modern Art Museum', 'Skyline Terrace, Downtown', 'Historic Guild Hall', 'Sunset Pavilion'][i % 5]}`, '', 'RSVP by May 30 · reception@event.com · (212) 555-0199'],
  }),
  'social-banner': (p, i) => ({
    heading: p.company, subtitle: ['Explore Further. Travel Lighter.', 'Create Without Limits.', 'Transform Your Business.', 'Lead with Confidence.', 'Design the Future.'][i % 5],
    lines: ['', `${['Discover premium solutions for modern businesses', 'Unlock your team\'s full creative potential', 'Accelerate growth with data-driven strategies', 'Build a brand that commands attention', 'Innovate faster with cutting-edge tools'][i % 5]}`, '', 'Learn more at our website', '#BusinessGrowth #Innovation #Excellence'],
  }),
  report: (_, i) => ({
    heading: ['ANNUAL SUSTAINABILITY REPORT', 'QUARTERLY BUSINESS REVIEW', 'MARKET ANALYSIS REPORT', 'CUSTOMER INSIGHTS REPORT', 'OPERATIONAL EFFICIENCY AUDIT'][i % 5],
    subtitle: [`FY 2025-2026 · ${PERSONAS[i % 10].company}`, `Q${[1, 2, 3, 4][i % 4]} 2026 · ${PERSONAS[i % 10].company}`, `H1 2026 · ${PERSONAS[i % 10].company}`, `2025 Annual · ${PERSONAS[i % 10].company}`, `Q4 2025 · ${PERSONAS[i % 10].company}`][i % 5],
    lines: ['EXECUTIVE SUMMARY', `${['Revenue increased 34% to $12.4M', 'Customer satisfaction scored 4.8/5.0', 'Market share grew to 18.5%', 'Operational costs reduced by 22%', 'Carbon emissions decreased by 18%'][i % 5]}`, '', 'KEY METRICS', `Revenue: $${[(12.4), (8.2), (15.6), (5.9), (22.1)][i % 5]}M  ·  Growth: ${[34, 28, 42, 19, 51][i % 5]}%`, `Active Customers: ${[1200, 850, 2100, 560, 3400][i % 5]}  ·  NPS: ${[72, 68, 78, 65, 82][i % 5]}`, '', 'OUTLOOK', 'Strong momentum expected to continue into next fiscal year with planned expansion into three new markets.'],
  }),
  quotation: (p, i) => ({
    heading: 'QUOTATION', subtitle: `QTN-2026-${String(i + 1).padStart(4, '0')}`,
    lines: [`From: ${p.company}`, `To: ${PERSONAS[(i + 7) % 10].company}`, '', 'ITEM                    QTY     UNIT PRICE     TOTAL', `${['Professional Services Package', 'Software License (Annual)', 'Design & Branding Bundle', 'Consulting Retainer (Monthly)', 'Implementation Services'][i % 5]}    1     $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00     $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00`, '', `Subtotal: $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00`, `Total: $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00`, '', 'Valid until: April 15, 2026', 'Payment Terms: 50% upfront, 50% on completion'],
  }),
  'qr-code': (_, i) => ({
    heading: 'SCAN ME', subtitle: `${['View our menu', 'See portfolio', 'Shop now', 'RSVP today', 'Browse our work'][i % 5]}`,
    lines: ['', '📱 Scan this QR code with your phone camera', '', '🔗 www.example.com/scan', '', 'Powered by Digital Agency Platform'],
  }),
  'brand-kit': (p, i) => ({
    heading: 'BRAND IDENTITY KIT', subtitle: p.company,
    lines: ['BRAND OVERVIEW', `${['A complete visual identity system for modern brands.', 'Comprehensive brand guidelines for consistent communication.', 'Your brand, elevated to its full potential.', 'Every element crafted with purpose and precision.', 'A unified brand experience across all touchpoints.'][i % 5]}`, '', 'ASSETS INCLUDED', '• Primary & Secondary Logo Variations\n• Full Color Palette with hex codes\n• Typography System (Headings + Body)\n• Iconography Guidelines\n• Brand Voice & Tone Guide', '', `Prepared for: ${p.company}\nDate: ${['March 2026', 'June 2026', 'September 2026', 'December 2026'][i % 4]}`],
  }),
  portfolio: (p, i) => ({
    heading: `${p.first} ${p.last}`, subtitle: `${p.title} · ${p.company}`,
    lines: ['SELECTED WORKS', `1. ${['Brand Identity — Nexaflow Inc.', 'Web Platform — Pixel & Code Labs', 'Campaign Strategy — Rivera Group', 'Product Launch — Kim Technologies', 'Environmental Design — Nakamura Studio'][i % 5]}`, `2. ${['Rebrand — Torres & Partners', 'Mobile App — Brooks Logistics', 'Content Strategy — Hart & Co.', 'Visual Identity — Voss & Sterling', 'UX Research — Mitchell & Assoc.'][i % 5]}`, `3. ${['Packaging Design — Rose Boutique', 'Website Redesign — Prime Grill', 'Annual Report — Nexaflow Inc.', 'Social Campaign — Rivera Group', 'Brand Guidelines — Chen Industries'][i % 5]}`, '', 'CONTACT', `${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com\nwww.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`],
  }),
  'landing-page': (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['HERO SECTION', `${['Transform Your Digital Presence', 'Accelerate Your Business Growth', 'Design Experiences That Matter', 'Build Something Extraordinary', 'Innovate With Confidence'][i % 5]}`, '', 'FEATURES', '✓ Modern, responsive design\n✓ Lightning-fast performance\n✓ SEO-optimized architecture\n✓ Easy content management', '', 'CTA', '[ 🚀 Get Started Today ]      [ 📞 Schedule a Demo ]'],
  }),
};

const TAGLINES = [
  'Excellence delivered daily.', 'Where creativity meets results.',
  'Building the future, one line at a time.', 'Innovate. Inspire. Impact.',
  'Strategy that speaks volumes.', 'Design with purpose.',
  'Ideas worth sharing.', 'Precision in every detail.',
  'Your vision, our expertise.', 'Beyond expectations.',
];

const STYLE_MAP: Record<string, string[]> = {
  modern: ['modern-blue', 'ocean-teal', 'indigo-deep'],
  corporate: ['corporate-navy', 'slate-professional', 'indigo-deep'],
  minimalist: ['minimal-charcoal', 'stone-neutral', 'slate-professional'],
  elegant: ['elegant-terracotta', 'rose-elegant', 'sunset-warm'],
  creative: ['creative-plum', 'amber-creative', 'ocean-teal'],
  luxury: ['luxury-gold', 'emerald-luxury', 'rose-elegant'],
};

function generateFallback(key: string, prompt: string, style?: string): IAITemplateResponse {
  const dims = CANVAS[key] || { w: 800, h: 600 };
  const gen = GENERATORS.find(g => g.key === key);
  const genName = gen?.name || key.replace(/-/g, ' ');

  const promptLower = prompt.toLowerCase();
  const hasKeyword = (words: string[]) => words.some(w => promptLower.includes(w));

  const detectedStyle = hasKeyword(['luxury', 'premium', 'gold', 'exclusive']) ? 'luxury'
    : hasKeyword(['elegant', 'warm', 'refined', 'sophisticated']) ? 'elegant'
    : hasKeyword(['minimal', 'clean', 'simple', 'modern', 'sleek']) ? 'minimalist'
    : hasKeyword(['creative', 'bold', 'playful', 'vibrant']) ? 'creative'
    : hasKeyword(['corporate', 'professional', 'business', 'formal']) ? 'corporate'
    : style || 'modern';

  const paletteKeys = STYLE_MAP[detectedStyle] || STYLE_MAP.modern;
  const palKey = paletteKeys[Math.floor(Math.random() * paletteKeys.length)];
  const colors = PALETTES[palKey] || PALETTES['modern-blue'];
  const fontPair = FONT_PAIRS[palKey] || FONT_PAIRS['modern-blue'];

  const idx = Math.floor(Math.random() * 10);
  const persona = PERSONAS[idx];
  const contentFn = CONTENT_TEMPLATES[key];
  const content = contentFn ? contentFn(persona, idx) : { heading: 'Professional Design', subtitle: 'Premium Quality', lines: ['Your content goes here.', 'Edit directly on the canvas.', 'Professional templates by Digital Agency Platform.'] };

  const pad = Math.round(dims.w * 0.06);
  const els: any[] = [];
  let z = 1;

  els.push({ id: 'el-bg', type: 'shape', x: 0, y: 0, width: dims.w, height: dims.h, rotation: 0, opacity: 1, zIndex: 0, style: {}, content: { fillColor: colors.background, borderRadius: 0 }, locked: true, visible: true });
  els.push({ id: 'el-accent-bar', type: 'shape', x: 0, y: 0, width: dims.w, height: Math.max(5, Math.round(dims.h * 0.012)), rotation: 0, opacity: 1, zIndex: z++, style: {}, content: { fillColor: colors.primary, borderRadius: 0 }, locked: false, visible: true });

  const isPortrait = dims.h > dims.w;
  const fsH = Math.round(dims.h * (isPortrait ? 0.045 : 0.055));
  let yPos = Math.round(dims.h * 0.07);

  els.push({ id: 'el-heading', type: 'text', x: pad, y: yPos, width: dims.w - pad * 2, height: Math.round(fsH * 1.3), rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${fsH}px`, fontWeight: '700', fontFamily: fontPair.heading, lineHeight: '1.2', letterSpacing: '0' }, content: { text: content.heading, color: colors.text }, locked: false, visible: true });
  yPos += Math.round(fsH * 1.5);

  if (content.subtitle) {
    const fsSub = Math.round(dims.h * 0.028);
    els.push({ id: 'el-subtitle', type: 'text', x: pad, y: yPos, width: dims.w - pad * 2, height: Math.round(fsSub * 1.4), rotation: 0, opacity: 0.75, zIndex: z++, style: { fontSize: `${fsSub}px`, fontWeight: '400', fontFamily: fontPair.body, lineHeight: '1.4' }, content: { text: content.subtitle, color: colors.secondary }, locked: false, visible: true });
    yPos += Math.round(fsSub * 1.6);
  }

  const dividerY = yPos + Math.round(dims.h * 0.01);
  const dividerH = Math.max(3, Math.round(dims.h * 0.005));
  els.push({ id: 'el-divider', type: 'shape', x: pad, y: dividerY, width: Math.round(dims.w * 0.12), height: dividerH, rotation: 0, opacity: 1, zIndex: z++, style: {}, content: { fillColor: colors.primary, borderRadius: 2 }, locked: false, visible: true });
  yPos = dividerY + Math.round(dims.h * 0.035);

  const fsB = Math.round(dims.h * 0.022);
  for (const line of content.lines) {
    if (yPos + fsB > dims.h - pad) break;
    const isMulti = line.includes('\n');
    const lineHeight = isMulti ? line.split('\n').length * Math.round(fsB * 1.6) : Math.round(fsB * 1.4);
    if (yPos + lineHeight > dims.h - pad) break;
    const isUppercase = line === line.toUpperCase() && line.length > 3;
    els.push({ id: `el-body-${z}`, type: 'text', x: pad, y: yPos, width: dims.w - pad * 2, height: lineHeight, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${isUppercase ? Math.round(fsB * 0.95) : fsB}px`, fontWeight: isUppercase ? '600' : '400', fontFamily: fontPair.body, lineHeight: '1.5', textTransform: isUppercase ? 'uppercase' as any : 'none' as any, letterSpacing: isUppercase ? '0.05em' : '0' }, content: { text: line, color: isUppercase ? colors.text : colors.secondary }, locked: false, visible: true });
    yPos += lineHeight + 4;
  }

  return {
    designState: { generatorKey: key, themeId: 'ai-generated', colors, fonts: fontPair, sections: {}, elements: els, metadata: { width: dims.w, height: dims.h, orientation: dims.w >= dims.h ? 'landscape' : 'portrait' } },
    name: STYLE_NAMES[palKey] || 'Professional Template',
    description: `Professional ${genName} template with ${detectedStyle} design — ${content.heading.toLowerCase()}. Realistic placeholder content, ready to customize.`,
    style: detectedStyle,
    provider: 'fallback',
    model: 'deterministic',
  };
}

export async function generateAITemplate(
  key: string,
  prompt: string,
  options: { style?: string; layoutType?: string; palette?: string[]; model?: string } = {}
): Promise<IAITemplateResponse> {
  const gen = GENERATORS.find(g => g.key === key);
  if (!gen) throw new Error(`Generator '${key}' not found`);

  const systemPrompt = buildDesignSystemPrompt(key, options.style);
  const userPrompt = prompt || `Create a professional ${gen.name} template${options.style ? ` in ${options.style} style` : ''}${options.layoutType ? ` with ${options.layoutType} layout` : ''}.`;

  let result: AIProviderResult | null = null;

  const providers = [
    { fn: callOpenAI, model: 'gpt-4o' },
    { fn: callClaude, model: 'claude-3.5-sonnet' },
    { fn: callGemini, model: 'gemini-1.5-pro' },
  ];

  for (const p of providers) {
    if (options.model && p.model !== options.model && !options.model.startsWith(p.model)) continue;
    result = await p.fn(userPrompt, systemPrompt);
    if (result) break;
  }

  if (result) {
    const parsed = extractJson(result.content);
    if (parsed) {
      const validated = validateDesignState(parsed, key);
      if (validated) {
        return {
          designState: validated,
          name: parsed.name || 'AI-Generated Template',
          description: parsed.description || `Professional ${gen.name} template by AI`,
          style: parsed.style || options.style || 'modern',
          provider: result.provider,
          model: result.model,
        };
      }
    }
  }

  return generateFallback(key, prompt, options.style);
}

export function isRedesignRequest(text: string): boolean {
  const lower = text.toLowerCase().trim();
  const keywords = [
    'redesign', 'make it', 'change layout', 'change design', 'new design',
    'different style', 'different look', 'modernize', 'restyle', 'revamp',
    'transform', 'overhaul', 'refresh the design', 'make this look',
    'make it modern', 'make it minimalist', 'make it corporate',
    'make it elegant', 'make it creative', 'make it luxury',
    'make it dark', 'make it bold', 'make it clean', 'make it premium',
    'give it a', 'change the style', 'change the theme', 'change colors',
    'switch to', 'try a', 'can you make it', 'could you make it',
  ];
  return keywords.some(kw => lower.includes(kw));
}
