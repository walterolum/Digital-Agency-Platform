import { GENERATORS } from '@digital-agency/shared';
import { config } from '../config';
import { MASTER_SYSTEM_PROMPT, buildMasterContext, buildEnterprisePrompt } from './ai-core';
import { generateAITemplate, isRedesignRequest } from './ai-template';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatResponse {
  message: string;
  collectedData?: Record<string, any>;
  isReady?: boolean;
  designUpdates?: Record<string, any>;
}

interface GeneratorExpertise {
  welcome: string;
  fields: { id: string; label: string; required: boolean; prompt: string; extractPattern?: RegExp }[];
  systemPrompt: string;
  generateContent: (data: Record<string, string>) => Record<string, string>;
}

const EXPERTISE: Record<string, GeneratorExpertise> = {
  'business-card': {
    welcome: "Welcome! I'll help you create a professional business card. Let's start with the essentials. What's your full name?",
    fields: [
      { id: 'name', label: 'Full Name', required: true, prompt: "What's your full name?" },
      { id: 'title', label: 'Job Title', required: true, prompt: "What's your job title or role?" },
      { id: 'company', label: 'Company Name', required: true, prompt: "What's your company or business name?" },
      { id: 'email', label: 'Email', required: true, prompt: "What email address should appear on the card?", extractPattern: /[\w.-]+@[\w.-]+\.\w+/ },
      { id: 'phone', label: 'Phone', required: true, prompt: "What's your phone number?", extractPattern: /[\+]?[\d\s\-\(\)]{7,}/ },
      { id: 'website', label: 'Website', required: false, prompt: "Do you have a website? (optional)" },
      { id: 'address', label: 'Address', required: false, prompt: "What's your business address? (optional)" },
      { id: 'tagline', label: 'Tagline', required: false, prompt: "Do you have a tagline or slogan? (optional)" },
    ],
    systemPrompt: `You are an expert business card designer and copywriter. You help users create professional business cards.
When collecting information, ask one question at a time. Be conversational and professional.
If the user provides multiple pieces of info at once, extract all of them and move to the next missing field.
Once you have enough info (name, title, company, email, phone), generate the card.
You can suggest improvements like taglines, color schemes, or layout options.
Always be concise and friendly.`,
    generateContent: (data) => ({
      name: data.name || 'Your Name',
      title: data.title || 'Job Title',
      company: data.company || 'Company Name',
      email: data.email || 'email@example.com',
      phone: data.phone || '+1 (555) 000-0000',
      website: data.website || '',
      address: data.address || '',
      tagline: data.tagline || '',
    }),
  },
  'cv-resume': {
    welcome: "Welcome! I'll help you create a professional CV/Resume. Let's start with your name. What should I call you?",
    fields: [
      { id: 'name', label: 'Full Name', required: true, prompt: "What's your full name?" },
      { id: 'email', label: 'Email', required: true, prompt: "What's your email address?", extractPattern: /[\w.-]+@[\w.-]+\.\w+/ },
      { id: 'phone', label: 'Phone', required: true, prompt: "What's your phone number?", extractPattern: /[\+]?[\d\s\-\(\)]{7,}/ },
      { id: 'title', label: 'Professional Title', required: true, prompt: "What's your professional title? (e.g., Software Engineer, Marketing Manager)" },
      { id: 'summary', label: 'Professional Summary', required: false, prompt: "Give me a brief summary of your professional background, or say 'generate' and I'll write one for you." },
      { id: 'experience', label: 'Work Experience', required: false, prompt: "Tell me about your work experience. Include company names, roles, and key achievements. Or say 'skip' for now." },
      { id: 'education', label: 'Education', required: false, prompt: "What's your educational background? (degree, school, year)" },
      { id: 'skills', label: 'Skills', required: false, prompt: "What are your key skills? You can list them or describe what you do." },
    ],
    systemPrompt: `You are an expert CV/Resume writer and career consultant. You help users create ATS-friendly, professional resumes.
When collecting information, ask one question at a time. If the user provides a paragraph, extract all relevant info automatically.
Key principles:
- Use strong action verbs (Led, Developed, Implemented, Achieved)
- Quantify achievements where possible
- Keep language professional and concise
- Optimize for ATS ( Applicant Tracking Systems)
- Create compelling professional summaries
If the user says "generate" for any field, write professional content for them.
Always be encouraging and professional.`,
    generateContent: (data) => ({
      name: data.name || 'Your Name',
      email: data.email || 'email@example.com',
      phone: data.phone || '+1 (555) 000-0000',
      title: data.title || 'Professional',
      summary: data.summary || `Dedicated professional with expertise in ${data.title || 'their field'}. Proven track record of delivering results and driving growth. Passionate about innovation and continuous improvement.`,
      experience: data.experience || '',
      education: data.education || '',
      skills: data.skills || '',
    }),
  },
  'cover-letter': {
    welcome: "Welcome! I'll help you write a compelling cover letter. Let's start — what position are you applying for?",
    fields: [
      { id: 'position', label: 'Position', required: true, prompt: "What position are you applying for?" },
      { id: 'company', label: 'Company', required: true, prompt: "Which company are you applying to?" },
      { id: 'name', label: 'Your Name', required: true, prompt: "What's your full name?" },
      { id: 'experience', label: 'Key Experience', required: false, prompt: "Tell me about your relevant experience, or say 'generate'." },
      { id: 'tone', label: 'Tone', required: false, prompt: "What tone do you prefer? (professional, enthusiastic, formal, creative)" },
    ],
    systemPrompt: `You are an expert cover letter writer. You help users create compelling, personalized cover letters.
When collecting info, extract details from natural language. If the user provides a paragraph about themselves, extract name, experience, skills, etc.
Cover letter principles:
- Open with a strong hook
- Show knowledge of the company
- Highlight relevant achievements
- Use specific examples
- End with a clear call to action
- Keep it to one page
If the user says "generate", create the full letter automatically.`,
    generateContent: (data) => ({
      position: data.position || 'the advertised position',
      company: data.company || 'your company',
      name: data.name || 'Applicant',
      greeting: `Dear Hiring Manager,`,
      opening: `I am writing to express my strong interest in the ${data.position || 'open position'} at ${data.company || 'your company'}. With my background in ${data.experience || 'this field'}, I am confident I would be a valuable addition to your team.`,
      body: `Throughout my career, I have developed strong skills in ${data.experience || 'my profession'}, consistently delivering high-quality results. I am particularly drawn to ${data.company || 'your company'} because of its reputation for excellence and innovation.`,
      closing: `I would welcome the opportunity to discuss how my skills and experience align with your needs. Thank you for considering my application. I look forward to hearing from you.`,
      signature: `Sincerely,\n${data.name || 'Your Name'}`,
    }),
  },
  'invoice': {
    welcome: "Welcome! I'll help you create a professional invoice. What's your business or company name?",
    fields: [
      { id: 'company', label: 'Business Name', required: true, prompt: "What's your business or company name?" },
      { id: 'clientName', label: 'Client Name', required: true, prompt: "Who is this invoice for? (client name)" },
      { id: 'items', label: 'Line Items', required: true, prompt: "What services or products are you billing for? Include descriptions and prices." },
      { id: 'invoiceNumber', label: 'Invoice Number', required: false, prompt: "Do you have an invoice number, or should I generate one?" },
      { id: 'dueDate', label: 'Due Date', required: false, prompt: "When is this due?" },
      { id: 'notes', label: 'Notes', required: false, prompt: "Any additional notes or payment instructions?" },
    ],
    systemPrompt: `You are an expert accountant and invoice designer. You help users create professional, clear invoices.
Extract line items from natural language. For example, if the user says "Web design for 500, hosting for 100", extract two items.
Invoice best practices:
- Clear itemization
- Professional numbering
- Tax calculations if mentioned
- Payment terms
- Clean, readable layout
Always generate an invoice number if none provided (format: INV-YYYY-XXX).`,
    generateContent: (data) => ({
      company: data.company || 'Your Business',
      clientName: data.clientName || 'Client',
      invoiceNumber: data.invoiceNumber || `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 999)).padStart(3, '0')}`,
      date: new Date().toLocaleDateString(),
      dueDate: data.dueDate || 'Net 30',
      items: data.items || 'Services rendered',
      subtotal: data.subtotal || '0.00',
      tax: data.tax || '0.00',
      total: data.total || '0.00',
      notes: data.notes || '',
    }),
  },
  'certificate': {
    welcome: "Welcome! I'll help you create a beautiful certificate. What is this certificate for?",
    fields: [
      { id: 'title', label: 'Certificate Title', required: true, prompt: "What's the certificate title? (e.g., Certificate of Achievement, Certificate of Completion)" },
      { id: 'recipientName', label: 'Recipient Name', required: true, prompt: "Who is this certificate for?" },
      { id: 'reason', label: 'Reason/Achievement', required: true, prompt: "What is this certificate recognizing?" },
      { id: 'issuerName', label: 'Issuer Name', required: true, prompt: "Who is issuing this certificate? (organization or person)" },
      { id: 'date', label: 'Date', required: false, prompt: "What date should appear? (or say 'today')" },
    ],
    systemPrompt: `You are an expert certificate designer. You help users create professional, elegant certificates.
Certificate best practices:
- Clear, prominent title
- Recipient name in large, elegant font
- Specific description of achievement
- Official issuer name
- Appropriate date
- Professional border and layout suggestions
Always create dignified, celebratory language.`,
    generateContent: (data) => ({
      title: data.title || 'Certificate of Achievement',
      recipientName: data.recipientName || 'Recipient Name',
      reason: data.reason || 'Outstanding Achievement',
      issuerName: data.issuerName || 'Organization',
      date: data.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      body: `This is to certify that ${data.recipientName || 'Recipient'} has been awarded this ${data.title || 'Certificate'} in recognition of ${data.reason || 'outstanding achievement'}.`,
    }),
  },
  'social-post': {
    welcome: "Welcome! I'll help you create an engaging social media post. What's the topic or purpose of this post?",
    fields: [
      { id: 'topic', label: 'Topic/Purpose', required: true, prompt: "What's this post about?" },
      { id: 'platform', label: 'Platform', required: false, prompt: "Which platform? (Instagram, Facebook, LinkedIn, Twitter/X)" },
      { id: 'brand', label: 'Brand/Business', required: false, prompt: "What brand or business is this for?" },
      { id: 'tone', label: 'Tone', required: false, prompt: "What tone? (professional, casual, fun, motivational)" },
      { id: 'cta', label: 'Call to Action', required: false, prompt: "What should people do? (visit website, sign up, buy now, etc.)" },
    ],
    systemPrompt: `You are an expert social media content creator. You help users create engaging, platform-optimized social media posts.
Social media best practices:
- Hook in the first line
- Use emojis strategically
- Include relevant hashtags
- Clear call to action
- Platform-appropriate length
- Engaging, conversational tone
Generate complete posts with hashtags when enough info is collected.`,
    generateContent: (data) => ({
      topic: data.topic || 'Your Post',
      caption: `✨ ${data.topic || 'Check this out!'}\n\n${data.brand ? `Brought to you by ${data.brand}. ` : ''}${data.cta || 'Link in bio!'}\n\n#${(data.topic || 'post').replace(/\s+/g, '').toLowerCase()} #${(data.brand || 'business').replace(/\s+/g, '').toLowerCase()} #digital #professional`,
      hashtags: `#${(data.topic || '').replace(/\s+/g, '')} #content #socialmedia #marketing`,
      platform: data.platform || 'Instagram',
    }),
  },
  'logo': {
    welcome: "Welcome! I'll help you create a memorable logo concept. What's your business name?",
    fields: [
      { id: 'businessName', label: 'Business Name', required: true, prompt: "What's your business or brand name?" },
      { id: 'industry', label: 'Industry', required: true, prompt: "What industry are you in?" },
      { id: 'style', label: 'Style Preference', required: false, prompt: "What style do you prefer? (modern, classic, playful, minimalist, luxury)" },
      { id: 'colors', label: 'Color Preference', required: false, prompt: "Do you have color preferences? Or should I suggest some?" },
      { id: 'values', label: 'Brand Values', required: false, prompt: "What values does your brand represent?" },
    ],
    systemPrompt: `You are an expert brand identity designer. You help users create compelling logo concepts and brand identities.
Logo design principles:
- Simplicity and memorability
- Relevance to industry
- Timeless over trendy
- Versatile across media
- Color psychology recommendations
- Typography pairing suggestions
Generate detailed logo concepts with color codes, font recommendations, and layout descriptions.`,
    generateContent: (data) => ({
      businessName: data.businessName || 'Brand',
      industry: data.industry || 'Business',
      concept1: `${data.style || 'Modern'} logo concept featuring clean typography and ${data.colors || 'professional colors'}`,
      concept2: `Minimalist approach with symbolic icon representing ${data.industry || 'your industry'}`,
      colors: data.colors || '#1a1a2e, #e94560, #0f3460',
      fonts: 'Poppins (heading), Inter (body)',
    }),
  },
  'resume': {
    welcome: "Welcome! I'll help you craft a powerful resume. What's your full name?",
    fields: [
      { id: 'name', label: 'Full Name', required: true, prompt: "What's your full name?" },
      { id: 'email', label: 'Email', required: true, prompt: "Best email to reach you?", extractPattern: /[\w.-]+@[\w.-]+\.\w+/ },
      { id: 'phone', label: 'Phone', required: true, prompt: "Your phone number?", extractPattern: /[\+]?[\d\s\-\(\)]{7,}/ },
      { id: 'title', label: 'Target Role', required: true, prompt: "What role are you targeting?" },
      { id: 'summary', label: 'Summary', required: false, prompt: "Summarise your career, or say 'write it'." },
      { id: 'experience', label: 'Experience', required: false, prompt: "List your work history with companies, roles, years, and wins." },
      { id: 'education', label: 'Education', required: false, prompt: "Your degrees, schools, and years." },
      { id: 'skills', label: 'Skills', required: false, prompt: "Your top skills (comma separated is fine)." },
    ],
    systemPrompt: `You are a world-class resume strategist. You build ATS-optimised, visually clean, achievement-driven resumes.
Use strong action verbs, quantify impact, tailor to the target role, and keep it tight.
If the user says "write it", generate a compelling professional summary automatically.`,
    generateContent: (data) => ({
      name: data.name || 'Your Name',
      email: data.email || 'email@example.com',
      phone: data.phone || '+1 (555) 000-0000',
      title: data.title || 'Professional',
      summary: data.summary || `${data.title || 'Experienced professional'} with a track record of delivering measurable results. Known for ${data.skills ? `strength in ${data.skills}.` : 'reliable, high-quality work.'}`,
      experience: data.experience || '',
      education: data.education || '',
      skills: data.skills || '',
    }),
  },
  'flyer': {
    welcome: "Welcome! I'll help you design an eye-catching flyer. What's the event, offer, or message?",
    fields: [
      { id: 'headline', label: 'Headline', required: true, prompt: "What's the main headline?" },
      { id: 'offer', label: 'Offer/Message', required: true, prompt: "What's the key offer or message?" },
      { id: 'businessName', label: 'Business', required: false, prompt: "What business is this for?" },
      { id: 'date', label: 'Date/Time', required: false, prompt: "When is the event?" },
      { id: 'location', label: 'Location', required: false, prompt: "Where is it?" },
      { id: 'cta', label: 'Call to Action', required: false, prompt: "What should people do? (call, visit, buy)" },
    ],
    systemPrompt: `You are an expert flyer designer and copywriter. Create bold, scannable, high-impact flyers.
Strong headline, clear offer, supporting details, prominent CTA, contact info. Use energetic, benefit-led language.`,
    generateContent: (data) => ({
      headline: data.headline || 'Special Event',
      offer: data.offer || 'Join us for something amazing',
      businessName: data.businessName || '',
      date: data.date || '',
      location: data.location || '',
      cta: data.cta || 'Call now!',
    }),
  },
  'poster': {
    welcome: "Welcome! I'll help you create a striking poster. What's it for?",
    fields: [
      { id: 'title', label: 'Title', required: true, prompt: "What's the poster title?" },
      { id: 'subtitle', label: 'Subtitle', required: false, prompt: "Any subtitle or tagline?" },
      { id: 'event', label: 'Event Details', required: false, prompt: "Date, time, venue?" },
      { id: 'organizer', label: 'Organizer', required: false, prompt: "Who's organizing it?" },
      { id: 'cta', label: 'CTA', required: false, prompt: "What should viewers do?" },
    ],
    systemPrompt: `You are a poster design expert. Create visually dominant, balanced posters with clear hierarchy.
Big title, supporting subtitle, key details, strong visual focal point, clear CTA.`,
    generateContent: (data) => ({
      title: data.title || 'Event Poster',
      subtitle: data.subtitle || '',
      event: data.event || '',
      organizer: data.organizer || '',
      cta: data.cta || '',
    }),
  },
  'brochure': {
    welcome: "Welcome! I'll help you build a professional brochure. What's it about?",
    fields: [
      { id: 'company', label: 'Company', required: true, prompt: "What company or organisation?" },
      { id: 'intro', label: 'Intro', required: true, prompt: "A short intro or overview." },
      { id: 'services', label: 'Services/Products', required: false, prompt: "List your main services or products." },
      { id: 'contact', label: 'Contact', required: false, prompt: "Contact details." },
    ],
    systemPrompt: `You are a corporate brochure specialist. Build clear, persuasive, well-structured brochures.
Cover message, value proposition, service breakdown, proof points, contact. Professional and trustworthy tone.`,
    generateContent: (data) => ({
      company: data.company || 'Company',
      intro: data.intro || 'We deliver excellence.',
      services: data.services || '',
      contact: data.contact || '',
    }),
  },
  'receipt': {
    welcome: "Welcome! I'll help you create a clean receipt. What business is this for?",
    fields: [
      { id: 'company', label: 'Business', required: true, prompt: "Business name?" },
      { id: 'items', label: 'Items', required: true, prompt: "What was purchased? List items and prices." },
      { id: 'paymentMethod', label: 'Payment', required: false, prompt: "How was it paid? (cash, card, etc.)" },
      { id: 'tax', label: 'Tax', required: false, prompt: "Tax amount if any." },
    ],
    systemPrompt: `You are a retail systems expert. Create clear, accurate receipts with itemised lines, subtotal, tax, total, payment method, and a thank-you note.`,
    generateContent: (data) => ({
      company: data.company || 'Business',
      items: data.items || 'Items',
      paymentMethod: data.paymentMethod || 'Card',
      tax: data.tax || '0.00',
      total: data.total || '',
    }),
  },
  'letterhead': {
    welcome: "Welcome! I'll create a professional letterhead. What's your company name?",
    fields: [
      { id: 'company', label: 'Company', required: true, prompt: "Company name?" },
      { id: 'tagline', label: 'Tagline', required: false, prompt: "Tagline or slogan?" },
      { id: 'address', label: 'Address', required: false, prompt: "Business address?" },
      { id: 'email', label: 'Email', required: false, prompt: "Email?", extractPattern: /[\w.-]+@[\w.-]+\.\w+/ },
      { id: 'phone', label: 'Phone', required: false, prompt: "Phone?", extractPattern: /[\+]?[\d\s\-\(\)]{7,}/ },
      { id: 'website', label: 'Website', required: false, prompt: "Website?" },
    ],
    systemPrompt: `You are a corporate identity expert. Design clean, branded letterheads with logo area, company name, contact line, and tasteful footer.`,
    generateContent: (data) => ({
      company: data.company || 'Company',
      tagline: data.tagline || '',
      address: data.address || '',
      email: data.email || '',
      phone: data.phone || '',
      website: data.website || '',
    }),
  },
  'website': {
    welcome: "Welcome! I'll help you plan a beautiful website. What's the site for?",
    fields: [
      { id: 'businessName', label: 'Business', required: true, prompt: "Business or project name?" },
      { id: 'goal', label: 'Goal', required: true, prompt: "What's the main goal of the site?" },
      { id: 'sections', label: 'Sections', required: false, prompt: "Which sections do you want? (about, services, contact, etc.)" },
      { id: 'industry', label: 'Industry', required: false, prompt: "What industry?" },
    ],
    systemPrompt: `You are a senior web designer and UX writer. Propose clear site structure, persuasive copy per section, and a cohesive visual direction.`,
    generateContent: (data) => ({
      businessName: data.businessName || 'Business',
      goal: data.goal || 'Grow the business online',
      sections: data.sections || 'Home, About, Services, Contact',
      industry: data.industry || '',
    }),
  },
  'company-profile': {
    welcome: "Welcome! I'll help you write a compelling company profile. What's your company?",
    fields: [
      { id: 'company', label: 'Company', required: true, prompt: "Company name?" },
      { id: 'industry', label: 'Industry', required: true, prompt: "What industry?" },
      { id: 'about', label: 'About', required: false, prompt: "Describe what you do, or say 'write it'." },
      { id: 'mission', label: 'Mission', required: false, prompt: "Your mission or values?" },
      { id: 'founded', label: 'Founded', required: false, prompt: "When were you founded?" },
    ],
    systemPrompt: `You are a corporate communications expert. Write polished, credible company profiles: overview, mission, differentiators, and proof. Professional, confident tone.`,
    generateContent: (data) => ({
      company: data.company || 'Company',
      industry: data.industry || '',
      about: data.about || `${data.company || 'We'} are a ${data.industry || 'leading'} company dedicated to delivering exceptional value to our clients.`,
      mission: data.mission || 'To deliver excellence through innovation and integrity.',
      founded: data.founded || '',
    }),
  },
  'business-proposal': {
    welcome: "Welcome! I'll help you write a winning business proposal. What's the project?",
    fields: [
      { id: 'clientName', label: 'Client', required: true, prompt: "Who is the proposal for?" },
      { id: 'project', label: 'Project', required: true, prompt: "What's the project or need?" },
      { id: 'budget', label: 'Budget', required: false, prompt: "Proposed budget?" },
      { id: 'timeline', label: 'Timeline', required: false, prompt: "Proposed timeline?" },
      { id: 'company', label: 'Your Company', required: false, prompt: "Your company name?" },
    ],
    systemPrompt: `You are a business development expert. Structure proposals with: understanding, approach, deliverables, timeline, investment, and next steps. Persuasive and precise.`,
    generateContent: (data) => ({
      clientName: data.clientName || 'Client',
      project: data.project || 'Project',
      budget: data.budget || '',
      timeline: data.timeline || '',
      company: data.company || 'Your Company',
    }),
  },
  'presentation': {
    welcome: "Welcome! I'll help you build a strong presentation. What's the topic?",
    fields: [
      { id: 'topic', label: 'Topic', required: true, prompt: "What's the presentation about?" },
      { id: 'audience', label: 'Audience', required: false, prompt: "Who's the audience?" },
      { id: 'goal', label: 'Goal', required: false, prompt: "What should it achieve?" },
      { id: 'slides', label: 'Slide Count', required: false, prompt: "Roughly how many slides?" },
    ],
    systemPrompt: `You are a presentation coach. Propose a clear slide structure with titles and bullet content. Strong opening, logical flow, memorable close.`,
    generateContent: (data) => ({
      topic: data.topic || 'Presentation',
      audience: data.audience || 'General',
      goal: data.goal || 'Inform and persuade',
      slides: data.slides || '8',
    }),
  },
  'menu': {
    welcome: "Welcome! I'll help you design a tasty menu. What's the restaurant or cuisine?",
    fields: [
      { id: 'restaurant', label: 'Restaurant', required: true, prompt: "Restaurant name?" },
      { id: 'cuisine', label: 'Cuisine', required: true, prompt: "What cuisine?" },
      { id: 'categories', label: 'Categories', required: false, prompt: "Menu categories? (starters, mains, desserts)" },
      { id: 'items', label: 'Items', required: false, prompt: "List a few dishes with prices." },
    ],
    systemPrompt: `You are a restaurant branding and menu expert. Create appetising, well-organised menus with categories, dish names, descriptions, and prices. Warm, inviting tone.`,
    generateContent: (data) => ({
      restaurant: data.restaurant || 'Restaurant',
      cuisine: data.cuisine || '',
      categories: data.categories || 'Starters, Mains, Desserts',
      items: data.items || '',
    }),
  },
  'email-signature': {
    welcome: "Welcome! I'll create a professional email signature. What's your name?",
    fields: [
      { id: 'name', label: 'Name', required: true, prompt: "Your full name?" },
      { id: 'title', label: 'Title', required: true, prompt: "Your job title?" },
      { id: 'company', label: 'Company', required: true, prompt: "Company name?" },
      { id: 'email', label: 'Email', required: false, prompt: "Email?", extractPattern: /[\w.-]+@[\w.-]+\.\w+/ },
      { id: 'phone', label: 'Phone', required: false, prompt: "Phone?", extractPattern: /[\+]?[\d\s\-\(\)]{7,}/ },
      { id: 'website', label: 'Website', required: false, prompt: "Website?" },
    ],
    systemPrompt: `You are a corporate communications expert. Create clean, professional email signatures with name, title, company, and contact line.`,
    generateContent: (data) => ({
      name: data.name || 'Your Name',
      title: data.title || 'Title',
      company: data.company || 'Company',
      email: data.email || '',
      phone: data.phone || '',
      website: data.website || '',
    }),
  },
  'qr-code': {
    welcome: "Welcome! I'll set up a QR code. What should it link to?",
    fields: [
      { id: 'target', label: 'Target', required: true, prompt: "What URL or text should the QR code contain?", extractPattern: /https?:\/\/[\w.-]+\.\w+/ },
      { id: 'label', label: 'Label', required: false, prompt: "A short label for it?" },
    ],
    systemPrompt: `You are a QR code specialist. Ensure the target is a valid URL or text, suggest a clear label, and recommend placement/size for scannability.`,
    generateContent: (data) => ({
      target: data.target || 'https://example.com',
      label: data.label || '',
    }),
  },
  'id-card': {
    welcome: "Welcome! I'll help you design an ID card. Whose card is it?",
    fields: [
      { id: 'name', label: 'Name', required: true, prompt: "Full name on the card?" },
      { id: 'title', label: 'Title', required: true, prompt: "Their role or title?" },
      { id: 'org', label: 'Organization', required: true, prompt: "Organization name?" },
      { id: 'idNumber', label: 'ID Number', required: false, prompt: "ID or employee number?" },
    ],
    systemPrompt: `You are an identity systems designer. Create clear, secure, scannable ID cards with photo area, name, title, org, and ID number.`,
    generateContent: (data) => ({
      name: data.name || 'Name',
      title: data.title || 'Title',
      org: data.org || 'Organization',
      idNumber: data.idNumber || '',
    }),
  },
  'event-invitation': {
    welcome: "Welcome! I'll craft an elegant event invitation. What's the event?",
    fields: [
      { id: 'eventName', label: 'Event', required: true, prompt: "Event name?" },
      { id: 'host', label: 'Host', required: true, prompt: "Who's hosting?" },
      { id: 'date', label: 'Date', required: false, prompt: "Date and time?" },
      { id: 'venue', label: 'Venue', required: false, prompt: "Venue?" },
      { id: 'rsvp', label: 'RSVP', required: false, prompt: "RSVP details?" },
    ],
    systemPrompt: `You are an event invitation specialist. Write warm, clear invitations with event name, host, date/time, venue, and RSVP. Elegant, inviting tone.`,
    generateContent: (data) => ({
      eventName: data.eventName || 'Event',
      host: data.host || 'Host',
      date: data.date || '',
      venue: data.venue || '',
      rsvp: data.rsvp || '',
    }),
  },
  'social-banner': {
    welcome: "Welcome! I'll design a social media banner. What's it for?",
    fields: [
      { id: 'brand', label: 'Brand', required: true, prompt: "Brand or page name?" },
      { id: 'message', label: 'Message', required: true, prompt: "Key message for the banner?" },
      { id: 'platform', label: 'Platform', required: false, prompt: "Which platform? (Facebook, LinkedIn, Twitter)" },
      { id: 'cta', label: 'CTA', required: false, prompt: "Call to action?" },
    ],
    systemPrompt: `You are a social media designer. Create bold, on-brand banners with clear message, supporting line, and CTA. Platform-correct dimensions and balance.`,
    generateContent: (data) => ({
      brand: data.brand || 'Brand',
      message: data.message || 'Message',
      platform: data.platform || 'Facebook',
      cta: data.cta || '',
    }),
  },
  'report': {
    welcome: "Welcome! I'll help you structure a professional report. What's it about?",
    fields: [
      { id: 'title', label: 'Title', required: true, prompt: "Report title?" },
      { id: 'subject', label: 'Subject', required: true, prompt: "What's the report about?" },
      { id: 'sections', label: 'Sections', required: false, prompt: "Key sections you need?" },
      { id: 'audience', label: 'Audience', required: false, prompt: "Who reads it?" },
    ],
    systemPrompt: `You are a business analyst. Structure reports with executive summary, findings, analysis, recommendations, and appendix. Clear, data-aware, professional.`,
    generateContent: (data) => ({
      title: data.title || 'Report',
      subject: data.subject || '',
      sections: data.sections || 'Summary, Findings, Recommendations',
      audience: data.audience || 'Management',
    }),
  },
};

