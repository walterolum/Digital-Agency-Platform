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

type TemplateStyle = 'corporate' | 'minimalist' | 'creative' | 'luxury' | 'modern' | 'vintage' | 'elegant' | 'dark' | 'neon' | 'magazine' | 'premium-resume';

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
  'premium-resume': {
    id: 'premium-resume', name: 'Premium Resume', description: 'Charcoal sidebar, gold accents, editorial two-column layout',
    primary: '#1a1a2e', secondary: '#475569', accent: '#e8b84b', background: '#ffffff', text: '#1e293b',
    headingFont: 'Inter', bodyFont: 'Inter',
    accentHeight: 2, dividerW: 40, radius: 0, letterSpacing: '0', headingWeight: '700',
    decoColor: '#e8b84b', decoOpacity: 1, patternType: 'none', isDark: false,
  },
};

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
    lines: [p.tagline, p.address, p.company],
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

/* -- Premium Design State Builder - polished finished templates -- */

/* -- Premium A4 Resume Builder: dark sidebar, gold accents, timeline, progress bars -- */
function buildResumeDesignState(key: string, variation: number = 0) {
  const W = 800, H = 1100;
  const SB_W = 230;
  const MX = SB_W + 25;
  const MW = W - MX - 25;
  const p = PERSONAS[variation % PERSONAS.length];
  const dark = '#1a1a2e';
  const gold = '#e8b84b';
  const light = '#f8f9fa';
  const muted = '#94a3b8';
  const gray = '#475569';
  const darkText = '#1e293b';
  const border = '#e2e8f0';

  const els: any[] = [];
  let z = 1;
  const addShape = (id: string, x: number, y: number, w: number, h: number, fill: string, op = 1, r = 0) => {
    els.push({ id, type: 'shape', x, y, width: w, height: h, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true });
  };
  const addText = (id: string, x: number, y: number, w: number, h: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => {
    els.push({ id, type: 'text', x, y, width: w, height: h, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true });
  };

  addShape('el-bg', 0, 0, W, H, '#ffffff');
  addShape('el-sb-bg', 0, 0, SB_W, H, dark);

  addShape('el-sb-accent-1', 0, 0, 130, 100, gold);
  addShape('el-sb-accent-2', 8, 10, 120, 80, '#c9a84c', 0.35);

  addShape('el-pic', Math.round((SB_W - 80) / 2), 120, 80, 80, '#3b82f6', 1, 40);
  addText('el-pic-initials', Math.round((SB_W - 80) / 2), 133, 80, 55, p.first.charAt(0) + p.last.charAt(0), '#ffffff', 'Inter', 22, '700');

  addShape('el-sb-line-1', 20, 230, 35, 2, gold);
  addText('el-sb-contact-t', 20, 238, 190, 18, 'CONTACT', '#ffffff', 'Inter', 10, '700', '0.12em', '1', 'uppercase');

  const contactData = [
    '✉ ' + p.first.toLowerCase() + '.' + p.last.toLowerCase() + '@email.com',
    '📞 +1 (212) 555-0100',
    '📍 New York, USA',
    '🌐 ' + p.company.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com',
    '🔗 linkedin.com/in/' + p.first.toLowerCase() + p.last.toLowerCase(),
  ];
  let cy = 266;
  contactData.forEach((c, i) => { addText('el-contact-' + i, 20, cy, 190, 14, c, '#e2e8f0', 'Inter', 9, '400'); cy += 22; });

  addShape('el-sb-line-2', 20, 385, 35, 2, gold);
  addText('el-sb-edu-t', 20, 393, 190, 18, 'EDUCATION', '#ffffff', 'Inter', 10, '700', '0.12em', '1', 'uppercase');

  const eduData = [
    { d: 'MBA, Business Administration', s: 'Harvard Business School', y: '2018' },
    { d: 'BFA, Graphic Design', s: 'Rhode Island School of Design', y: '2014' },
    { d: 'Cert, UX Design', s: 'Interaction Design Foundation', y: '2016' },
  ];
  let ey = 420;
  eduData.forEach((e, i) => {
    addText('el-edu-' + i + '-d', 20, ey, 190, 14, e.d, '#ffffff', 'Inter', 9.5, '600');
    addText('el-edu-' + i + '-s', 20, ey + 14, 190, 13, e.s, muted, 'Inter', 8.5, '400');
    addText('el-edu-' + i + '-y', 20, ey + 27, 190, 13, e.y, gold, 'Inter', 8.5, '600');
    ey += 52;
    if (i < eduData.length - 1) addShape('el-edu-div-' + i, 20, ey - 6, 170, 0.5, muted, 0.3);
  });

  addShape('el-sb-line-3', 20, 545, 35, 2, gold);
  addText('el-sb-ref-t', 20, 553, 190, 18, 'REFERENCES', '#ffffff', 'Inter', 10, '700', '0.12em', '1', 'uppercase');

  const refs = [
    { n: 'Sarah Johnson', r: 'CEO, Creative Agency Inc.', p: '+1 (212) 555-0199' },
    { n: 'Michael Chen', r: 'VP Design, TechCorp', p: '+1 (212) 555-0188' },
  ];
  let ry = 580;
  refs.forEach((r, i) => {
    addText('el-ref-' + i + '-n', 20, ry, 190, 13, r.n, '#ffffff', 'Inter', 9.5, '600');
    addText('el-ref-' + i + '-r', 20, ry + 14, 190, 12, r.r, muted, 'Inter', 8.5, '400');
    addText('el-ref-' + i + '-p', 20, ry + 26, 190, 12, r.p, '#e2e8f0', 'Inter', 8.5, '400');
    ry += 50;
  });

  addShape('el-sb-bottom', 0, H - 6, SB_W, 6, gold);

  addText('el-first-name', MX, 48, 250, 38, p.first.toUpperCase(), dark, 'Inter', 32, '800', '0.02em');
  addText('el-last-name', MX, 86, 300, 38, p.last.toUpperCase(), gold, 'Inter', 32, '800', '0.02em');
  addText('el-title', MX, 128, MW, 18, p.title + '  |  ' + p.tagline, gray, 'Inter', 11, '500');
  addShape('el-divider', MX, 158, 45, 2, gold);

  addText('el-about-t', MX, 180, MW, 16, 'About Me', dark, 'Inter', 11, '700', '0.08em', '1', 'uppercase');
  addText('el-about-desc', MX, 202, MW, 60, 'Accomplished creative director with 10+ years driving brand transformation and visual innovation for Fortune 500 companies. Proven track record leading cross-functional design teams, developing comprehensive brand identities, and delivering award-winning digital experiences that drive measurable business growth.', gray, 'Inter', 9.5, '400', '0', '1.6', 'none');

  addText('el-exp-t', MX, 278, MW, 16, 'Experience', dark, 'Inter', 11, '700', '0.08em', '1', 'uppercase');

  const tlX = MX + 3;
  const tcX = MX + 22;
  const tW = MW - 22;
  addShape('el-tl-line', tlX - 1, 305, 2, 280, border);

  const expData = [
    { c: 'Mitchell & Associates', r: 'Senior Creative Director', p: '2020 — Present', d: 'Led a team of 25 designers across brand, digital, and motion disciplines. Spearheaded rebrand initiative that increased brand awareness by 65%. Drove 40% improvement in client retention through innovative design strategies.' },
    { c: 'Pixel & Code Agency', r: 'Art Director', p: '2017 — 2020', d: 'Directed visual identity projects for 30+ brands across multiple industries. Established design guidelines resulting in 3 industry awards. Managed a team of 8 designers.' },
    { c: 'Design Studio NYC', r: 'UI/UX Designer', p: '2015 — 2017', d: 'Designed and shipped 12 major product interfaces. Established comprehensive design system used across all product lines. Increased user engagement by 40%.' },
  ];

  let expY = 305;
  expData.forEach((e, i) => {
    const dotColor = i === 0 ? gold : border;
    addShape('el-tl-dot-' + i, tlX - 2, expY + 1, 5, 5, dotColor, 1, 3);
    addText('el-exp-' + i + '-c', tcX, expY - 2, 180, 15, e.c, dark, 'Inter', 10.5, '700');
    addText('el-exp-' + i + '-p', tcX + 185, expY - 2, tW - 185, 15, e.p, gold, 'Inter', 9, '600');
    addText('el-exp-' + i + '-r', tcX, expY + 14, tW, 14, e.r, gray, 'Inter', 9.5, '500');
    addText('el-exp-' + i + '-d', tcX, expY + 30, tW, 36, e.d, '#64748b', 'Inter', 8.5, '400', '0', '1.5');
    expY += 85;
  });

  addText('el-skills-t', MX, 600, MW, 16, 'Skills', dark, 'Inter', 11, '700', '0.08em', '1', 'uppercase');

  const skillData = [
    { n: 'UI/UX Design', p: 95 }, { n: 'Brand Strategy', p: 90 },
    { n: 'Design Leadership', p: 85 }, { n: 'Typography', p: 80 },
    { n: 'Prototyping', p: 88 }, { n: 'Art Direction', p: 92 },
  ];

  const skY = 628;
  const colW = Math.round((MW - 25) / 2);
  skillData.forEach((sk, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = MX + col * (colW + 25);
    const sy = skY + row * 32;
    addText('el-sk-' + i + '-n', sx, sy, colW, 13, sk.n, dark, 'Inter', 9.5, '600');
    addText('el-sk-' + i + '-pct', sx + colW - 30, sy, 30, 13, sk.p + '%', gray, 'Inter', 8.5, '500');
    addShape('el-sk-' + i + '-tr', sx, sy + 15, colW, 3, border, 1, 2);
    addShape('el-sk-' + i + '-fl', sx, sy + 15, Math.round(colW * sk.p / 100), 3, gold, 1, 2);
  });

  return {
    generatorKey: key,
    themeId: 'premium-resume',
    colors: { primary: dark, secondary: gray, accent: gold, background: '#ffffff', text: darkText },
    fonts: { heading: 'Inter', body: 'Inter' },
    sections: {},
    elements: els,
    metadata: { width: W, height: H, orientation: 'portrait' as const },
  };
}

/* -- Premium Template Builders for each generator type -- */

interface BuilderCtx { s: StyleProfile; c: GenContent; v: number; p: typeof PERSONAS[0] }

function cardBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 800, h: 600 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-side', 0, 0, Math.round(w * 0.35), h, s.primary);
  addShape('el-side-accent', 0, 0, Math.round(w * 0.35), Math.round(h * 0.12), s.accent, 0.25);
  addText('el-name', Math.round(w * 0.04), Math.round(h * 0.16), Math.round(w * 0.28), 26, p.first + ' ' + p.last, '#ffffff', s.headingFont, Math.round(h * 0.035), '700', s.letterSpacing);
  addText('el-title', Math.round(w * 0.04), Math.round(h * 0.25), Math.round(w * 0.28), 18, p.title, s.accent, s.bodyFont, Math.round(h * 0.02), '500');
  addShape('el-div', Math.round(w * 0.04), Math.round(h * 0.32), Math.round(w * 0.15), 2, s.accent);
  const sd = ['✉ ' + p.first.toLowerCase() + '@email.com', '📞 +1 (212) 555-0100', '🌐 ' + p.company.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com'];
  let sy = Math.round(h * 0.38);
  sd.forEach((t, i) => { addText('el-sd-' + i, Math.round(w * 0.04), sy, Math.round(w * 0.28), 14, t, 'rgba(255,255,255,0.85)', s.bodyFont, Math.round(h * 0.018), '400'); sy += Math.round(h * 0.045); });
  addText('el-co-name', Math.round(w * 0.38), Math.round(h * 0.1), Math.round(w * 0.55), 30, c.heading, s.primary, s.headingFont, Math.round(h * 0.045), s.headingWeight, s.letterSpacing);
  addText('el-tagline', Math.round(w * 0.38), Math.round(h * 0.2), Math.round(w * 0.55), 20, c.subtitle, s.secondary, s.bodyFont, Math.round(h * 0.022), '400');
  addShape('el-div2', Math.round(w * 0.38), Math.round(h * 0.28), Math.round(w * 0.12), 2, s.accent);
  let by = Math.round(h * 0.34);
  c.lines.slice(0, 4).forEach((t, i) => {
    addText('el-body-' + i, Math.round(w * 0.38), by, Math.round(w * 0.55), 16, t, s.text, s.bodyFont, Math.round(h * 0.02), '400');
    by += Math.round(h * 0.05);
  });
  addShape('el-bottom', 0, h - Math.round(h * 0.025), w, Math.round(h * 0.025), s.accent);
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: (w >= h ? 'landscape' : 'portrait') as 'landscape' | 'portrait' } };
}

function documentBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 800, h: 1100 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  const pX = Math.round(w * 0.07), pW = w - pX * 2;
  addShape('el-hdr', 0, 0, w, Math.round(h * 0.14), s.primary);
  addShape('el-hdr-accent', 0, Math.round(h * 0.14) - 4, w, 4, s.accent);
  addText('el-title', pX, Math.round(h * 0.035), pW, 30, c.heading, '#ffffff', s.headingFont, Math.round(h * 0.04), s.headingWeight, s.letterSpacing);
  addText('el-sub', pX, Math.round(h * 0.085), pW, 18, c.subtitle, 'rgba(255,255,255,0.85)', s.bodyFont, Math.round(h * 0.022), '400');
  let yp = Math.round(h * 0.18);
  c.lines.forEach((t, i) => {
    if (yp > h - 40) return;
    const isH = t === t.toUpperCase() && t.length > 2 && t.length < 50;
    if (isH) { addShape('el-card-' + i, pX - 6, yp - 4, pW + 12, Math.round(h * 0.028) + 8, s.primary, 1, 4); }
    const fs = isH ? Math.round(h * 0.024) : Math.round(h * 0.019);
    const fw = isH ? '700' : '400';
    addText('el-body-' + i, pX, yp, pW, Math.round(h * 0.028) + 6, t, isH ? '#ffffff' : s.text, isH ? s.headingFont : s.bodyFont, fs, fw, isH ? '0.06em' : '0', '1.5', isH ? 'uppercase' : 'none');
    yp += isH ? Math.round(h * 0.04) : Math.round(h * 0.036);
  });
  addShape('el-foot', 0, h - Math.round(h * 0.025), w, Math.round(h * 0.025), s.accent);
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: 'portrait' as 'landscape' | 'portrait' } };
}

function posterBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 800, h: 1100 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.primary, 0.03);
  addShape('el-hero', 0, 0, w, Math.round(h * 0.5), s.primary);
  addShape('el-hero-accent', 0, Math.round(h * 0.5) - 4, w, 4, s.accent);
  addText('el-heading', Math.round(w * 0.08), Math.round(h * 0.08), Math.round(w * 0.84), Math.round(h * 0.1), c.heading, '#ffffff', s.headingFont, Math.round(h * 0.07), '900', '0.04em', '1.1');
  addText('el-sub', Math.round(w * 0.08), Math.round(h * 0.2), Math.round(w * 0.84), 24, c.subtitle, s.accent, s.bodyFont, Math.round(h * 0.028), '500');
  addShape('el-div', Math.round(w * 0.08), Math.round(h * 0.28), Math.round(w * 0.2), 3, s.accent);
  let yp = Math.round(h * 0.34);
  c.lines.forEach((t, i) => {
    if (yp > h - 50) return;
    addText('el-body-' + i, Math.round(w * 0.08), yp, Math.round(w * 0.84), 18, t, s.text, s.bodyFont, Math.round(h * 0.022), '400', '0', '1.5');
    yp += Math.round(h * 0.034);
  });
  const ctaW = Math.round(w * 0.28), ctaH = Math.round(h * 0.045);
  addShape('el-cta', Math.round((w - ctaW) / 2), h - Math.round(h * 0.12), ctaW, ctaH, s.accent, 1, Math.round(ctaH * 0.35));
  addText('el-cta-t', Math.round((w - ctaW) / 2), h - Math.round(h * 0.12), ctaW, ctaH, 'LEARN MORE', '#ffffff', s.bodyFont, Math.round(h * 0.022), '700', '0.06em', '1');
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: (w >= h ? 'landscape' : 'portrait') as 'landscape' | 'portrait' } };
}

function digitalBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 1440, h: 900 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-nav', 0, 0, w, Math.round(h * 0.07), s.primary);
  addText('el-nav-t', Math.round(w * 0.04), Math.round(h * 0.015), Math.round(w * 0.3), 20, p.company, '#ffffff', s.headingFont, Math.round(h * 0.022), '700');
  addText('el-nav-links', Math.round(w * 0.5), Math.round(h * 0.02), Math.round(w * 0.46), 18, 'Home  About  Services  Contact', 'rgba(255,255,255,0.8)', s.bodyFont, Math.round(h * 0.018), '400');
  addShape('el-hero', 0, Math.round(h * 0.07), w, Math.round(h * 0.42), s.primary, 0.05);
  const hs = Math.round(h * 0.065);
  addText('el-hero-h', Math.round(w * 0.08), Math.round(h * 0.12), Math.round(w * 0.55), hs + 10, c.heading, s.primary, s.headingFont, hs, s.headingWeight, s.letterSpacing, '1.15');
  addText('el-hero-sub', Math.round(w * 0.08), Math.round(h * 0.12) + hs + 10, Math.round(w * 0.5), 22, c.subtitle, s.secondary, s.bodyFont, Math.round(h * 0.024), '400');
  addShape('el-hero-cta', Math.round(w * 0.08), Math.round(h * 0.38), Math.round(w * 0.14), Math.round(h * 0.045), s.accent, 1, Math.round(h * 0.022));
  addText('el-hero-cta-t', Math.round(w * 0.08), Math.round(h * 0.38), Math.round(w * 0.14), Math.round(h * 0.045), 'Get Started', '#ffffff', s.bodyFont, Math.round(h * 0.02), '700');
  const colW = Math.round((w - w * 0.16) / 3);
  const featY = Math.round(h * 0.55);
  ['Feature One', 'Feature Two', 'Feature Three'].forEach((ft, i) => {
    const fx = Math.round(w * 0.08) + i * (colW + Math.round(w * 0.025));
    addShape('el-feat-' + i, fx, featY, colW, 4, s.accent, 1, 2);
    addText('el-feat-' + i + '-t', fx, featY + 12, colW, 18, ft, s.primary, s.headingFont, Math.round(h * 0.02), '700');
    addText('el-feat-' + i + '-d', fx, featY + 34, colW, 40, ['Modern responsive design', 'Lightning-fast performance', 'SEO-optimized architecture'][i], s.secondary, s.bodyFont, Math.round(h * 0.018), '400', '0', '1.5');
  });
  addShape('el-foot', 0, h - Math.round(h * 0.06), w, Math.round(h * 0.06), s.primary);
  addText('el-foot-t', Math.round(w * 0.08), h - Math.round(h * 0.02), Math.round(w * 0.84), 16, '© 2026 ' + p.company + '. All rights reserved.', 'rgba(255,255,255,0.7)', s.bodyFont, Math.round(h * 0.016), '400');
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: 'landscape' as 'landscape' | 'portrait' } };
}

function socialBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 1080, h: 1080 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.primary, 0.04);
  addShape('el-accent-circle', Math.round(w * 0.7), -Math.round(w * 0.1), Math.round(w * 0.5), Math.round(w * 0.5), s.accent, 0.12, Math.round(w * 0.25));
  addShape('el-accent-circle2', -Math.round(w * 0.15), Math.round(h * 0.7), Math.round(w * 0.4), Math.round(w * 0.4), s.primary, 0.06, Math.round(w * 0.2));
  addText('el-heading', Math.round(w * 0.08), Math.round(h * 0.15), Math.round(w * 0.84), Math.round(h * 0.1), c.heading, s.primary, s.headingFont, Math.round(h * 0.07), '800', '0.02em', '1.15');
  addText('el-sub', Math.round(w * 0.08), Math.round(h * 0.3), Math.round(w * 0.84), Math.round(h * 0.06), c.subtitle, s.secondary, s.bodyFont, Math.round(h * 0.032), '500');
  addShape('el-div', Math.round(w * 0.08), Math.round(h * 0.4), Math.round(w * 0.15), 3, s.accent);
  let yp = Math.round(h * 0.46);
  c.lines.forEach((t, i) => {
    if (yp > h * 0.8) return;
    addText('el-body-' + i, Math.round(w * 0.08), yp, Math.round(w * 0.84), 20, t, s.text, s.bodyFont, Math.round(h * 0.024), '400', '0', '1.5');
    yp += Math.round(h * 0.04);
  });
  const isWide = key === 'social-banner';
  if (isWide) {
    addText('el-footer', Math.round(w * 0.08), h - Math.round(h * 0.1), Math.round(w * 0.84), 18, '#BrandGrowth #Innovation #Design', s.accent, s.bodyFont, Math.round(h * 0.022), '600');
  }
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: (w >= h ? 'landscape' : 'portrait') as 'landscape' | 'portrait' } };
}

function brandBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 800, h: 800 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-mark-bg', Math.round(w * 0.15), Math.round(h * 0.08), Math.round(w * 0.7), Math.round(h * 0.5), s.primary, 0.04, Math.round(w * 0.04));
  const mkSize = Math.min(w, h) * 0.25;
  addShape('el-mark', Math.round((w - mkSize) / 2), Math.round(h * 0.15), mkSize, mkSize, s.accent, 1, Math.round(mkSize * 0.22));
  addText('el-mark-t', Math.round((w - mkSize) / 2), Math.round(h * 0.2), mkSize, mkSize, p.company.charAt(0), '#ffffff', s.headingFont, Math.round(mkSize * 0.45), '800');
  addText('el-co-name', Math.round(w * 0.1), Math.round(h * 0.48), Math.round(w * 0.8), 30, c.heading, s.primary, s.headingFont, Math.round(h * 0.04), s.headingWeight, s.letterSpacing);
  addText('el-tagline', Math.round(w * 0.1), Math.round(h * 0.54), Math.round(w * 0.8), 22, c.subtitle, s.accent, s.bodyFont, Math.round(h * 0.025), '500');
  let yp = Math.round(h * 0.64);
  c.lines.forEach((t, i) => {
    if (yp > h * 0.9) return;
    addText('el-info-' + i, Math.round(w * 0.1), yp, Math.round(w * 0.8), 16, t, s.secondary, s.bodyFont, Math.round(h * 0.02), '400');
    yp += Math.round(h * 0.03);
  });
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: (w >= h ? 'landscape' : 'portrait') as 'landscape' | 'portrait' } };
}

function eventBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 800, h: 1000 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-hero', 0, 0, w, Math.round(h * 0.35), s.primary);
  addShape('el-hero-accent', 0, Math.round(h * 0.35) - 3, w, 3, s.accent);
  addText('el-heading', Math.round(w * 0.08), Math.round(h * 0.06), Math.round(w * 0.84), Math.round(h * 0.06), c.heading, '#ffffff', s.headingFont, Math.round(h * 0.038), s.headingWeight, s.letterSpacing, '1.3');
  addText('el-sub', Math.round(w * 0.08), Math.round(h * 0.16), Math.round(w * 0.84), 20, c.subtitle, s.accent, s.bodyFont, Math.round(h * 0.024), '500');
  addShape('el-div', Math.round(w * 0.08), Math.round(h * 0.24), Math.round(w * 0.12), 2, s.accent);
  let yp = Math.round(h * 0.4);
  c.lines.forEach((t, i) => {
    if (yp > h * 0.85) return;
    addText('el-body-' + i, Math.round(w * 0.08), yp, Math.round(w * 0.84), 18, t, s.text, s.bodyFont, Math.round(h * 0.022), '400', '0', '1.6');
    yp += Math.round(h * 0.04);
  });
  addShape('el-rsvp', Math.round(w * 0.08), h - Math.round(h * 0.1), Math.round(w * 0.3), Math.round(h * 0.04), s.accent, 1, Math.round(h * 0.02));
  addText('el-rsvp-t', Math.round(w * 0.08), h - Math.round(h * 0.1), Math.round(w * 0.3), Math.round(h * 0.04), 'RSVP NOW', '#ffffff', s.bodyFont, Math.round(h * 0.02), '700', '0.05em', '1');
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: 'portrait' as 'landscape' | 'portrait' } };
}

function menuBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const dims = CANVAS[key] || { w: 800, h: 1100 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-hdr', 0, 0, w, Math.round(h * 0.12), s.primary);
  addShape('el-hdr-accent', 0, Math.round(h * 0.12) - 3, w, 3, s.accent);
  addText('el-rest', Math.round(w * 0.05), Math.round(h * 0.025), Math.round(w * 0.9), 26, c.heading, '#ffffff', s.headingFont, Math.round(h * 0.035), '800', '0.06em');
  addText('el-cuisine', Math.round(w * 0.05), Math.round(h * 0.07), Math.round(w * 0.9), 18, c.subtitle, s.accent, s.bodyFont, Math.round(h * 0.02), '500');
  const colW2 = Math.round((w - w * 0.1) / 2);
  let yp = Math.round(h * 0.16);
  c.lines.forEach((t, i) => {
    if (yp > h - 40) return;
    const isCat = t === t.toUpperCase() && t.length < 40 && t.length > 3;
    if (isCat) {
      addShape('el-cat-' + i, Math.round(w * 0.05), yp - 3, Math.round(w * 0.9), Math.round(h * 0.028) + 6, s.primary, 1, 3);
      addText('el-body-' + i, Math.round(w * 0.05), yp, Math.round(w * 0.9), Math.round(h * 0.028), t, '#ffffff', s.headingFont, Math.round(h * 0.022), '700', '0.06em', '1', 'uppercase');
      yp += Math.round(h * 0.038);
    } else {
      const segs = t.split(' - ');
      addText('el-item-' + i, Math.round(w * 0.05), yp, colW2, Math.round(h * 0.024), segs[0] || t, s.text, s.bodyFont, Math.round(h * 0.02), '600');
      if (segs[1]) addText('el-price-' + i, Math.round(w * 0.5) + Math.round(w * 0.05), yp, Math.round(w * 0.35), Math.round(h * 0.024), segs[1], s.accent, s.bodyFont, Math.round(h * 0.02), '700');
      yp += Math.round(h * 0.032);
    }
  });
  addShape('el-foot', 0, h - Math.round(h * 0.025), w, Math.round(h * 0.025), s.accent);
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: 'portrait' as 'landscape' | 'portrait' } };
}

function presentationBuilder(key: string, ctx: BuilderCtx): any {
  const { s, c, v, p } = ctx;
  const w = 1920, h = 1080;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-side', 0, 0, Math.round(w * 0.05), h, s.primary);
  addShape('el-side-accent', 0, 0, Math.round(w * 0.05), Math.round(h * 0.15), s.accent);
  addText('el-title', Math.round(w * 0.1), Math.round(h * 0.1), Math.round(w * 0.7), Math.round(h * 0.08), c.heading, s.primary, s.headingFont, Math.round(h * 0.06), s.headingWeight, s.letterSpacing, '1.15');
  addText('el-sub', Math.round(w * 0.1), Math.round(h * 0.2), Math.round(w * 0.7), Math.round(h * 0.04), c.subtitle, s.accent, s.bodyFont, Math.round(h * 0.03), '500');
  addShape('el-div', Math.round(w * 0.1), Math.round(h * 0.27), Math.round(w * 0.08), 3, s.accent);
  let yp = Math.round(h * 0.34);
  c.lines.forEach((t, i) => {
    if (yp > h * 0.85) return;
    addText('el-body-' + i, Math.round(w * 0.1), yp, Math.round(w * 0.8), 22, t, s.text, s.bodyFont, Math.round(h * 0.024), '400', '0', '1.6');
    yp += Math.round(h * 0.045);
  });
  const pgW = Math.round(w * 0.06);
  addShape('el-page', w - pgW - Math.round(w * 0.03), h - Math.round(h * 0.06), pgW, Math.round(h * 0.035), s.primary, 1, 4);
  addText('el-page-t', w - pgW - Math.round(w * 0.03), h - Math.round(h * 0.06), pgW, Math.round(h * 0.035), '1', '#ffffff', s.bodyFont, Math.round(h * 0.024), '700');
  addShape('el-foot-bar', 0, h - 4, w, 4, s.accent);
  return { themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: 'landscape' as 'landscape' | 'portrait' } };
}

