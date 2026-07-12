import { IDesignState, IDesignElement, IAITemplateResponse } from '@digital-agency/shared';
import { GENERATORS } from '@digital-agency/shared';

export type TemplateStyle = 'corporate' | 'minimalist' | 'creative' | 'luxury' | 'modern' | 'vintage' | 'elegant' | 'dark' | 'neon' | 'magazine';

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

interface StyleProfile {
  id: TemplateStyle; name: string; description: string;
  primary: string; secondary: string; accent: string; background: string; text: string;
  headingFont: string; bodyFont: string;
  accentHeight: number; dividerW: number; radius: number; letterSpacing: string; headingWeight: string;
  decoColor: string; decoOpacity: number; patternType: 'dots' | 'lines' | 'circles' | 'none';
  isDark: boolean;
}

const STYLES: Record<TemplateStyle, StyleProfile> = {
  corporate: {
    id: 'corporate', name: 'Corporate Commander', description: 'Trusted navy, gold accents, formal structure',
    primary: '#1e3a5f', secondary: '#475569', accent: '#c9a84c', background: '#f8fafc', text: '#1e293b',
    headingFont: 'Playfair Display', bodyFont: 'Inter',
    accentHeight: 6, dividerW: 90, radius: 4, letterSpacing: '0.03em', headingWeight: '700',
    decoColor: '#1e3a5f', decoOpacity: 0.06, patternType: 'lines', isDark: false,
  },
  minimalist: {
    id: 'minimalist', name: 'Minimal Edge', description: 'Clean lines, max whitespace, charcoal accents',
    primary: '#18181b', secondary: '#71717a', accent: '#e4e4e7', background: '#fafafa', text: '#18181b',
    headingFont: 'Space Grotesk', bodyFont: 'Inter',
    accentHeight: 3, dividerW: 60, radius: 0, letterSpacing: '0.05em', headingWeight: '600',
    decoColor: '#18181b', decoOpacity: 0.04, patternType: 'none', isDark: false,
  },
  creative: {
    id: 'creative', name: 'Creative Spark', description: 'Bold purple, coral energy, playful accents',
    primary: '#7c3aed', secondary: '#f43f5e', accent: '#fbbf24', background: '#fdf8f6', text: '#0c0a09',
    headingFont: 'Poppins', bodyFont: 'Inter',
    accentHeight: 8, dividerW: 120, radius: 12, letterSpacing: '0.02em', headingWeight: '800',
    decoColor: '#7c3aed', decoOpacity: 0.08, patternType: 'circles', isDark: false,
  },
  luxury: {
    id: 'luxury', name: 'Luxury Gold', description: 'Dark elegance, gold trim, refined serif',
    primary: '#111827', secondary: '#78716c', accent: '#d4a574', background: '#faf8f5', text: '#1c1917',
    headingFont: 'Playfair Display', bodyFont: 'Montserrat',
    accentHeight: 5, dividerW: 80, radius: 2, letterSpacing: '0.08em', headingWeight: '700',
    decoColor: '#d4a574', decoOpacity: 0.1, patternType: 'dots', isDark: false,
  },
  modern: {
    id: 'modern', name: 'Modern Blueprint', description: 'Clean blue, teal energy, contemporary',
    primary: '#2563eb', secondary: '#64748b', accent: '#06b6d4', background: '#ffffff', text: '#0f172a',
    headingFont: 'Inter', bodyFont: 'Inter',
    accentHeight: 5, dividerW: 100, radius: 6, letterSpacing: '0.01em', headingWeight: '700',
    decoColor: '#2563eb', decoOpacity: 0.05, patternType: 'circles', isDark: false,
  },
  vintage: {
    id: 'vintage', name: 'Vintage Charm', description: 'Warm terracotta, cream background, classic serifs',
    primary: '#7c2d12', secondary: '#57534e', accent: '#d6d3d1', background: '#faf7f4', text: '#292524',
    headingFont: 'DM Serif Display', bodyFont: 'Lora',
    accentHeight: 4, dividerW: 100, radius: 2, letterSpacing: '0.04em', headingWeight: '700',
    decoColor: '#7c2d12', decoOpacity: 0.06, patternType: 'dots', isDark: false,
  },
  elegant: {
    id: 'elegant', name: 'Elegant Rose', description: 'Blush rose, gold accents, graceful refinement',
    primary: '#8b5e83', secondary: '#c9a7b0', accent: '#d4af37', background: '#fdfbf7', text: '#2d2327',
    headingFont: 'Playfair Display', bodyFont: 'Lato',
    accentHeight: 4, dividerW: 70, radius: 8, letterSpacing: '0.05em', headingWeight: '700',
    decoColor: '#d4af37', decoOpacity: 0.08, patternType: 'circles', isDark: false,
  },
  dark: {
    id: 'dark', name: 'Dark Prestige', description: 'Deep charcoal, electric blue, premium dark mode',
    primary: '#0f172a', secondary: '#334155', accent: '#38bdf8', background: '#0b0f19', text: '#f1f5f9',
    headingFont: 'Inter', bodyFont: 'Inter',
    accentHeight: 6, dividerW: 90, radius: 6, letterSpacing: '0.02em', headingWeight: '700',
    decoColor: '#38bdf8', decoOpacity: 0.08, patternType: 'lines', isDark: true,
  },
  neon: {
    id: 'neon', name: 'Neon Pulse', description: 'Electric purple, cyan, vibrant event style',
    primary: '#6d28d9', secondary: '#c026d3', accent: '#06b6d4', background: '#0a0a1a', text: '#f8fafc',
    headingFont: 'Space Grotesk', bodyFont: 'Inter',
    accentHeight: 8, dividerW: 130, radius: 16, letterSpacing: '0.04em', headingWeight: '800',
    decoColor: '#06b6d4', decoOpacity: 0.1, patternType: 'circles', isDark: true,
  },
  magazine: {
    id: 'magazine', name: 'Premium Magazine', description: 'Clean editorial, bold headlines, refined sans',
    primary: '#1a1a2e', secondary: '#4a4a5a', accent: '#e94560', background: '#f5f5f0', text: '#16213e',
    headingFont: 'Playfair Display', bodyFont: 'Inter',
    accentHeight: 8, dividerW: 120, radius: 2, letterSpacing: '0.01em', headingWeight: '900',
    decoColor: '#e94560', decoOpacity: 0.07, patternType: 'lines', isDark: false,
  },
};