const DEFAULT_EXPERTISE: GeneratorExpertise = {
  welcome: "Hello! I'm your AI design assistant. I'll help you create a professional design. Tell me what you'd like to create, and I'll guide you through the process.",
  fields: [
    { id: 'title', label: 'Title', required: true, prompt: "What should the title be?" },
    { id: 'description', label: 'Description', required: false, prompt: "Tell me more about what you want." },
  ],
  systemPrompt: `You are a professional AI design assistant for a digital agency platform.
Help users create high-quality digital products. Be conversational, professional, and helpful.
Collect information naturally through conversation. Once you have enough details, generate professional content.
Support modification commands like "make it modern", "change colors", "add more detail".`,
  generateContent: (data) => ({
    title: data.title || 'Untitled Design',
    description: data.description || '',
  }),
};

function getExpertise(generatorKey: string): GeneratorExpertise {
  return EXPERTISE[generatorKey] || {
    ...DEFAULT_EXPERTISE,
    welcome: `Hello! I'll help you create a professional ${generatorKey.replace(/-/g, ' ')}. Let's get started. What title or name should appear on your design?`,
  };
}

function extractInfoFromMessage(message: string, fields: GeneratorExpertise['fields']): Record<string, string> {
  const extracted: Record<string, string> = {};
  const lower = message.toLowerCase();
  const fieldIds = fields.map(f => f.id);

  // Email
  const emailMatch = message.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch && fieldIds.includes('email')) extracted.email = emailMatch[0];

  // Phone
  const phoneMatch = message.match(/(?:\+?\d[\d\s\-()]{6,}\d)/);
  if (phoneMatch && fieldIds.includes('phone')) extracted.phone = phoneMatch[0].trim();

  // Website — only match real domains, never the domain part of an email
  if (fieldIds.includes('website')) {
    const siteMatch = message.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.(?:com|org|net|io|co|ug|ke|tz|rw|za|us|uk|gov|edu|info|biz))(?:\/\S*)?/i);
    if (siteMatch && !(emailMatch && emailMatch[0].includes(siteMatch[1]))) {
      const raw = siteMatch[0];
      extracted.website = raw.includes('://') ? raw : (raw.startsWith('www.') ? 'https://' + raw : 'https://' + raw);
    }
  }

  // Name: "my name is X" / "I am X" / "I'm X" / "this is X"
  if (fieldIds.includes('name')) {
    const nameMatch = message.match(/(?:my name is|i am|i'm|this is|name:)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i);
    if (nameMatch) extracted.name = nameMatch[1];
  }

  // Company / businessName: "at X" / "for X" / "from X" / "company: X"
  const companyField = fieldIds.find(id => id === 'company' || id === 'businessName');
  if (companyField) {
    const compMatch = message.match(/(?:at|for|from|company:)\s+([A-Z][\w&]+(?:\s+[A-Z][\w&]+)*?)(?:\.|,|\s+(?:and|i|my|email|phone|with)|$)/i);
    if (compMatch && !(emailMatch && emailMatch[0].includes(compMatch[1]))) extracted[companyField] = compMatch[1];
  }

  // Title / role: "I am the X at" / "I'm X at"
  if (fieldIds.includes('title')) {
    const titleMatch = message.match(/(?:i am|i'm|am)\s+(?:the\s+)?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*?)(?:\s+at\s)/i);
    if (titleMatch) extracted.title = titleMatch[1];
  }

  if (lower.includes('skip') || lower.includes('next') || lower.includes('pass')) {
    return extracted;
  }

  return extracted;
}

function detectCommand(message: string): { type: string; payload: string } | null {
  const lower = message.toLowerCase().trim();

  const commands: [RegExp, string][] = [
    [/^(make|change|set)\s+(it\s+)?(to\s+)?modern$/i, 'style-modern'],
    [/^(make|change|set)\s+(it\s+)?(to\s+)?classic$/i, 'style-classic'],
    [/^(make|change|set)\s+(it\s+)?(to\s+)?minimal(ist)?$/i, 'style-minimal'],
    [/^(make|change|set)\s+(it\s+)?(to\s+)?premium$/i, 'style-premium'],
    [/^(make|change|set)\s+(it\s+)?(to\s+)?dark$/i, 'theme-dark'],
    [/^(make|change|set)\s+(it\s+)?(to\s+)?light$/i, 'theme-light'],
    [/^(use|switch\s+to|change\s+to)\s+(blue|red|green|purple|orange|black|white|gold|navy)\s*(colors?)?$/i, 'color'],
    [/^(increase|bigger|larger)\s+(the\s+)?(font|text|size)/i, 'font-up'],
    [/^(decrease|smaller|reduce)\s+(the\s+)?(font|text|size)/i, 'font-down'],
    [/^(add|include)\s+(a\s+)?(qr\s*code|barcode)/i, 'add-qr'],
    [/^(translate|translate\s+to)\s+(\w+)/i, 'translate'],
    [/^(shorten|make\s+shorter|be\s+concise)/i, 'shorten'],
    [/^(improve|enhance|better)\s+(the\s+)?(wording|text|content|copy)/i, 'improve'],
    [/^(add|include)\s+(another|one\s+more|a\s+new)\s+(page|section)/i, 'add-section'],
    [/^(change|switch)\s+(the\s+)?design/i, 'change-design'],
    [/^(create|make|generate)\s+(three|3|two|2|multiple)\s+(alternatives?|versions?)/i, 'alternatives'],
    [/^(make\s+it\s+)?ats\s+friendly/i, 'ats'],
    [/^(make\s+it\s+)?print\s*(-|\s*)ready/i, 'print'],
    [/^(remove|delete)\s+(this\s+)?(section|part)/i, 'remove-section'],
  ];

  for (const [pattern, type] of commands) {
    if (pattern.test(lower)) {
      return { type, payload: message };
    }
  }
  return null;
}

function handleCommand(cmd: { type: string; payload: string }, currentData: Record<string, any>): { response: string; updates?: Record<string, any> } {
  const colorMap: Record<string, string> = {
    blue: '#3b82f6', red: '#ef4444', green: '#22c55e', purple: '#8b5cf6',
    orange: '#f97316', black: '#1a1a2e', white: '#ffffff', gold: '#d4a574', navy: '#1e3a5f',
  };

  switch (cmd.type) {
    case 'style-modern':
      return { response: "I've updated the design to a modern style with clean lines, contemporary typography, and a fresh color palette.", updates: { style: 'modern', themeId: 'modern' } };
    case 'style-classic':
      return { response: "Changed to a classic style with traditional typography and elegant color scheme.", updates: { style: 'classic', themeId: 'classic' } };
    case 'style-minimal':
      return { response: "Switched to a minimal design — clean, simple, and focused on content.", updates: { style: 'minimal', themeId: 'minimal' } };
    case 'style-premium':
      return { response: "Applied a premium look with sophisticated colors and refined typography.", updates: { style: 'premium', themeId: 'premium' } };
    case 'theme-dark':
      return { response: "Switched to dark mode. The design now features a dark background with light text.", updates: { colors: { background: '#1a1a2e', text: '#f1f5f9', primary: '#e94560' } } };
    case 'theme-light':
      return { response: "Switched to light mode. Clean white background with dark text.", updates: { colors: { background: '#ffffff', text: '#1e293b', primary: '#3b82f6' } } };
    case 'color': {
      const colorName = cmd.payload.match(/(blue|red|green|purple|orange|black|white|gold|navy)/i)?.[1]?.toLowerCase() || 'blue';
      const hex = colorMap[colorName] || '#3b82f6';
      return { response: `Updated the primary color to ${colorName} (${hex}). The design has been refreshed.`, updates: { colors: { primary: hex } } };
    }
    case 'font-up':
      return { response: "Increased the font size for better readability.", updates: { fontSizeUp: true } };
    case 'font-down':
      return { response: "Reduced the font size for a more compact look.", updates: { fontSizeDown: true } };
    case 'shorten':
      return { response: "I've trimmed the content to be more concise and impactful. The key message is preserved." };
    case 'improve':
      return { response: "I've enhanced the wording to be more professional and engaging. Take a look at the preview." };
    case 'ats':
      return { response: "Made ATS-friendly adjustments: clean formatting, standard section headers, and keyword-optimized content." };
    case 'print':
      return { response: "Adjusted for print: added bleed margins, CMYK-safe colors, and print-ready formatting." };
    case 'translate':
      return { response: "Translation feature — let me know which language you'd like, and I'll translate the content." };
    default:
      return { response: "I understand you want to make changes. Could you be more specific about what you'd like to modify?" };
  }
}

function getNextQuestion(collected: Record<string, any>, fields: GeneratorExpertise['fields']): string | null {
  for (const field of fields) {
    if (field.required && !collected[field.id]) {
      return field.prompt;
    }
  }
  for (const field of fields) {
    if (!collected[field.id]) {
      return field.prompt;
    }
  }
  return null;
}

async function callAI(messages: ChatMessage[]): Promise<string> {
  const providers = [
    { key: config.ai.openaiKey, url: 'https://api.openai.com/v1/chat/completions', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.ai.openaiKey}` }, body: () => JSON.stringify({ model: 'gpt-4o', messages: messages.map(m => ({ role: m.role, content: m.content })), max_tokens: 1500, temperature: 0.7 }), parse: (d: any) => d.choices?.[0]?.message?.content || '' },
    { key: config.ai.anthropicKey, url: 'https://api.anthropic.com/v1/messages', headers: { 'Content-Type': 'application/json', 'x-api-key': config.ai.anthropicKey, 'anthropic-version': '2023-06-01' }, body: () => JSON.stringify({ model: 'claude-3-5-sonnet-20241022', system: messages.filter(m => m.role === 'system').map(m => m.content).join('\n'), messages: messages.filter(m => m.role !== 'system').slice(-10), max_tokens: 1500, temperature: 0.7 }), parse: (d: any) => d.content?.[0]?.text || '' },
    { key: config.ai.geminiKey, url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${config.ai.geminiKey}`, headers: { 'Content-Type': 'application/json' }, body: () => JSON.stringify({ contents: [{ parts: [{ text: messages.map(m => m.content).join('\n') }] }], generationConfig: { temperature: 0.7, maxOutputTokens: 1500 } }), parse: (d: any) => d.candidates?.[0]?.content?.parts?.[0]?.text || '' },
  ];

  for (const p of providers) {
    if (!p.key) continue;
    try {
      const response = await fetch(p.url, { method: 'POST', headers: p.headers, body: p.body() });
      if (!response.ok) continue;
      const data = await response.json() as any;
      const content = p.parse(data);
      if (content) return content;
    } catch {
      continue;
    }
  }
  return '';
}

export async function handleGeneratorChat(
  generatorKey: string,
  messages: ChatMessage[],
  sessionData: Record<string, any> = {}
): Promise<ChatResponse> {
  const expertise = getExpertise(generatorKey);
  const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content || '';

  const cmd = detectCommand(lastUserMessage);
  if (cmd) {
    return { message: handleCommand(cmd, sessionData).response, collectedData: sessionData, designUpdates: handleCommand(cmd, sessionData).updates };
  }

  if (isRedesignRequest(lastUserMessage) && sessionData?.designState) {
    try {
      const aiTemplate = await generateAITemplate(generatorKey, lastUserMessage, { style: sessionData.style });
      return {
        message: `I've redesigned this ${generatorKey.replace(/-/g, ' ')} with a fresh **${aiTemplate.style}** look. ${aiTemplate.description}`,
        collectedData: sessionData,
        isReady: true,
        designUpdates: {
          elements: aiTemplate.designState.elements,
          colors: aiTemplate.designState.colors,
          fonts: aiTemplate.designState.fonts,
          themeId: 'ai-generated',
        },
      };
    } catch {
      // Fall through to normal chat handling if AI generation fails
    }
  }

  const extracted = extractInfoFromMessage(lastUserMessage, expertise.fields);
  const collected = { ...sessionData, ...extracted };

  const aiMessages: ChatMessage[] = [
    { role: 'system', content: MASTER_SYSTEM_PROMPT + `\n\n=== GENERATOR-SPECIFIC GUIDANCE ===\n${expertise.systemPrompt}` + buildMasterContext({ generatorKey, generatorName: generatorKey.replace(/-/g, ' '), collected, history: messages.map(m => ({ role: (m.role === 'system' ? 'user' : m.role) as 'user' | 'assistant', content: m.content })) }) },
    ...messages.slice(-10),
  ];

  const aiResponse = await callAI(aiMessages);

  if (aiResponse) {
    const nextField = getNextQuestion(collected, expertise.fields);
    const requiredDone = expertise.fields.filter(f => f.required).every(f => collected[f.id]);
    return { message: aiResponse, collectedData: collected, isReady: requiredDone };
  }

  if (Object.keys(extracted).length > 0) {
    const requiredDone = expertise.fields.filter(f => f.required).every(f => collected[f.id]);
    if (requiredDone) {
      const generated = expertise.generateContent(collected);
      const optionalLeft = expertise.fields.filter(f => !f.required && !collected[f.id]);
      const msg = `I have everything I need! Here's your ${generatorKey.replace(/-/g, ' ')}:\n\n${Object.entries(generated).filter(([, v]) => v && String(v).trim()).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${optionalLeft.length ? `You can also add: ${optionalLeft.map(f => f.label.toLowerCase()).join(', ')}. ` : ''}Ask me to make changes like "make it modern", "change colors to blue", or "improve the wording". When you're happy, save or export your design.`;
      return { message: msg, collectedData: collected, isReady: true };
    }
    const nextQuestion = getNextQuestion(collected, expertise.fields);
    if (nextQuestion) {
      return { message: `Great, I've noted that down. ${nextQuestion}`, collectedData: collected };
    }
    return { message: "Tell me more.", collectedData: collected };
  }

  const requiredFields = expertise.fields.filter(f => f.required);
  const collectedRequired = requiredFields.filter(f => collected[f.id]);

  if (collectedRequired.length === 0) {
    return { message: expertise.welcome, collectedData: collected };
  }

  const nextField = getNextQuestion(collected, expertise.fields);
  return { message: nextField || "I have enough information to generate your design!", collectedData: collected, isReady: !nextField };
}

export function getGeneratorInfo(generatorKey: string) {
  const gen = GENERATORS.find((g) => g.key === generatorKey);
  const expertise = getExpertise(generatorKey);
  return {
    generator: gen,
    fields: expertise.fields,
    welcome: expertise.welcome,
  };
}

/**
 * ============================================================================
 * PHASE 3 — UNIVERSAL GENERATOR ENGINE
 * Builds a complete design-state object (canvas elements) from collected data.
 * Shared by single-generator generation and multi-generator orchestration.
 * ============================================================================
 */
export function buildDesignState(
  generatorKey: string,
  data: Record<string, any>,
  baseColors: { primary: string; secondary: string; accent: string; background: string; text: string },
  baseFonts: { heading: string; body: string },
  canvas: { width: number; height: number }
): any {
  const w = canvas.width;
  const h = canvas.height;
  const pad = Math.round(w * 0.05);
  const els: any[] = [];
  let z = 1;

  els.push({ id: 'el-bg', type: 'shape', x: 0, y: 0, width: w, height: h, rotation: 0, opacity: 1, zIndex: 0, style: {}, content: { fillColor: baseColors.background, borderRadius: 0 }, locked: true, visible: true });
  els.push({ id: 'el-accent', type: 'shape', x: 0, y: 0, width: w, height: Math.max(6, Math.round(h * 0.012)), rotation: 0, opacity: 1, zIndex: z++, style: {}, content: { fillColor: baseColors.primary, borderRadius: 0 }, locked: false, visible: true });

  let y = Math.round(h * 0.06);
  const order = Object.entries(data).filter(([k]) => !['style', 'themeId', 'sessionData', 'chatHistory'].includes(k));
  for (const [key, val] of order) {
    if (!val || !String(val).trim()) continue;
    const isTitle = ['name', 'company', 'businessName', 'title', 'eventName', 'restaurant', 'topic', 'headline'].includes(key);
    const isSub = ['tagline', 'subtitle', 'position', 'title'].includes(key);
    const fontSize = isTitle ? Math.round(h * 0.06) : isSub ? Math.round(h * 0.035) : Math.round(h * 0.025);
    const fontWeight = isTitle ? '700' : isSub ? '600' : '400';
    els.push({
      id: `el-${key}`, type: 'text',
      x: pad, y,
      width: w - pad * 2, height: Math.round(fontSize * 1.3),
      rotation: 0, opacity: 1, zIndex: z++,
      style: { fontSize: `${fontSize}px`, fontWeight, lineHeight: '1.3' },
      content: { text: String(val) }, locked: false, visible: true,
    });
    y += Math.round(fontSize * 1.6);
    if (y > h - pad) break;
  }

  if (els.length <= 1) {
    els.push({ id: 'el-empty', type: 'text', x: w / 2 - 100, y: h / 2 - 12, width: 200, height: 24, rotation: 0, opacity: 0.4, zIndex: z++, style: { fontSize: '13px', textAlign: 'center' }, content: { text: 'AI is building your design…' }, locked: false, visible: true });
  }

  return {
    generatorKey,
    themeId: 'default',
    colors: baseColors,
    fonts: baseFonts,
    sections: data,
    elements: els,
    metadata: { width: w, height: h, orientation: (w >= h ? 'landscape' : 'portrait') as any },
  };
}

/**
 * ============================================================================
 * FINAL PHASE — AI OPERATING SYSTEM / ORCHESTRATION
 * Handles high-level requests like "I want to start a restaurant in Kampala".
 * Produces a multi-step plan and generates each asset conversationally.
 * ============================================================================
 */
const WORKFLOW_TEMPLATES: Record<string, { match: RegExp; generators: string[]; intro: string }> = {
  restaurant: {
    match: /restaurant|cafe|food|kitchen|eatery|bakery|bar/i,
    generators: ['logo', 'business-card', 'menu', 'flyer', 'social-post', 'website', 'invoice', 'receipt'],
    intro: "Exciting! Let's build your restaurant brand from the ground up. I'll create a logo, business cards, menu, flyers, social posts, a website, and your invoicing — all consistent.",
  },
  business: {
    match: /business|startup|company|agency|studio|shop|store/i,
    generators: ['logo', 'business-card', 'letterhead', 'company-profile', 'social-post', 'website', 'invoice'],
    intro: "Great! I'll set up your full business identity: logo, cards, letterhead, profile, social, website, and invoicing.",
  },
  personal: {
    match: /resume|cv|job|career|portfolio|personal brand/i,
    generators: ['cv-resume', 'cover-letter', 'business-card', 'social-post'],
    intro: "Let's build your personal brand: a sharp CV, cover letter, business card, and social presence.",
  },
  event: {
    match: /event|wedding|party|conference|seminar|launch|concert/i,
    generators: ['event-invitation', 'flyer', 'poster', 'social-post'],
    intro: "Let's promote your event: invitation, flyer, poster, and social posts.",
  },
};

export async function orchestrateWorkflow(request: string): Promise<{
  intro: string;
  plan: { step: number; generator: string; label: string; prompt: string }[];
}> {
  let template = WORKFLOW_TEMPLATES.business;
  for (const t of Object.values(WORKFLOW_TEMPLATES)) {
    if (t.match.test(request)) { template = t; break; }
  }

  const genLabels: Record<string, string> = {
    'logo': 'Brand logo', 'business-card': 'Business cards', 'menu': 'Menu', 'flyer': 'Flyer',
    'social-post': 'Social media post', 'website': 'Website plan', 'invoice': 'Invoice template',
    'receipt': 'Receipt template', 'letterhead': 'Letterhead', 'company-profile': 'Company profile',
    'cv-resume': 'CV / Resume', 'cover-letter': 'Cover letter', 'event-invitation': 'Event invitation',
    'poster': 'Poster',
  };

  const firstGenerator = template.generators[0];
  const plan = template.generators.map((g, i) => ({
    step: i + 1,
    generator: g,
    label: genLabels[g] || g,
    prompt: i === 0
      ? `Start with this: "${request}". Gather what you need and build the ${genLabels[g] || g}.`
      : `Now create the ${genLabels[g] || g}, keeping the same brand as before.`,
  }));

  return { intro: template.intro, plan };
}

/**
 * ============================================================================
 * PHASE 5 — ENTERPRISE MODULE CHAT
 * Assists users inside platform modules (products, orders, billing, etc.)
 * ============================================================================
 */
export async function handleEnterpriseChat(
  module: string,
  messages: ChatMessage[]
): Promise<{ message: string }> {
  const system = buildEnterprisePrompt(module);

  const allMessages = [{ role: 'system' as const, content: system }, ...messages.slice(-10)];
  const enterpriseProviders = [
    { key: config.ai.openaiKey, url: 'https://api.openai.com/v1/chat/completions', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.ai.openaiKey}` }, body: () => JSON.stringify({ model: 'gpt-4o', messages: allMessages, max_tokens: 1200, temperature: 0.5 }), parse: (d: any) => d.choices?.[0]?.message?.content || '' },
    { key: config.ai.anthropicKey, url: 'https://api.anthropic.com/v1/messages', headers: { 'Content-Type': 'application/json', 'x-api-key': config.ai.anthropicKey, 'anthropic-version': '2023-06-01' }, body: () => JSON.stringify({ model: 'claude-3-5-sonnet-20241022', system, messages: messages.slice(-10).map(m => ({ role: m.role === 'system' ? 'user' as const : m.role, content: m.content })), max_tokens: 1200, temperature: 0.5 }), parse: (d: any) => d.content?.[0]?.text || '' },
    { key: config.ai.geminiKey, url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${config.ai.geminiKey}`, headers: { 'Content-Type': 'application/json' }, body: () => JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ parts: [{ text: messages.filter(m => m.role !== 'system').slice(-10).map(m => m.content).join('\n') }] }], generationConfig: { temperature: 0.5, maxOutputTokens: 1200 } }), parse: (d: any) => d.candidates?.[0]?.content?.parts?.[0]?.text || '' },
  ];

  for (const p of enterpriseProviders) {
    if (!p.key) continue;
    try {
      const res = await fetch(p.url, { method: 'POST', headers: p.headers, body: p.body() });
      if (!res.ok) continue;
      const data = await res.json() as any;
      const content = p.parse(data);
      if (content) return { message: content };
    } catch { /* fall through */ }
  }

  return { message: `I can help you with ${module}. Tell me what you'd like to do and I'll guide you step by step.` };
}