const BUILDER_MAP: Record<string, (key: string, ctx: BuilderCtx) => any> = {
  'business-card': cardBuilder, 'id-card': cardBuilder, 'email-signature': cardBuilder,
  'cover-letter': documentBuilder, 'invoice': documentBuilder, 'receipt': documentBuilder,
  'quotation': documentBuilder, 'certificate': documentBuilder, 'letterhead': documentBuilder,
  'company-profile': documentBuilder, 'business-proposal': documentBuilder, 'report': documentBuilder,
  'flyer': posterBuilder, 'poster': posterBuilder, 'banner': posterBuilder, 'brochure': posterBuilder,
  'social-post': socialBuilder, 'social-banner': socialBuilder,
  'landing-page': digitalBuilder, 'website': digitalBuilder, 'portfolio': digitalBuilder,
  'presentation': presentationBuilder,
  'logo': brandBuilder, 'brand-kit': brandBuilder, 'qr-code': brandBuilder,
  'menu': menuBuilder, 'event-invitation': eventBuilder,
};

function buildDesignState(key: string, s: StyleProfile, content: GenContent, variation: number = 0) {
  if (key === 'cv-resume' || key === 'resume') {
    return buildResumeDesignState(key, variation);
  }
  const p = PERSONAS[variation % PERSONAS.length];
  const ctx: BuilderCtx = { s, c: content, v: variation, p };
  const builder = BUILDER_MAP[key];
  if (builder) {
    const result = builder(key, ctx);
    return { generatorKey: key, ...result };
  }
  const dims = CANVAS[key] || { w: 800, h: 600 };
  const { w, h } = dims;
  const els: any[] = []; let z = 1;
  const addShape = (id: string, x: number, y: number, ww: number, hh: number, fill: string, op = 1, r = 0) => { els.push({ id, type: 'shape', x, y, width: ww, height: hh, rotation: 0, opacity: op, zIndex: z++, style: {}, content: { fillColor: fill, borderRadius: r }, locked: true, visible: true }); };
  const addText = (id: string, x: number, y: number, ww: number, hh: number, text: string, color: string, font: string, size: number, weight: string, ls = '0', lh = '1.3', tt = 'none') => { els.push({ id, type: 'text', x, y, width: ww, height: hh, rotation: 0, opacity: 1, zIndex: z++, style: { fontSize: `${size}px`, fontWeight: weight, fontFamily: font, lineHeight: lh, letterSpacing: ls, textTransform: tt, whiteSpace: 'pre-wrap' }, content: { text, color }, locked: true, visible: true }); };

  addShape('el-bg', 0, 0, w, h, s.background);
  addShape('el-hdr', 0, 0, w, Math.round(h * 0.12), s.primary);
  addText('el-hdr-t', Math.round(w * 0.05), Math.round(h * 0.025), Math.round(w * 0.9), 24, content.heading || key, '#ffffff', s.headingFont, Math.round(h * 0.04), s.headingWeight, s.letterSpacing);
  if (content.subtitle) addText('el-hdr-sub', Math.round(w * 0.05), Math.round(h * 0.075), Math.round(w * 0.9), 18, content.subtitle, 'rgba(255,255,255,0.8)', s.bodyFont, Math.round(h * 0.022), '400');
  let yp = Math.round(h * 0.18);
  content.lines.forEach((t, i) => {
    if (yp > h - 30) return;
    addText('el-body-' + i, Math.round(w * 0.05), yp, Math.round(w * 0.9), Math.round(h * 0.028), t, s.text, s.bodyFont, Math.round(h * 0.022), '400', '0', '1.5');
    yp += Math.round(h * 0.035);
  });
  return { generatorKey: key, themeId: s.id, colors: { primary: s.primary, secondary: s.secondary, accent: s.accent, background: s.background, text: s.text }, fonts: { heading: s.headingFont, body: s.bodyFont }, sections: {}, elements: els, metadata: { width: w, height: h, orientation: (w >= h ? 'landscape' : 'portrait') as 'landscape' | 'portrait' } };
}

/* -- Public API -- */

export function getSampleData(generatorKey: string): Record<string, any> {
  const p = PERSONAS[0];
  const fn = CONTENT[generatorKey];
  if (!fn) return { title: 'Sample Design', description: 'Professional template' };
  const c = fn(p, 0);
  return { heading: c.heading, subtitle: c.subtitle, lines: c.lines, ...p };
}