const VALID_FONTS = ['Inter', 'Poppins', 'Playfair Display', 'Montserrat', 'Roboto', 'Open Sans', 'DM Serif Display', 'Source Sans Pro', 'Lora', 'Space Grotesk', 'Lato'];

const PERSONAS = [
  { first: 'James', last: 'Mitchell', title: 'Partner & CEO', company: 'Mitchell & Associates', tagline: 'Excellence delivered daily.', address: '200 Madison Ave, New York, NY 10016' },
  { first: 'Elena', last: 'Voss', title: 'Creative Director', company: 'Voss & Sterling Agency', tagline: 'Where creativity meets results.', address: '1 Market Street, San Francisco, CA 94105' },
  { first: 'Marcus', last: 'Chen', title: 'Senior Developer', company: 'Pixel & Code Labs', tagline: 'Building the future, one line at a time.', address: '500 Pine Street, Seattle, WA 98101' },
  { first: 'Aisha', last: 'Patel', title: 'CEO & Founder', company: 'Nexaflow Inc.', tagline: 'Innovate. Inspire. Impact.', address: '233 S Wacker Dr, Chicago, IL 60606' },
  { first: 'Olivia', last: 'Hart', title: 'Brand Strategist', company: 'Hart & Co.', tagline: 'Strategy that speaks volumes.', address: '100 Federal Street, Boston, MA 02110' },
  { first: 'Liam', last: 'Nakamura', title: 'Principal Architect', company: 'Nakamura Design Studio', tagline: 'Design with purpose.', address: '1007 Pearl Street, Boulder, CO 80302' },
  { first: 'Sophia', last: 'Rivera', title: 'VP of Marketing', company: 'Rivera Group', tagline: 'Ideas worth sharing.', address: '1201 Main Street, Dallas, TX 75202' },
  { first: 'Noah', last: 'Kim', title: 'Lead Engineer', company: 'Kim Technologies', tagline: 'Precision in every detail.', address: '750 7th Avenue, New York, NY 10019' },
  { first: 'Isabella', last: 'Torres', title: 'Managing Partner', company: 'Torres & Partners', tagline: 'Your vision, our expertise.', address: '355 S Grand Ave, Los Angeles, CA 90071' },
  { first: 'Ethan', last: 'Brooks', title: 'Director of Ops', company: 'Brooks Logistics', tagline: 'Beyond expectations.', address: '101 SW Main Street, Portland, OR 97204' },
];

const TAGLINES = [
  'Excellence delivered daily.', 'Where creativity meets results.',
  'Building the future, one line at a time.', 'Innovate. Inspire. Impact.',
  'Strategy that speaks volumes.', 'Design with purpose.',
  'Ideas worth sharing.', 'Precision in every detail.',
  'Your vision, our expertise.', 'Beyond expectations.',
];

interface GenContent { heading: string; subtitle: string; lines: string[] }

const CONTENT: Record<string, (p: typeof PERSONAS[0], i: number) => GenContent> = {
  'business-card': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: [p.company, p.tagline, `${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, '+1 (212) 555-0100', `www.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`],
  }),
  'cv-resume': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: ['PROFESSIONAL SUMMARY', 'Accomplished executive with 15+ years driving growth and operational excellence across Fortune 500 companies. Proven track record in strategic planning, team building, and revenue expansion.', 'CORE COMPETENCIES', 'Strategic Planning / Team Leadership / P&L Management / Business Development / Operations', 'EXPERIENCE', `${p.company} / ${p.title}\n2018-Present / Led organization through 3x revenue growth\nDrove market expansion into 12 new regions`, 'EDUCATION', 'MBA / Harvard Business School\nB.A. Economics / Princeton University'],
  }),
  resume: (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: ['PROFESSIONAL SUMMARY', 'Results-driven executive with extensive experience in organizational leadership, strategic growth, and operational excellence.', 'EXPERIENCE', `${p.company} / ${p.title}\nLed cross-functional teams to deliver 40% revenue growth`, 'Senior Manager / First Corp\nManaged P&L of $50M with 200+ employees', 'EDUCATION', 'MBA / Stanford University\nB.S. Business Administration / UC Berkeley', 'SKILLS', 'Leadership, Strategy, Operations, Finance, Team Building'],
  }),
  'cover-letter': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: `Application for ${p.title}`,
    lines: [`${p.company}`, 'Dear Hiring Manager,', `I am writing to express my strong interest in the ${p.title} position at ${p.company}. With extensive experience driving impactful results, I am confident I would be a valuable addition to your team.`, 'Throughout my career at leading organizations, I have consistently delivered measurable outcomes - growing revenue, building high-performing teams, and implementing innovative solutions.', 'I would welcome the opportunity to discuss how my background aligns with your needs.', `Sincerely,\n${p.first} ${p.last}`],
  }),
  invoice: (p, i) => ({
    heading: 'INVOICE', subtitle: `INV-2026-${String(i + 1).padStart(4, '0')}`,
    lines: [`From: ${p.company}`, `To: ${PERSONAS[(i + 5) % 10].company}`, '', 'DESCRIPTION                  QTY       RATE       AMOUNT', `${['Web Design Services', 'Brand Strategy', 'Consulting Retainer', 'Software Development', 'Marketing Campaign'][i % 5]}   1     ${[4500, 8500, 3200, 12000, 6500][i % 5]}.00    $${[4500, 8500, 3200, 12000, 6500][i % 5]}.00`, '', `Subtotal: $${[4500, 8500, 3200, 12000, 6500][i % 5]}.00`, `Tax (8%): $${Math.round([4500, 8500, 3200, 12000, 6500][i % 5] * 0.08)}.00`, `Total Due: $${Math.round([4500, 8500, 3200, 12000, 6500][i % 5] * 1.08)}.00`, '', 'Payment Terms: Net 30 / Thank you!'],
  }),
  certificate: (p, i) => ({
    heading: 'Certificate of Achievement', subtitle: '',
    lines: ['This certificate is proudly presented to', `${p.first} ${p.last}`, `In recognition of outstanding contributions and exceptional dedication to ${p.company}`, '', `Awarded on ${['March 15, 2026', 'June 1, 2026', 'September 10, 2026', 'December 5, 2026'][i % 4]}`, '', `_______________________\n${p.first} ${p.last}\n${p.title}`],
  }),
  'social-post': (_, i) => ({
    heading: ['Transform Your Business Today', 'Behind the Scenes', 'Big News Coming Soon', 'Client Spotlight', 'Team Feature'][i % 5],
    subtitle: ['Drive growth with innovative solutions', 'Every great project starts with a sketch', 'Something extraordinary is brewing', 'Real results for real businesses', 'Meet the people behind the work'][i % 5],
    lines: ['', 'We believe in delivering excellence every day by combining creative thinking with technical precision.', '', 'Drop a comment below!', '#innovation #design #growth #success #digital'],
  }),
  flyer: (_, i) => ({
    heading: ['SUMMER FESTIVAL 2026', 'GRAND OPENING', 'WORKSHOP SERIES', 'CHARITY GALA', 'PRODUCT LAUNCH'][i % 5],
    subtitle: ['Celebrate the season with us!', 'You are cordially invited', 'Learn. Grow. Connect.', 'Making a difference together', 'The future is here'][i % 5],
    lines: ['', `${['Saturday, July 15', 'Friday, June 10', 'Every Tuesday', 'Saturday, August 20', 'Thursday, September 8'][i % 5]}`, `${['Riverside Park', 'Convention Center', 'Community Hall', 'Grand Ballroom', 'Innovation Hub'][i % 5]}`, `${['11 AM - 9 PM', '10 AM - 6 PM', '6 PM - 9 PM', '7 PM - Midnight', '4 PM - 8 PM'][i % 5]}`, '', 'FREE ENTRY / ALL WELCOME / Register today'],
  }),
  poster: (_, i) => ({
    heading: ['WOMEN IN TECH SUMMIT', 'DESIGN FOR GOOD', 'FUTURE OF WORK', 'LEADERSHIP CONFERENCE', 'STARTUP AWARDS'][i % 5],
    subtitle: ['Empower. Connect. Inspire.', 'Design with purpose.', 'Adapt. Thrive. Grow.', 'Lead with vision.', 'Launch. Scale. Succeed.'][i % 5],
    lines: ['', `${['March 8-10, 2026', 'April 22-24, 2026', 'May 15-17, 2026', 'June 5-7, 2026', 'July 12-14, 2026'][i % 5]}`, `${['Convention Center, NYC', 'Design Museum, SF', 'Innovation Lab, Austin', 'Business Hub, Chicago', 'Tech Park, Seattle'][i % 5]}`, '', 'Keynote Speakers / Workshops / Networking', 'Register at www.summitevent.com'],
  }),
  brochure: (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['ABOUT US', `${['We transform ideas into measurable impact.', 'Crafting solutions that drive business forward.', 'Building brands that endure and inspire.', 'Your success is our singular mission.', 'Strategy, design, execution - delivered.'][i % 5]}`, 'OUR SERVICES', `${['Digital Strategy / Brand Identity / Web Development', 'UX Design / Content Strategy / Marketing Automation', 'Consulting / Brand Positioning / Creative Direction', 'Product Design / Growth Strategy / Analytics', 'Full-Service Agency / End-to-End Delivery'][i % 5]}`, '', 'CONTACT', `${p.address}\n${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com\n+1 (212) 555-0100`],
  }),
  receipt: (p, i) => ({
    heading: p.company, subtitle: 'Payment Receipt',
    lines: ['', `Receipt #: RCP-2026-${String(i + 1).padStart(4, '0')}`, `Date: ${['June 15, 2026', 'July 3, 2026', 'August 20, 2026', 'September 12, 2026', 'October 1, 2026'][i % 5]}`, '', `Item: ${['Consulting Services', 'Design Package', 'Software License', 'Workshop Tickets', 'Monthly Retainer'][i % 5]}`, `Amount: $${[(1200).toFixed(2), (3500).toFixed(2), (800).toFixed(2), (250).toFixed(2), (5000).toFixed(2)][i % 5]}`, `Payment: ${['Visa **** 4242', 'Mastercard **** 7890', 'Bank Transfer', 'PayPal', 'Cash'][i % 5]}`, '', 'Thank you for your payment!'],
  }),
  letterhead: (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: [p.address, `${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com / +1 (212) 555-0100`, `www.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`],
  }),
  menu: (_, i) => ({
    heading: `${['TRATTORIA ROSA', 'BISTRO VERDI', 'THE NORD KITCHEN', 'PRIME GRILL', 'CAFE MIA'][i % 5]}`, subtitle: `${['Authentic Italian', 'Modern American', 'Nordic', 'Prime Steakhouse', 'Mediterranean'][i % 5]} Cuisine`,
    lines: ['APPETIZERS', `Bruschetta al Pomodoro - $${[12, 14, 11, 13, 15][i % 5]}`, `Calamari Fritti - $${[14, 16, 13, 15, 17][i % 5]}`, 'MAIN COURSES', `Pasta Primavera - $${[22, 24, 21, 26, 23][i % 5]}`, `Grilled Salmon - $${[32, 34, 30, 36, 33][i % 5]}`, 'DESSERTS', `Tiramisu - $${[10, 12, 9, 11, 13][i % 5]}`, 'BEVERAGES', `Espresso - $4 / Wine - $${[9, 12, 10, 14, 11][i % 5]}`],
  }),
  'email-signature': (p) => ({
    heading: `${p.first} ${p.last}`, subtitle: p.title,
    lines: [p.company, `${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`, '+1 (212) 555-0100', `www.${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`],
  }),
  'id-card': (p, i) => ({
    heading: p.company, subtitle: 'EMPLOYEE IDENTIFICATION',
    lines: ['', `${p.first} ${p.last}`, p.title, `ID: EMP-${String(1000 + i * 100).padStart(4, '0')}`, '', 'Security: Level 3\nIssued: January 2026'],
  }),
  'event-invitation': (_, i) => ({
    heading: ['You are cordially invited', 'Join us for an evening of elegance', 'Mark your calendar', 'Save the date', 'You are invited!'][i % 5],
    subtitle: `${['Annual Gala', 'Summer Soiree', 'Networking Mixer', 'Awards Ceremony', 'Art Opening'][i % 5]} 2026`,
    lines: ['', `Hosted by ${PERSONAS[i % 10].company}`, '', `${['Saturday, June 15 / 7:00 PM', 'Friday, July 20 / 6:30 PM', 'Thursday, August 10 / 6:00 PM', 'Saturday, September 25 / 7:30 PM', 'Friday, October 12 / 7:00 PM'][i % 5]}`, `${['The Ritz-Carlton, Grand Ballroom', 'The Modern Art Museum', 'Skyline Terrace, Downtown', 'Historic Guild Hall', 'Sunset Pavilion'][i % 5]}`, '', 'RSVP by May 30 / reception@event.com'],
  }),
  'social-banner': (p, i) => ({
    heading: p.company, subtitle: ['Explore Further. Travel Lighter.', 'Create Without Limits.', 'Transform Your Business.', 'Lead with Confidence.', 'Design the Future.'][i % 5],
    lines: ['', `${['Discover premium solutions for modern businesses', 'Unlock your team full creative potential', 'Accelerate growth with data-driven strategies', 'Build a brand that commands attention', 'Innovate faster with cutting-edge tools'][i % 5]}`, '', 'Learn more at our website', '#BusinessGrowth #Innovation #Excellence'],
  }),
  report: (_, i) => ({
    heading: ['ANNUAL SUSTAINABILITY REPORT', 'QUARTERLY BUSINESS REVIEW', 'MARKET ANALYSIS REPORT', 'CUSTOMER INSIGHTS REPORT', 'OPERATIONAL EFFICIENCY AUDIT'][i % 5],
    subtitle: 'FY 2025-2026',
    lines: ['EXECUTIVE SUMMARY', `${['Revenue increased 34% to $12.4M driven by strategic expansion', 'Customer satisfaction scored 4.8/5.0 across all segments', 'Market share grew to 18.5% with new product launches', 'Operational costs reduced by 22% through process optimization', 'Carbon emissions decreased by 18% year over year'][i % 5]}`, '', 'KEY METRICS', `Revenue Growth: ${[34, 28, 42, 19, 51][i % 5]}%  /  NPS: ${[72, 68, 78, 65, 82][i % 5]}`, `Active Customers: ${[1200, 850, 2100, 560, 3400][i % 5]}`, '', 'OUTLOOK', 'Strong momentum expected to continue with expansion into three new markets and continued investment in innovation.'],
  }),
  quotation: (p, i) => ({
    heading: 'QUOTATION', subtitle: `QTN-2026-${String(i + 1).padStart(4, '0')}`,
    lines: [`From: ${p.company}`, `To: ${PERSONAS[(i + 7) % 10].company}`, '', 'ITEM                    QTY     UNIT PRICE     TOTAL', `${['Professional Services', 'Software License', 'Design Bundle', 'Consulting Retainer', 'Implementation'][i % 5]}    1     $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00     $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00`, '', `Subtotal: $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00`, `Total: $${[(2500), (1200), (4800), (3500), (8200)][i % 5]}.00`, '', 'Valid until: April 15, 2026', 'Payment Terms: 50% upfront, 50% on completion'],
  }),
  'qr-code': (_, i) => ({
    heading: 'SCAN ME', subtitle: `${['View our menu', 'See portfolio', 'Shop now', 'RSVP today', 'Browse our work'][i % 5]}`,
    lines: ['', 'Scan this QR code with your phone camera', '', 'www.example.com/scan', '', 'Powered by Digital Agency Platform'],
  }),
  'brand-kit': (p, i) => ({
    heading: 'BRAND IDENTITY KIT', subtitle: p.company,
    lines: ['BRAND OVERVIEW', `${['A complete visual identity system for modern brands.', 'Comprehensive brand guidelines for consistent communication.', 'Your brand, elevated to its full potential.', 'Every element crafted with purpose and precision.', 'A unified brand experience across all touchpoints.'][i % 5]}`, '', 'ASSETS INCLUDED', 'Primary & Secondary Logo Variations\nFull Color Palette with hex codes\nTypography System (Headings + Body)\nIconography Guidelines\nBrand Voice & Tone Guide', '', `Prepared for: ${p.company}\nDate: ${['March 2026', 'June 2026', 'September 2026', 'December 2026'][i % 4]}`],
  }),
  portfolio: (p, i) => ({
    heading: `${p.first} ${p.last}`, subtitle: `${p.title} / ${p.company}`,
    lines: ['SELECTED WORKS', `1. ${['Brand Identity / Nexaflow Inc.', 'Web Platform / Pixel & Code Labs', 'Campaign Strategy / Rivera Group', 'Product Launch / Kim Technologies', 'Environmental Design / Nakamura Studio'][i % 5]}`, `2. ${['Rebrand / Torres & Partners', 'Mobile App / Brooks Logistics', 'Content Strategy / Hart & Co.', 'Visual Identity / Voss & Sterling', 'UX Research / Mitchell & Assoc.'][i % 5]}`, `3. ${['Packaging Design', 'Website Redesign', 'Annual Report', 'Social Campaign', 'Brand Guidelines'][i % 5]}`, '', 'CONTACT', `${p.first.toLowerCase()}@${p.company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`],
  }),
  'landing-page': (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['HERO SECTION', `${['Transform Your Digital Presence', 'Accelerate Your Business Growth', 'Design Experiences That Matter', 'Build Something Extraordinary', 'Innovate With Confidence'][i % 5]}`, '', 'FEATURES', 'Modern responsive design\nLightning-fast performance\nSEO-optimized architecture\nEasy content management', '', 'CTA', 'Get Started Today / Schedule a Demo'],
  }),
  website: (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['HOME  |  ABOUT  |  SERVICES  |  PORTFOLIO  |  BLOG  |  CONTACT', '', 'WELCOME', `${['We build digital experiences that drive growth.', 'Your brand deserves exceptional design.', 'Transforming ideas into digital reality.', 'Modern solutions for modern businesses.', 'Where innovation meets craftsmanship.'][i % 5]}`, '', 'OUR SERVICES', 'Web Design & Development / E-Commerce / SEO / Brand Strategy / Content Marketing', '', 'GET IN TOUCH', 'Contact / Email / Live Chat'],
  }),
  'company-profile': (p, i) => ({
    heading: p.company, subtitle: TAGLINES[i % TAGLINES.length],
    lines: ['ABOUT US', `${['A leading firm dedicated to delivering exceptional value.', 'Founded on principles of integrity, innovation, and impact.', 'Trusted by hundreds of clients across the globe.', 'Our team brings decades of combined expertise.', 'We turn ambitious visions into measurable outcomes.'][i % 5]}`, '', 'OUR MISSION', 'To deliver excellence through innovation, integrity, and unwavering commitment to client success.', '', 'BY THE NUMBERS', `${200 + i * 50}+ Clients  /  ${500 + i * 100}+ Projects  /  ${15 + i}+ Years of Excellence`],
  }),
  'business-proposal': (p, i) => ({
    heading: 'BUSINESS PROPOSAL', subtitle: `Prepared for ${PERSONAS[(i + 3) % 10].company}`,
    lines: [`From: ${p.company}`, '', 'PROJECT OVERVIEW', `${['Digital Transformation Initiative', 'Brand Identity Refresh', 'Cloud Infrastructure Migration', 'Growth Acceleration Program', 'Marketing Optimization'][i % 5]}`, '', 'SCOPE OF WORK', 'Phase 1: Discovery & Audit (2 weeks)\nPhase 2: Strategy & Planning (3 weeks)\nPhase 3: Execution (6 weeks)\nPhase 4: Review & Handover (1 week)', '', `INVESTMENT: $${[(45000), (28000), (75000), (95000), (55000)][i % 5]}`, 'TIMELINE: 12 weeks'],
  }),
  presentation: (_, i) => ({
    heading: ['Q1 GROWTH REVIEW', 'Q2 STRATEGY REVIEW', 'Q3 PERFORMANCE REVIEW', 'Q4 INNOVATION REVIEW', 'ANNUAL BRIEFING'][i % 5],
    subtitle: ['Executive Summary', 'Board Presentation', 'Leadership Briefing', 'Investor Update', 'All-Hands Meeting'][i % 5],
    lines: ['', 'KEY HIGHLIGHTS', `Revenue grew ${[35, 42, 28, 51, 67][i % 5]}% YoY`, `Customer base expanded by ${[22, 18, 31, 25, 40][i % 5]}%`, 'Launched 3 new products to market', '', 'STRATEGIC PRIORITIES', '1. Expand into new geographic markets\n2. Accelerate product innovation pipeline\n3. Deepen customer relationships\n4. Build operational excellence'],
  }),
  logo: (p, i) => ({
    heading: p.company, subtitle: 'Brand Identity Concept',
    lines: [`Industry: ${['Professional Services', 'Creative Agency', 'Technology', 'Consulting', 'Brand Strategy'][i % 5]}`, 'Design Direction: Modern & Minimal', `Primary Palette: ${[['#1a237e', '#ff6f61'], ['#0d47a1', '#00bfa5'], ['#311b92', '#ffab00'], ['#004d40', '#80cbc4'], ['#b71c1c', '#ffb74d']][i % 5].join(' / ')}`, 'Typography: Clean sans-serif with geometric precision', 'Versatile across digital and print media'],
  }),
};