export interface TemplateEntry {
  name: string;
  description: string;
  data: Record<string, any>;
  themeIndex: number;
}

const TEMPLATE_META = [
  { name: 'Corporate Commander', desc: 'Trusted navy, gold accents, formal structure' },
  { name: 'Minimal Edge', desc: 'Clean lines, max whitespace, charcoal accents' },
  { name: 'Creative Spark', desc: 'Bold purple, coral energy, playful accents' },
  { name: 'Luxury Gold', desc: 'Dark elegance, gold trim, refined serif' },
  { name: 'Modern Blueprint', desc: 'Clean blue, teal energy, contemporary design' },
  { name: 'Vintage Charm', desc: 'Warm terracotta, cream background, classic serifs' },
  { name: 'Elegant Rose', desc: 'Blush rose, gold accents, graceful refinement' },
  { name: 'Dark Prestige', desc: 'Deep charcoal, electric blue, premium dark mode' },
  { name: 'Neon Pulse', desc: 'Electric purple, cyan, vibrant event style' },
  { name: 'Premium Magazine', desc: 'Clean editorial, bold headlines, refined sans' },
  { name: 'Premium Resume', desc: 'Charcoal sidebar, gold accents, editorial two-column layout' },
];

export function getTemplates(generatorKey: string): TemplateEntry[] {
  const styleKeys = Object.keys(STYLES) as TemplateStyle[];
  return styleKeys.map((styleId, i) => ({
    name: STYLES[styleId].name,
    description: STYLES[styleId].description,
    data: { style: styleId },
    themeIndex: i,
  }));
}

export interface DesignState {
  generatorKey: string;
  themeId: string;
  colors: { primary: string; secondary: string; accent: string; background: string; text: string };
  fonts: { heading: string; body: string };
  sections: Record<string, any>;
  elements: any[];
  metadata: { width: number; height: number; orientation: 'landscape' | 'portrait' };
}

export function renderTemplateToHtml(ds: DesignState): string {
  const w = ds.metadata?.width || 800;
  const h = ds.metadata?.height || 600;
  const bg = ds.colors?.background || '#ffffff';
  const els = ds.elements || [];
  const elHtml = els.filter(e => e.visible !== false).sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)).map(el => {
    const style = [
      `position:absolute`,
      `left:${el.x || 0}px`,
      `top:${el.y || 0}px`,
      `width:${el.width || 100}px`,
      `height:${el.height || 50}px`,
      `opacity:${el.opacity ?? 1}`,
      `transform:rotate(${el.rotation || 0}deg)`,
      el.locked ? `` : `cursor:default`,
    ].filter(Boolean).join(';');
    if (el.type === 'text') {
      const s = el.style || {};
      return `<div style="${style};font-family:${s.fontFamily || ds.fonts?.body || 'Inter'};color:${el.content?.color || ds.colors?.text || '#1e293b'};font-size:${s.fontSize || '13px'};font-weight:${s.fontWeight || '400'};line-height:${s.lineHeight || '1.5'};letter-spacing:${s.letterSpacing || '0'};text-transform:${s.textTransform || 'none'};white-space:${s.whiteSpace || 'pre-wrap'};-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow:hidden">${String(el.content?.text || '')}</div>`;
    }
    if (el.type === 'image' && el.content?.src) {
      return `<div style="${style}"><img src="${el.content.src}" style="width:100%;height:100%;object-fit:cover" alt="" /></div>`;
    }
    if (el.type === 'shape') {
      const fill = el.content?.fillColor || ds.colors?.primary || '#ccc';
      const r = el.content?.borderRadius || 0;
      return `<div style="${style};background:${fill};border-radius:${r}px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.1),0 4px 12px ${fill}40"></div>`;
    }
    return '';
  }).join('\n');

  return `<!DOCTYPE html><html style="margin:0;padding:0"><head><style>*{margin:0;padding:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;background:${bg};-webkit-font-smoothing:antialiased}</style></head><body>${elHtml}</body></html>`;
}

export function buildTemplateDesign(
  gen: any,
  data: Record<string, any>,
  themeIndex = 0,
): DesignState {
  const key = gen.key || '';
  const styleKeys = Object.keys(STYLES) as TemplateStyle[];
  const styleId = (data?.style as TemplateStyle) || styleKeys[themeIndex % styleKeys.length] || 'modern';
  const s = STYLES[styleId] || STYLES.modern;
  const p = PERSONAS[themeIndex % PERSONAS.length];
  const contentFn = CONTENT[key];
  const content = contentFn ? contentFn(p, themeIndex) : { heading: 'Professional Design', subtitle: 'Premium Quality', lines: ['Your content goes here', 'Edit directly on the canvas', 'Professional templates by Digital Agency Platform'] };
  return buildDesignState(key, s, content, themeIndex) as DesignState;
}