/* ------------------------------------------------------------------ */
/*  Premium DesignState builder - polished finished templates          */
/* ------------------------------------------------------------------ */

type LayoutMode = 'landscape' | 'portrait-hero' | 'square-center' | 'wide-header' | 'tall-compact';

function getLayoutMode(w: number, h: number): LayoutMode {
  const ratio = w / h;
  if (ratio > 1.6) return 'wide-header';
  if (ratio > 1.15) return 'landscape';
  if (ratio > 0.85) return 'square-center';
  if (h > w * 1.8) return 'tall-compact';
  return 'portrait-hero';
}

function buildDesignState(key: string, s: StyleProfile, content: GenContent, variation: number = 0): IDesignState {
  const dims = CANVAS[key] || { w: 800, h: 600 };
  const { w, h } = dims;
  const pad = Math.round(w * 0.06);
  const layout = getLayoutMode(w, h);
  const els: IDesignElement[] = [];
  let z = 1;

  const headingColor = s.isDark ? '#ffffff' : s.text;

  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0, rot = 0, lock = false) => {
    els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: rot, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: lock, visible: true });
  };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none' as any) => {
    els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt }, content: { text, color }, locked: false, visible: true });
  };

  addShape('el-bg', 0, 0, w, h, s.background, 1, 0, 0, true);

  const bs = Math.round(h * 0.022);
  const h1 = Math.round(h * 0.06);
  const h2 = Math.round(h * 0.035);
  const h3 = Math.round(h * 0.026);
  let yPos: number;

  if (layout === 'landscape') {
    const panelW = Math.round(w * 0.32);
    addShape('el-panel', 0, 0, panelW, h, s.primary, 1, 0);
    addShape('el-panel-accent', panelW - 4, 0, 4, h, s.accent, 0.8, 0);

    const badgeSize = Math.round(Math.min(w, h) * 0.06);
    const badgeLabel = ['PREMIUM', 'NEW', 'PRO'][variation % 3];
    addShape('el-badge', Math.round(panelW * 0.13), Math.round(h * 0.06), badgeSize, badgeSize, s.accent, 1, 9999);
    addText('el-badge-text', Math.round(panelW * 0.13), Math.round(h * 0.06), badgeSize, badgeSize, badgeLabel, '#ffffff', s.bodyFont, Math.round(badgeSize * 0.28), '700', '0', '1');

    addText('el-panel-heading', Math.round(panelW * 0.13), Math.round(h * 0.18), Math.round(panelW * 0.74), Math.round(h1 * 1.3), content.heading, '#ffffff', s.headingFont, h1, s.headingWeight, s.letterSpacing);

    addShape('el-panel-divider', Math.round(panelW * 0.13), Math.round(h * 0.18 + h1 * 1.6), Math.round(panelW * 0.4), 3, s.accent, 0.8, 1);

    if (content.subtitle) {
      addText('el-panel-subtitle', Math.round(panelW * 0.13), Math.round(h * 0.36), Math.round(panelW * 0.74), Math.round(h3 * 1.3), content.subtitle, 'rgba(255,255,255,0.8)', s.bodyFont, h3, '400', '0.02em');
    }

    addShape('el-panel-bottom', 0, h - Math.round(h * 0.06), panelW, Math.round(h * 0.06), s.accent, 1, 0);

    const bodyX = panelW + pad;
    const bodyW = w - bodyX - pad;

    const mainHead = content.lines[0] || '';
    const mainDetail = content.lines.slice(1);
    addText('el-main-heading', bodyX, Math.round(h * 0.08), bodyW, Math.round(h2 * 1.3), mainHead, headingColor, s.headingFont, h2, '700', '0.01em');
    addShape('el-main-divider', bodyX, Math.round(h * 0.08 + h2 * 1.6), Math.round(bodyW * 0.15), 2, s.accent, 0.6, 1);

    yPos = Math.round(h * 0.08 + h2 * 2 + h * 0.03);
    for (const line of mainDetail) {
      if (yPos + bs > h - pad) break;
      const segs = line.split('\n');
      const lh = segs.length * Math.round(bs * 1.5);
      if (yPos + lh > h - pad) break;
      const isUppercase = line === line.toUpperCase() && line.length > 2;
      addText(`el-body-${z}`, bodyX, yPos, bodyW, lh, line, isUppercase ? s.text : s.secondary, isUppercase ? s.headingFont : s.bodyFont, isUppercase ? Math.round(bs * 1.15) : bs, isUppercase ? '700' : '400', isUppercase ? '0.06em' : '0', '1.5', isUppercase ? 'uppercase' : 'none');
      yPos += lh + (segs.length > 1 ? 2 : 6);
      z++;
    }
  }

  else if (layout === 'portrait-hero') {
    addShape('el-hero-bg', 0, 0, w, Math.round(h * 0.28), s.primary, 0.06, 0);

    addText('el-hero-heading', pad, Math.round(h * 0.06), w - pad * 2, Math.round(h1 * 1.3), content.heading, headingColor, s.headingFont, h1, s.headingWeight, s.letterSpacing);

    if (content.subtitle) {
      addText('el-hero-subtitle', pad, Math.round(h * 0.06 + h1 * 1.6), w - pad * 2, Math.round(h3 * 1.3), content.subtitle, s.secondary, s.bodyFont, h3, '400', '0.03em');
    }

    const heroDivY = Math.round(h * 0.06 + h1 * 1.6 + (content.subtitle ? h3 * 1.8 : 0));
    addShape('el-hero-divider', pad, heroDivY, Math.round(w * (s.dividerW / 100)), 3, s.accent, 0.7, 1);

    yPos = heroDivY + Math.round(h * 0.05);

    for (const line of content.lines) {
      if (yPos + bs > h - pad) break;
      const segs = line.split('\n');
      const lh = segs.length * Math.round(bs * 1.5);
      if (yPos + lh > h - pad) break;
      const isUppercase = line === line.toUpperCase() && line.length > 2;
      const isSectionLabel = isUppercase && line.length < 40;

      if (isSectionLabel) {
        addShape(`el-card-${z}`, pad - Math.round(w * 0.015), yPos - 3, w - pad * 2 + Math.round(w * 0.03), lh + 6, s.primary, 1, 4);
      }

      addText(`el-body-${z}`, pad, yPos, w - pad * 2, lh, line, isSectionLabel ? '#ffffff' : s.secondary, isSectionLabel ? s.headingFont : s.bodyFont, isSectionLabel ? Math.round(bs * 1.2) : bs, isSectionLabel ? '700' : '400', isSectionLabel ? '0.06em' : '0', '1.5', isSectionLabel ? 'uppercase' : 'none');
      yPos += lh + (segs.length > 1 ? 2 : 5);
      z++;
      if (isSectionLabel) yPos += Math.round(h * 0.005);
    }

    addShape('el-bottom-accent', 0, h - Math.round(h * 0.008), w, Math.round(h * 0.008), s.accent, 1, 0);

    const ctaW = Math.round(w * 0.22);
    const ctaH = Math.round(h * 0.05);
    addShape('el-cta-bg', Math.round((w - ctaW) / 2), h - Math.round(h * 0.12), ctaW, ctaH, s.accent, 1, Math.round(ctaH * 0.35));
    addText('el-cta-text', Math.round((w - ctaW) / 2), h - Math.round(h * 0.12), ctaW, ctaH, 'GET STARTED', '#ffffff', s.bodyFont, Math.round(ctaH * 0.35), '700', '0.06em', '1');
  }

  else if (layout === 'square-center') {
    const centerX = w / 2;
    const headingSize = Math.round(h * 0.07);

    addShape('el-center-bg', Math.round(w * 0.08), Math.round(h * 0.08), Math.round(w * 0.84), Math.round(h * 0.84), s.primary, 0.04, 8);

    addText('el-center-heading', pad, Math.round(h * 0.15), w - pad * 2, Math.round(headingSize * 1.3), content.heading, headingColor, s.headingFont, headingSize, s.headingWeight, s.letterSpacing, '1.15');

    if (content.subtitle) {
      addText('el-center-subtitle', Math.round(w * 0.1), Math.round(h * 0.15 + headingSize * 1.6), Math.round(w * 0.8), Math.round(h3 * 1.4), content.subtitle, s.secondary, s.bodyFont, Math.round(bs * 1.1), '400', '0.03em', '1.4');
    }

    addShape('el-center-divider', Math.round(centerX - w * 0.1), Math.round(h * 0.42), Math.round(w * 0.2), 2, s.accent, 0.7, 1);

    yPos = Math.round(h * 0.48);
    const half = Math.ceil(content.lines.length / 2);
    const contentSlice = content.lines.length > 4 ? content.lines.slice(0, half) : content.lines;
    for (const line of contentSlice) {
      if (yPos + bs > h - pad) break;
      const segs = line.split('\n');
      const lh = segs.length * Math.round(bs * 1.5);
      if (yPos + lh > h - pad) break;
      addText(`el-body-${z}`, Math.round(w * 0.1), yPos, Math.round(w * 0.8), lh, line, s.secondary, s.bodyFont, Math.round(bs * 0.95), '400', '0', '1.5', 'none');
      yPos += lh + 3;
      z++;
    }

    const sqCtaW = Math.round(w * 0.2);
    const sqCtaH = Math.round(h * 0.045);
    addShape('el-sq-cta-bg', Math.round((w - sqCtaW) / 2), h - Math.round(h * 0.1), sqCtaW, sqCtaH, s.accent, 1, Math.round(sqCtaH * 0.35));
    addText('el-sq-cta-text', Math.round((w - sqCtaW) / 2), h - Math.round(h * 0.1), sqCtaW, sqCtaH, 'LEARN MORE', '#ffffff', s.bodyFont, Math.round(sqCtaH * 0.35), '700', '0.06em', '1');
  }

  else if (layout === 'wide-header') {
    const headerH = Math.round(h * 0.38);
    addShape('el-wide-header-bg', 0, 0, w, headerH, s.primary, 1, 0);
    addShape('el-wide-header-accent', 0, headerH - 4, w, 4, s.accent, 1, 0);

    addText('el-wide-heading', pad, Math.round(h * 0.06), w - pad * 2, Math.round(h1 * 1.3), content.heading, '#ffffff', s.headingFont, Math.round(h1 * 1.2), s.headingWeight, s.letterSpacing);

    if (content.subtitle) {
      addText('el-wide-subtitle', pad, Math.round(h * 0.06 + h1 * 1.6), Math.round(w * 0.6), Math.round(h3 * 1.3), content.subtitle, 'rgba(255,255,255,0.8)', s.bodyFont, Math.round(h3 * 0.95), '400', '0.02em');
    }

    addShape('el-wide-content-bg', 0, headerH, w, h - headerH, s.primary, 0.03, 0);

    yPos = headerH + Math.round(h * 0.05);
    const colW = (w - pad * 3) / 2;
    let colX = pad;
    let colIdx = 0;
    for (const line of content.lines) {
      if (yPos + bs > h - pad) break;
      const segs = line.split('\n');
      const lh = segs.length * Math.round(bs * 1.5);
      if (yPos + lh > h - pad) break;
      const isUppercase = line === line.toUpperCase() && line.length > 2;
      addText(`el-body-${z}`, colX, yPos, colW, lh, line, isUppercase ? s.text : s.secondary, isUppercase ? s.headingFont : s.bodyFont, isUppercase ? Math.round(bs * 1.15) : Math.round(bs * 0.95), isUppercase ? '700' : '400', isUppercase ? '0.06em' : '0', '1.5', isUppercase ? 'uppercase' : 'none');
      colIdx++;
      if (colIdx % 2 === 0) { colX = pad; yPos += lh + 6; }
      else { colX = pad + colW + pad; }
      z++;
    }

    addShape('el-wide-footer', 0, h - Math.round(h * 0.008), w, Math.round(h * 0.008), s.accent, 1, 0);
  }

  else if (layout === 'tall-compact') {
    addShape('el-tall-accent', 0, 0, Math.round(w * 0.07), h, s.primary, 1, 0);

    const leftPad = Math.round(w * 0.12);
    const cW = w - leftPad - pad;

    addText('el-tall-heading', leftPad, Math.round(h * 0.08), cW, Math.round(h2 * 1.3), content.heading, headingColor, s.headingFont, h2, s.headingWeight, s.letterSpacing);

    if (content.subtitle) {
      addText('el-tall-subtitle', leftPad, Math.round(h * 0.08 + h2 * 1.6), cW, Math.round(bs * 1.3), content.subtitle, s.secondary, s.bodyFont, Math.round(bs * 1.05), '400', '0.03em');
    }

    addShape('el-tall-divider', leftPad, Math.round(h * 0.35), Math.round(cW * 0.3), 2, s.accent, 0.7, 1);

    yPos = Math.round(h * 0.42);
    for (const line of content.lines) {
      if (yPos + bs > h - pad) break;
      const segs = line.split('\n');
      const lh = segs.length * Math.round(bs * 1.5);
      if (yPos + lh > h - pad) break;
      const isUppercase = line === line.toUpperCase() && line.length > 2;
      addText(`el-body-${z}`, leftPad, yPos, cW, lh, line, isUppercase ? s.text : s.secondary, isUppercase ? s.headingFont : s.bodyFont, isUppercase ? Math.round(bs * 1.1) : Math.round(bs * 0.9), isUppercase ? '700' : '400', isUppercase ? '0.06em' : '0', '1.5', isUppercase ? 'uppercase' : 'none');
      yPos += lh + 3;
      z++;
    }
  }

  return {
    generatorKey: key,
    themeId: s.id,
    colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text },
    fonts: { heading: s.headingFont, body: s.bodyFont },
    sections: {},
    elements: els,
    metadata: { width: w, height: h, orientation: w >= h ? 'landscape' : 'portrait' },
  };
}

/* ------------------------------------------------------------------ */
/*  Public API                                                        */
/* ------------------------------------------------------------------ */

export interface PremiumTemplate {
  id: string; key: string; generatorName: string;
  style: TemplateStyle; styleName: string;
  name: string; description: string;
  designState: IDesignState;
  elementCount: number; dimensions: string;
}

let templateCounter = 0;

export function generatePremiumTemplate(
  generatorKey: string, style: TemplateStyle = 'modern', variation?: number,
): PremiumTemplate {
  const s = STYLES[style] || STYLES.modern;
  const gen = GENERATORS.find(g => g.key === generatorKey);
  const genName = gen?.name || generatorKey.replace(/-/g, ' ');
  const idx = variation ?? Math.floor(Math.random() * 10);
  const persona = PERSONAS[idx % PERSONAS.length];
  const contentFn = CONTENT[generatorKey];
  const content = contentFn ? contentFn(persona, idx) : { heading: 'Professional Design', subtitle: 'Premium Quality', lines: ['Your content goes here', 'Edit directly on the canvas', 'Professional templates by Digital Agency Platform'] };
  const designState = buildDesignState(generatorKey, s, content, idx);
  const dims = CANVAS[generatorKey] || { w: 800, h: 600 };
  templateCounter++;

  return {
    id: `tpl-${generatorKey}-${style}-${templateCounter}`,
    key: generatorKey,
    generatorName: genName,
    style: s.id,
    styleName: s.name,
    name: `${s.name} ${genName}`,
    description: `${s.description} -- ${content.subtitle || content.heading.toLowerCase()}`,
    designState,
    elementCount: designState.elements.length,
    dimensions: `${dims.w}x${dims.h}`,
  };
}

export function generateTemplatesForGenerator(generatorKey: string, styles?: TemplateStyle[]): PremiumTemplate[] {
  const styleList = styles ?? (Object.keys(STYLES) as TemplateStyle[]);
  return styleList.map((style, i) => generatePremiumTemplate(generatorKey, style, i));
}

export function generateAllTemplates(styles?: TemplateStyle[]): PremiumTemplate[] {
  const allKeys = Object.keys(CANVAS);
  const styleList = styles ?? (Object.keys(STYLES) as TemplateStyle[]);
  const templates: PremiumTemplate[] = [];
  let varIdx = 0;
  for (const key of allKeys) {
    for (const style of styleList) {
      templates.push(generatePremiumTemplate(key, style, varIdx++ % 10));
    }
  }
  return templates;
}

export function getTemplateStyles() { return Object.values(STYLES); }
export function getAvailableStyles() { return Object.values(STYLES).map(s => ({ id: s.id, name: s.name, description: s.description })); }

export function personalizeTemplate(
  designState: IDesignState,
  changes: { colors?: Partial<IDesignState['colors']>; fonts?: Partial<IDesignState['fonts']>; style?: TemplateStyle },
): IDesignState {
  const updated = { ...designState };
  if (changes.style && STYLES[changes.style]) {
    const s = STYLES[changes.style];
    updated.colors = { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text };
    updated.fonts = { heading: s.headingFont, body: s.bodyFont };
    updated.themeId = s.id;
  }
  if (changes.colors) updated.colors = { ...updated.colors, ...changes.colors };
  if (changes.fonts) updated.fonts = { ...updated.fonts, ...changes.fonts };
  return updated;
}

export function searchTemplates(query?: string, filters?: { style?: TemplateStyle; generatorKey?: string }, limit = 50): PremiumTemplate[] {
  const all = generateAllTemplates();
  let results = all;
  if (filters?.style) results = results.filter(t => t.style === filters.style);
  if (filters?.generatorKey) results = results.filter(t => t.key === filters.generatorKey);
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.generatorName.toLowerCase().includes(q));
  }
  return results.slice(0, limit);
}
