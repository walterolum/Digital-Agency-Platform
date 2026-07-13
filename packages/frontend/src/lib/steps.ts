export interface StepField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'tel' | 'url' | 'select' | 'array' | 'boolean' | 'date' | 'number';
  placeholder?: string;
  required?: boolean;
  validate?: (value: any) => string | null;
  options?: { label: string; value: string }[];
  helpText?: string;
  aiPrompt?: string;
  industryExamples?: string[];
}

export interface StepSection {
  id: string;
  title: string;
  description: string;
  icon: string;
  fields: StepField[];
}

export type StepDefinition = StepSection[];

export function getStepsForGenerator(key: string): StepDefinition {
  const defs: Record<string, StepDefinition> = {
    'cv-resume': [
      {
        id: 'personal', title: 'Personal Information', description: 'Your identity and contact details — the first thing employers see', icon: 'User',
        fields: [
          { id: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true, helpText: 'Use your professional name as it appears on LinkedIn', aiPrompt: 'Format name professionally' },
          { id: 'email', label: 'Email Address', type: 'email', placeholder: 'james.mitchell@email.com', required: true, helpText: 'Use a professional email address (not nicknames)' },
          { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (212) 555-0100', required: true, helpText: 'Include country code for international applications' },
          { id: 'location', label: 'Location', type: 'text', placeholder: 'New York, USA', required: false, helpText: 'City and country/state is sufficient' },
          { id: 'linkedin', label: 'LinkedIn URL', type: 'url', placeholder: 'linkedin.com/in/jamesmitchell', required: false, helpText: '71% of recruiters check LinkedIn profiles' },
          { id: 'website', label: 'Personal Website / Portfolio', type: 'url', placeholder: 'jamesmitchell.design', required: false, helpText: 'Showcase your work with a personal portfolio site' },
          { id: 'github', label: 'GitHub Profile', type: 'url', placeholder: 'github.com/jamesmitchell', required: false, helpText: 'Essential for technical roles' },
          { id: 'pronouns', label: 'Pronouns', type: 'text', placeholder: 'e.g. He/Him, She/Her, They/Them', required: false },
        ],
      },
      {
        id: 'professional', title: 'Professional Summary', description: 'Your career narrative — make a powerful first impression', icon: 'Briefcase',
        fields: [
          { id: 'title', label: 'Professional Title', type: 'text', placeholder: 'e.g. Senior Creative Director', required: true, helpText: 'Use the exact title matching your target role' },
          { id: 'tagline', label: 'Personal Brand Tagline', type: 'text', placeholder: 'e.g. Designing impactful brand experiences', required: false, helpText: 'A memorable phrase that captures your unique value', aiPrompt: 'Generate 3 compelling tagline options' },
          { id: 'summary', label: 'Professional Summary', type: 'textarea', placeholder: 'Write a powerful summary highlighting your key achievements, years of experience, industry expertise, and career goals...', required: true, helpText: '2-4 sentences that immediately communicate your value proposition', aiPrompt: 'Enhance for ATS optimization and impact' },
          { id: 'industry', label: 'Target Industry', type: 'text', placeholder: 'e.g. Technology, Finance, Healthcare', required: false, helpText: 'Specify your target industry for better AI recommendations' },
        ],
      },
      {
        id: 'experience', title: 'Work Experience', description: 'Your professional journey — add one position at a time', icon: 'Building2',
        fields: [
          { id: 'company', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'position', label: 'Job Title', type: 'text', placeholder: 'e.g. Senior Creative Director', required: true, helpText: 'Use the official title from your employment record' },
          { id: 'startDate', label: 'Start Date', type: 'text', placeholder: 'e.g. March 2020', required: true },
          { id: 'endDate', label: 'End Date', type: 'text', placeholder: 'e.g. Present', required: true, helpText: 'Use "Present" for current position' },
          { id: 'description', label: 'Key Achievements', type: 'textarea', placeholder: 'Describe your responsibilities and quantifiable achievements. Use action verbs and include metrics where possible...', required: true, helpText: 'Use the STAR method: Situation, Task, Action, Result. Include metrics!', aiPrompt: 'Rewrite using strong action verbs and add metrics' },
          { id: 'technologies', label: 'Tools & Technologies Used', type: 'text', placeholder: 'e.g. Figma, Adobe Suite, Jira, Tableau', required: false },
        ],
      },
      {
        id: 'education', title: 'Education & Certifications', description: 'Your academic background and professional credentials', icon: 'GraduationCap',
        fields: [
          { id: 'degree', label: 'Highest Degree', type: 'text', placeholder: 'e.g. MBA, Business Administration', required: true },
          { id: 'institution', label: 'Institution Name', type: 'text', placeholder: 'e.g. Harvard Business School', required: true },
          { id: 'year', label: 'Graduation Year', type: 'text', placeholder: 'e.g. 2018', required: true },
          { id: 'gpa', label: 'GPA (Optional)', type: 'text', placeholder: 'e.g. 3.8/4.0', required: false, helpText: 'Only include if 3.5+ or if entry-level' },
          { id: 'honors', label: 'Honors & Awards', type: 'text', placeholder: 'e.g. Cum Laude, Dean\'s List, Valedictorian', required: false },
          { id: 'certifications', label: 'Professional Certifications', type: 'textarea', placeholder: 'List relevant certifications: PMP, AWS, CFA, Google Analytics, etc.', required: false, helpText: 'Include issuing authority and year' },
        ],
      },
      {
        id: 'skills', title: 'Skills & Expertise', description: 'Your professional toolkit — helps you pass ATS screening', icon: 'Zap',
        fields: [
          { id: 'skills', label: 'Key Skills', type: 'text', placeholder: 'e.g. Strategic Planning, Team Leadership, UX Design, Data Analysis, Agile, Python, SQL', required: true, helpText: 'Add 8-12 skills mixing hard and soft skills. Separate with commas.', aiPrompt: 'Optimize for ATS keyword matching' },
          { id: 'languages', label: 'Languages Spoken', type: 'text', placeholder: 'e.g. English (Native), Spanish (Fluent), French (Intermediate)', required: false },
          { id: 'interests', label: 'Professional Interests', type: 'text', placeholder: 'e.g. AI Innovation, Sustainable Design, Open Source', required: false, helpText: 'Shows personality and cultural fit' },
        ],
      },
      {
        id: 'design', title: 'Design & Style', description: 'Choose how your resume looks and feels', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Design Style', type: 'select', placeholder: 'Select style', required: true, options: [
            { label: 'Corporate Professional', value: 'corporate' },
            { label: 'Modern Clean', value: 'modern' },
            { label: 'Minimalist', value: 'minimalist' },
            { label: 'Premium Executive', value: 'luxury' },
            { label: 'Creative Bold', value: 'creative' },
            { label: 'Elegant Classic', value: 'elegant' },
            { label: 'Dark Premium', value: 'dark' },
          ], helpText: 'Choose a style that matches your industry and seniority' },
          { id: 'showMetrics', label: 'Show Achievement Metrics', type: 'boolean', placeholder: 'Show numerical achievements prominently', required: false },
          { id: 'showProfilePhoto', label: 'Include Profile Photo', type: 'boolean', placeholder: 'Add a professional headshot', required: false },
          { id: 'exportFormat', label: 'Primary Export Format', type: 'select', placeholder: 'Select format', required: false, options: [
            { label: 'PDF (Recommended)', value: 'pdf' },
            { label: 'DOCX', value: 'docx' },
            { label: 'PNG Image', value: 'png' },
          ] },
        ],
      },
    ],
    'business-card': [
      {
        id: 'identity', title: 'Identity & Brand', description: 'Your name and professional identity', icon: 'User',
        fields: [
          { id: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'title', label: 'Job Title / Role', type: 'text', placeholder: 'e.g. CEO & Partner', required: true, helpText: 'Your current professional title' },
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'tagline', label: 'Professional Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: false, helpText: 'A brief phrase that captures your brand' },
          { id: 'initials', label: 'Monogram / Initials', type: 'text', placeholder: 'e.g. JM', required: false, helpText: 'Used for the logo placeholder on premium cards' },
        ],
      },
      {
        id: 'contact', title: 'Contact Information', description: 'How people reach you', icon: 'Phone',
        fields: [
          { id: 'email', label: 'Email Address', type: 'email', placeholder: 'james@mitchell.com', required: true },
          { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (212) 555-0100', required: true },
          { id: 'website', label: 'Website', type: 'url', placeholder: 'www.mitchell.com', required: false },
          { id: 'address', label: 'Business Address', type: 'text', placeholder: '200 Madison Ave, New York, NY 10016', required: false },
          { id: 'linkedin', label: 'LinkedIn Profile', type: 'url', placeholder: 'linkedin.com/in/jamesmitchell', required: false },
          { id: 'twitter', label: 'Twitter / X Handle', type: 'text', placeholder: '@jamesmitchell', required: false },
        ],
      },
      {
        id: 'design', title: 'Design Preferences', description: 'Choose your card style', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Card Style', type: 'select', placeholder: 'Select style', required: true, options: [
            { label: 'Modern Minimal', value: 'modern' },
            { label: 'Premium Dark', value: 'luxury' },
            { label: 'Creative Color', value: 'creative' },
            { label: 'Corporate Classic', value: 'corporate' },
            { label: 'Elegant Gold', value: 'elegant' },
          ], helpText: 'Choose a style that represents your brand' },
          { id: 'showLogo', label: 'Include Company Logo Space', type: 'boolean', placeholder: 'Reserve space for company logo', required: false },
          { id: 'showQRCode', label: 'Include QR Code', type: 'boolean', placeholder: 'Add QR code linking to your website', required: false, helpText: 'Scan-to-save-contact feature' },
          { id: 'orientation', label: 'Card Orientation', type: 'select', placeholder: 'Select orientation', required: false, options: [
            { label: 'Landscape (Horizontal)', value: 'landscape' },
            { label: 'Portrait (Vertical)', value: 'portrait' },
          ] },
        ],
      },
    ],
    'cover-letter': [
      {
        id: 'sender', title: 'Your Information', description: 'Who you are and how to reach you', icon: 'User',
        fields: [
          { id: 'fullName', label: 'Your Full Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'email', label: 'Your Email', type: 'email', placeholder: 'james@email.com', required: true },
          { id: 'phone', label: 'Your Phone', type: 'tel', placeholder: '+1 (212) 555-0100', required: true },
          { id: 'address', label: 'Your Address', type: 'text', placeholder: '200 Madison Ave, New York, NY 10016', required: false },
          { id: 'linkedin', label: 'Your LinkedIn', type: 'url', placeholder: 'linkedin.com/in/jamesmitchell', required: false },
        ],
      },
      {
        id: 'recipient', title: 'Recipient Details', description: 'Who you are writing to and why', icon: 'Building2',
        fields: [
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Acme Corporation', required: true },
          { id: 'companyAddress', label: 'Company Address', type: 'text', placeholder: '123 Business Ave, Suite 400', required: false },
          { id: 'hiringManager', label: 'Hiring Manager Name', type: 'text', placeholder: 'e.g. Sarah Johnson', required: false, helpText: 'Finding the hiring manager name increases response rate by 30%' },
          { id: 'hiringManagerTitle', label: 'Hiring Manager Title', type: 'text', placeholder: 'e.g. Director of Talent Acquisition', required: false },
          { id: 'position', label: 'Position Applied For', type: 'text', placeholder: 'e.g. Senior Product Designer', required: true },
          { id: 'referralSource', label: 'Referral Source', type: 'text', placeholder: 'e.g. Referred by John Smith / LinkedIn Job Posting', required: false, helpText: 'Mentioning a referral increases interview chances by 40%' },
        ],
      },
      {
        id: 'content', title: 'Letter Content', description: 'Your application message — make every word count', icon: 'FileText',
        fields: [
          { id: 'opening', label: 'Opening Paragraph', type: 'textarea', placeholder: 'Express your enthusiasm for the role and company. Mention how you learned about the position and why you are interested...', required: true, helpText: 'Hook them in the first 2 sentences. Mention the company name and role.', aiPrompt: 'Write a compelling opening that grabs attention' },
          { id: 'body', label: 'Body Paragraph — Your Value', type: 'textarea', placeholder: 'Highlight 2-3 key achievements that demonstrate your fit. Use the CAR method: Challenge, Action, Result...', required: true, helpText: 'Connect your experience to their needs. Use specific, quantifiable achievements.', aiPrompt: 'Strengthen with industry keywords and measurable results' },
          { id: 'closing', label: 'Closing Paragraph', type: 'textarea', placeholder: 'Reiterate your interest, thank them for their time, and express desire for an interview to discuss further...', required: true, helpText: 'End with a confident call to action — express interest in an interview' },
          { id: 'closingSalutation', label: 'Closing Salutation', type: 'text', placeholder: 'e.g. Sincerely, Best regards, Warmly', required: false },
        ],
      },
      {
        id: 'design', title: 'Letter Style', description: 'Choose your letter presentation', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Letter Style', type: 'select', placeholder: 'Select style', required: true, options: [
            { label: 'Professional Classic', value: 'corporate' },
            { label: 'Modern Clean', value: 'modern' },
            { label: 'Minimalist', value: 'minimalist' },
            { label: 'Elegant', value: 'elegant' },
          ] },
          { id: 'showHeader', label: 'Show Header with Logo Space', type: 'boolean', placeholder: 'Include professional letterhead', required: false },
        ],
      },
    ],
    invoice: [
      {
        id: 'header', title: 'Invoice Information', description: 'Invoice identification and dates', icon: 'FileText',
        fields: [
          { id: 'invoiceNumber', label: 'Invoice Number', type: 'text', placeholder: 'e.g. INV-2026-0001', required: true, helpText: 'Use a consistent numbering system' },
          { id: 'issueDate', label: 'Issue Date', type: 'date', placeholder: '', required: true },
          { id: 'dueDate', label: 'Due Date', type: 'date', placeholder: '', required: true, helpText: 'Standard payment terms: Net 30' },
          { id: 'poNumber', label: 'PO Number (if applicable)', type: 'text', placeholder: 'e.g. PO-4582', required: false },
        ],
      },
      {
        id: 'from', title: 'Your Business Info', description: 'Who is sending the invoice', icon: 'Building2',
        fields: [
          { id: 'companyName', label: 'Your Company Name', type: 'text', placeholder: 'e.g. Mitchell Consulting LLC', required: true },
          { id: 'companyEmail', label: 'Your Email', type: 'email', placeholder: 'billing@mitchell.com', required: true },
          { id: 'companyPhone', label: 'Your Phone', type: 'tel', placeholder: '+1 (212) 555-0100', required: false },
          { id: 'companyAddress', label: 'Your Address', type: 'textarea', placeholder: 'Full business address', required: true },
          { id: 'taxId', label: 'Tax ID / VAT Number', type: 'text', placeholder: 'e.g. 12-3456789', required: false, helpText: 'Required for B2B invoices in most jurisdictions' },
        ],
      },
      {
        id: 'client', title: 'Client Information', description: 'Who is being billed', icon: 'Users',
        fields: [
          { id: 'clientName', label: 'Client / Company Name', type: 'text', placeholder: 'e.g. Client Company Inc.', required: true },
          { id: 'clientEmail', label: 'Client Email', type: 'email', placeholder: 'accounts@client.com', required: true },
          { id: 'clientAddress', label: 'Client Address', type: 'textarea', placeholder: 'Full billing address', required: false },
          { id: 'clientTaxId', label: 'Client Tax ID', type: 'text', placeholder: 'e.g. 98-7654321', required: false },
        ],
      },
      {
        id: 'items', title: 'Line Items', description: 'Products or services provided', icon: 'ShoppingCart',
        fields: [
          { id: 'itemDescription', label: 'Item / Service Description', type: 'text', placeholder: 'e.g. Web Design Services — Q1 2026 Retainer', required: true },
          { id: 'quantity', label: 'Quantity / Hours', type: 'text', placeholder: 'e.g. 1 or 40', required: true },
          { id: 'rate', label: 'Unit Rate / Hourly Rate ($)', type: 'text', placeholder: '4500.00', required: true, helpText: 'Enter numeric value only' },
          { id: 'additionalItems', label: 'Additional Items (optional)', type: 'textarea', placeholder: 'One per line: Item - Qty - Rate', required: false },
          { id: 'discount', label: 'Discount (%)', type: 'text', placeholder: 'e.g. 10', required: false },
          { id: 'taxRate', label: 'Tax Rate (%)', type: 'text', placeholder: 'e.g. 8', required: false, helpText: 'Applied to subtotal' },
          { id: 'notes', label: 'Payment Notes / Terms', type: 'textarea', placeholder: 'e.g. Payment due within 30 days. Late payments subject to 1.5% monthly interest.', required: false },
        ],
      },
    ],
    'landing-page': [
      {
        id: 'hero', title: 'Hero Section', description: 'The first thing visitors see — make it compelling', icon: 'Layout',
        fields: [
          { id: 'headline', label: 'Main Headline', type: 'text', placeholder: 'e.g. Transform Your Digital Presence', required: true, helpText: '5-10 words that instantly communicate your value', aiPrompt: 'Create 5 compelling headline variations' },
          { id: 'subheadline', label: 'Sub-headline', type: 'text', placeholder: 'A short supporting statement that expands on your headline', required: false, helpText: '1-2 sentences supporting your headline' },
          { id: 'ctaText', label: 'Primary CTA Button Text', type: 'text', placeholder: 'e.g. Get Started Free', required: true, helpText: 'Action-oriented text that drives clicks' },
          { id: 'ctaSubtext', label: 'CTA Subtext (optional)', type: 'text', placeholder: 'e.g. No credit card required', required: false, helpText: 'Reduces friction and increases conversion' },
          { id: 'valueProposition', label: 'Core Value Proposition', type: 'textarea', placeholder: 'What makes your offer unique? Why should visitors choose you?', required: false, aiPrompt: 'Generate 3 value proposition options' },
        ],
      },
      {
        id: 'features', title: 'Features & Benefits', description: 'What you offer and why it matters', icon: 'Zap',
        fields: [
          { id: 'feature1', label: 'Feature 1', type: 'text', placeholder: 'e.g. Modern Responsive Design', required: false },
          { id: 'feature1Desc', label: 'Feature 1 Description', type: 'text', placeholder: 'Brief description of this feature and its benefit', required: false },
          { id: 'feature2', label: 'Feature 2', type: 'text', placeholder: 'e.g. Lightning-fast Performance', required: false },
          { id: 'feature2Desc', label: 'Feature 2 Description', type: 'text', placeholder: 'Brief description of this feature and its benefit', required: false },
          { id: 'feature3', label: 'Feature 3', type: 'text', placeholder: 'e.g. SEO Optimized Architecture', required: false },
          { id: 'feature3Desc', label: 'Feature 3 Description', type: 'text', placeholder: 'Brief description of this feature and its benefit', required: false },
          { id: 'socialProof', label: 'Social Proof / Testimonial', type: 'textarea', placeholder: 'e.g. "This platform transformed our business" — John D., CEO', required: false },
        ],
      },
      {
        id: 'footer', title: 'Footer & Contact', description: 'Essential business information', icon: 'Info',
        fields: [
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'Your company name', required: true },
          { id: 'contactEmail', label: 'Contact Email', type: 'email', placeholder: 'hello@company.com', required: true },
          { id: 'socialLinks', label: 'Social Media Links', type: 'text', placeholder: 'Twitter, LinkedIn, GitHub URLs (separate by comma)', required: false },
          { id: 'legalLinks', label: 'Footer Links', type: 'text', placeholder: 'e.g. Privacy Policy, Terms of Service, Cookie Policy', required: false },
        ],
      },
    ],
    'social-post': [
      {
        id: 'content', title: 'Post Content', description: 'What do you want to share with your audience?', icon: 'MessageSquare',
        fields: [
          { id: 'headline', label: 'Post Headline', type: 'text', placeholder: 'e.g. Transform Your Business Today', required: true, helpText: 'The main message — keep it under 150 characters for maximum engagement', aiPrompt: 'Generate 5 engaging headline options' },
          { id: 'subtitle', label: 'Subtitle / Supporting Text', type: 'text', placeholder: 'A short supporting message that adds context', required: false },
          { id: 'body', label: 'Post Body Text', type: 'textarea', placeholder: 'Main content of your post... Tell your story, share insights, or ask questions to drive engagement.', required: false, helpText: 'Posts with 100-170 characters get 60% more engagement' },
          { id: 'hashtags', label: 'Hashtags', type: 'text', placeholder: '#innovation #design #growth #technology', required: false, helpText: 'Use 3-5 relevant hashtags for maximum reach' },
          { id: 'cta', label: 'Call to Action', type: 'text', placeholder: 'e.g. Double tap if you agree! / Share with a friend', required: false },
          { id: 'platform', label: 'Target Platform', type: 'select', placeholder: 'Select platform', required: false, options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'Twitter / X', value: 'twitter' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'TikTok', value: 'tiktok' },
          ], helpText: 'Optimize dimensions and tone for your platform' },
        ],
      },
      {
        id: 'design', title: 'Design Style', description: 'Choose your visual presentation', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Visual Style', type: 'select', placeholder: 'Select style', required: false, options: [
            { label: 'Bold & Vibrant', value: 'creative' },
            { label: 'Clean & Minimal', value: 'minimalist' },
            { label: 'Dark & Moody', value: 'dark' },
            { label: 'Bright & Energetic', value: 'neon' },
            { label: 'Professional', value: 'modern' },
          ] },
          { id: 'showGradient', label: 'Use Gradient Background', type: 'boolean', placeholder: 'Apply gradient overlay', required: false },
        ],
      },
    ],
    flyer: [
      {
        id: 'event', title: 'Event Information', description: 'What event are you promoting?', icon: 'Calendar',
        fields: [
          { id: 'eventName', label: 'Event Name', type: 'text', placeholder: 'e.g. Summer Festival 2026', required: true, helpText: 'Make it memorable and descriptive' },
          { id: 'subtitle', label: 'Event Subtitle / Theme', type: 'text', placeholder: 'e.g. Celebrate the season with music and art', required: false },
          { id: 'date', label: 'Event Date', type: 'text', placeholder: 'e.g. Saturday, July 15, 2026', required: true },
          { id: 'location', label: 'Venue / Location', type: 'text', placeholder: 'e.g. Riverside Park, Downtown', required: true },
          { id: 'time', label: 'Event Time', type: 'text', placeholder: 'e.g. 11:00 AM — 9:00 PM', required: false },
          { id: 'price', label: 'Ticket Price / Admission', type: 'text', placeholder: 'e.g. Free Entry / $25 Advance / $35 Door', required: false },
        ],
      },
      {
        id: 'details', title: 'Event Details', description: 'Additional information to attract attendees', icon: 'Info',
        fields: [
          { id: 'highlights', label: 'Event Highlights', type: 'textarea', placeholder: 'What makes this event special? Live music, guest speakers, food, activities...', required: false },
          { id: 'ageRestriction', label: 'Age Restriction', type: 'text', placeholder: 'e.g. All Ages / 21+', required: false },
          { id: 'organizer', label: 'Organized By', type: 'text', placeholder: 'e.g. City Events Department', required: false },
        ],
      },
      {
        id: 'cta', title: 'Call to Action', description: 'What should people do next?', icon: 'Target',
        fields: [
          { id: 'cta', label: 'Primary CTA Text', type: 'text', placeholder: 'e.g. BUY TICKETS / RSVP NOW / FREE ENTRY', required: true, helpText: 'Make it urgent and action-oriented' },
          { id: 'website', label: 'Website / Ticket Link', type: 'url', placeholder: 'www.eventbrite.com/e/event-name', required: false },
          { id: 'contactInfo', label: 'Contact for Questions', type: 'text', placeholder: 'info@event.com or (212) 555-0100', required: false },
        ],
      },
    ],
    poster: [
      {
        id: 'content', title: 'Poster Content', description: 'The main message of your poster', icon: 'FileText',
        fields: [
          { id: 'headline', label: 'Main Headline', type: 'text', placeholder: 'e.g. WOMEN IN TECH SUMMIT 2026', required: true, helpText: 'Large, bold text that draws attention from a distance' },
          { id: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'e.g. Empower. Connect. Inspire.', required: true },
          { id: 'date', label: 'Date & Time', type: 'text', placeholder: 'e.g. March 8-10, 2026', required: true },
          { id: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Convention Center, NYC', required: true },
          { id: 'body', label: 'Supporting Details', type: 'textarea', placeholder: 'Additional information, speakers, agenda highlights...', required: false },
          { id: 'sponsors', label: 'Sponsors / Partners', type: 'text', placeholder: 'e.g. Gold: Google, Silver: Microsoft', required: false },
        ],
      },
      {
        id: 'design', title: 'Design Style', description: 'Visual presentation of your poster', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Poster Style', type: 'select', placeholder: 'Select style', required: true, options: [
            { label: 'Bold Impact', value: 'creative' },
            { label: 'Professional', value: 'corporate' },
            { label: 'Minimalist', value: 'minimalist' },
            { label: 'Premium Magazine', value: 'magazine' },
            { label: 'Vibrant Neon', value: 'neon' },
          ] },
          { id: 'orientation', label: 'Orientation', type: 'select', placeholder: 'Select orientation', required: false, options: [
            { label: 'Portrait (Vertical)', value: 'portrait' },
            { label: 'Landscape (Horizontal)', value: 'landscape' },
          ] },
        ],
      },
    ],
    presentation: [
      {
        id: 'cover', title: 'Cover Slide', description: 'The first impression of your presentation', icon: 'Layout',
        fields: [
          { id: 'title', label: 'Presentation Title', type: 'text', placeholder: 'e.g. Q1 2026 Growth Review', required: true },
          { id: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'e.g. Executive Summary & Strategic Outlook', required: false },
          { id: 'presenter', label: 'Presenter Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'presenterTitle', label: 'Presenter Title', type: 'text', placeholder: 'e.g. CEO', required: false },
          { id: 'date', label: 'Presentation Date', type: 'text', placeholder: 'e.g. January 2026', required: false },
          { id: 'companyLogo', label: 'Company / Department', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: false },
        ],
      },
      {
        id: 'content', title: 'Presentation Content', description: 'Key talking points and slides', icon: 'FileText',
        fields: [
          { id: 'kpi1', label: 'Key Metric 1', type: 'text', placeholder: 'e.g. Revenue Growth: 35%', required: false },
          { id: 'kpi2', label: 'Key Metric 2', type: 'text', placeholder: 'e.g. Customer Base: +22%', required: false },
          { id: 'kpi3', label: 'Key Metric 3', type: 'text', placeholder: 'e.g. Market Share: 18.5%', required: false },
          { id: 'strategicPriorities', label: 'Strategic Priorities', type: 'textarea', placeholder: 'List 3-5 strategic priorities for the upcoming period...', required: false },
          { id: 'keyMessage', label: 'Core Message / Takeaway', type: 'textarea', placeholder: 'What is the one thing you want your audience to remember?', required: false },
        ],
      },
      {
        id: 'design', title: 'Presentation Style', description: 'Visual theme and layout', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Presentation Theme', type: 'select', placeholder: 'Select theme', required: true, options: [
            { label: 'Corporate Professional', value: 'corporate' },
            { label: 'Modern Dark', value: 'dark' },
            { label: 'Creative Color', value: 'creative' },
            { label: 'Minimal Clean', value: 'minimalist' },
            { label: 'Luxury Gold', value: 'luxury' },
          ] },
          { id: 'slideCount', label: 'Estimated Slide Count', type: 'text', placeholder: 'e.g. 12', required: false },
        ],
      },
    ],
    menu: [
      {
        id: 'header', title: 'Restaurant Info', description: 'Your establishment identity', icon: 'Building2',
        fields: [
          { id: 'restaurantName', label: 'Restaurant / Venue Name', type: 'text', placeholder: 'e.g. Trattoria Rosa', required: true },
          { id: 'cuisine', label: 'Cuisine Type', type: 'text', placeholder: 'e.g. Authentic Italian', required: true },
          { id: 'tagline', label: 'Tagline', type: 'text', placeholder: 'e.g. Taste the tradition', required: false },
          { id: 'location', label: 'Location', type: 'text', placeholder: 'e.g. 123 Main Street, NYC', required: false },
          { id: 'hours', label: 'Hours of Operation', type: 'text', placeholder: 'e.g. Mon-Sat 11AM-10PM, Sun 12PM-9PM', required: false },
        ],
      },
      {
        id: 'categories', title: 'Menu Categories', description: 'Organize your offerings', icon: 'List',
        fields: [
          { id: 'appetizers', label: 'Appetizers / Starters', type: 'textarea', placeholder: 'One item per line with price (e.g. Bruschetta - $12)', required: false },
          { id: 'mains', label: 'Main Courses / Entrees', type: 'textarea', placeholder: 'One item per line with price (e.g. Grilled Salmon - $32)', required: true },
          { id: 'desserts', label: 'Desserts', type: 'textarea', placeholder: 'One item per line with price (e.g. Tiramisu - $10)', required: false },
          { id: 'beverages', label: 'Beverages / Drinks', type: 'textarea', placeholder: 'One item per line with price (e.g. Espresso - $4)', required: false },
          { id: 'specials', label: 'Daily Specials', type: 'textarea', placeholder: 'Featured items or seasonal specials', required: false },
        ],
      },
      {
        id: 'design', title: 'Menu Design', description: 'Visual style of your menu', icon: 'Palette',
        fields: [
          { id: 'style', label: 'Menu Style', type: 'select', placeholder: 'Select style', required: true, options: [
            { label: 'Classic Elegant', value: 'elegant' },
            { label: 'Modern Minimal', value: 'minimalist' },
            { label: 'Vintage Charm', value: 'vintage' },
            { label: 'Premium Luxury', value: 'luxury' },
            { label: 'Bold Creative', value: 'creative' },
          ] },
          { id: 'showPrices', label: 'Show Prices', type: 'boolean', placeholder: 'Display prices next to items', required: false },
          { id: 'showDescriptions', label: 'Show Item Descriptions', type: 'boolean', placeholder: 'Add brief descriptions to menu items', required: false },
        ],
      },
    ],
    brochure: [
      {
        id: 'cover', title: 'Cover & Company', description: 'Your company identity', icon: 'Building2',
        fields: [
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'tagline', label: 'Company Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: true },
          { id: 'industry', label: 'Industry', type: 'text', placeholder: 'e.g. Professional Services', required: false },
          { id: 'description', label: 'Company Description', type: 'textarea', placeholder: 'Brief overview of your company, mission, and values...', required: true },
        ],
      },
      {
        id: 'services', title: 'Services / Products', description: 'What you offer', icon: 'Zap',
        fields: [
          { id: 'service1', label: 'Service / Product 1', type: 'text', placeholder: 'e.g. Brand Strategy', required: false },
          { id: 'service1Desc', label: 'Description 1', type: 'text', placeholder: 'Brief description', required: false },
          { id: 'service2', label: 'Service / Product 2', type: 'text', placeholder: 'e.g. Web Development', required: false },
          { id: 'service2Desc', label: 'Description 2', type: 'text', placeholder: 'Brief description', required: false },
          { id: 'service3', label: 'Service / Product 3', type: 'text', placeholder: 'e.g. Digital Marketing', required: false },
          { id: 'service3Desc', label: 'Description 3', type: 'text', placeholder: 'Brief description', required: false },
        ],
      },
      {
        id: 'contact', title: 'Contact Information', description: 'How to reach you', icon: 'Phone',
        fields: [
          { id: 'email', label: 'Email', type: 'email', placeholder: 'info@company.com', required: true },
          { id: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 (212) 555-0100', required: true },
          { id: 'address', label: 'Address', type: 'textarea', placeholder: 'Full business address', required: true },
          { id: 'website', label: 'Website', type: 'url', placeholder: 'www.company.com', required: false },
        ],
      },
    ],
    portfolio: [
      {
        id: 'personal', title: 'Personal Info', description: 'Who you are', icon: 'User',
        fields: [
          { id: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'title', label: 'Professional Title', type: 'text', placeholder: 'e.g. Creative Director', required: true },
          { id: 'company', label: 'Company / Studio', type: 'text', placeholder: 'e.g. Mitchell Design Studio', required: false },
          { id: 'bio', label: 'Bio / About You', type: 'textarea', placeholder: 'Tell your story — background, philosophy, what drives you...', required: true, helpText: 'This is your personal brand narrative' },
          { id: 'email', label: 'Contact Email', type: 'email', placeholder: 'hello@jamesmitchell.design', required: true },
          { id: 'social', label: 'Social Links', type: 'text', placeholder: 'Dribbble, Behance, LinkedIn, Instagram URLs', required: false },
        ],
      },
      {
        id: 'work', title: 'Selected Works', description: 'Showcase your best projects', icon: 'Briefcase',
        fields: [
          { id: 'project1', label: 'Featured Project 1', type: 'text', placeholder: 'e.g. Brand Identity — Nexaflow Inc.', required: false },
          { id: 'project1Desc', label: 'Project 1 Description', type: 'textarea', placeholder: 'Describe the project, your role, and the impact...', required: false },
          { id: 'project2', label: 'Featured Project 2', type: 'text', placeholder: 'e.g. Web Platform — Pixel & Code Labs', required: false },
          { id: 'project2Desc', label: 'Project 2 Description', type: 'textarea', placeholder: 'Describe the project, your role, and the impact...', required: false },
          { id: 'project3', label: 'Featured Project 3', type: 'text', placeholder: 'e.g. Campaign Strategy — Rivera Group', required: false },
          { id: 'project3Desc', label: 'Project 3 Description', type: 'textarea', placeholder: 'Describe the project, your role, and the impact...', required: false },
        ],
      },
    ],
    'business-proposal': [
      {
        id: 'overview', title: 'Proposal Overview', description: 'Executive summary', icon: 'FileText',
        fields: [
          { id: 'projectName', label: 'Project Name', type: 'text', placeholder: 'e.g. Digital Transformation Initiative', required: true },
          { id: 'preparedFor', label: 'Prepared For (Client)', type: 'text', placeholder: 'e.g. Acme Corporation', required: true },
          { id: 'preparedBy', label: 'Prepared By (Your Company)', type: 'text', placeholder: 'e.g. Mitchell Consulting', required: true },
          { id: 'executiveSummary', label: 'Executive Summary', type: 'textarea', placeholder: 'High-level overview of the proposal, scope, and expected outcomes...', required: true, helpText: 'This is the most-read section — make it compelling' },
        ],
      },
      {
        id: 'scope', title: 'Scope & Timeline', description: 'What you will deliver and when', icon: 'Calendar',
        fields: [
          { id: 'scopeOfWork', label: 'Scope of Work', type: 'textarea', placeholder: 'Detailed breakdown of deliverables, phases, and activities...', required: true },
          { id: 'timeline', label: 'Project Timeline', type: 'text', placeholder: 'e.g. 12 weeks / 3 months', required: true },
          { id: 'milestones', label: 'Key Milestones', type: 'textarea', placeholder: 'Major deliverables and their target dates...', required: false },
        ],
      },
      {
        id: 'investment', title: 'Investment & Terms', description: 'Pricing and conditions', icon: 'DollarSign',
        fields: [
          { id: 'investment', label: 'Total Investment ($)', type: 'text', placeholder: 'e.g. 45000', required: true, helpText: 'Total project cost' },
          { id: 'paymentTerms', label: 'Payment Terms', type: 'text', placeholder: 'e.g. 50% upfront, 50% on completion', required: true },
          { id: 'validUntil', label: 'Proposal Valid Until', type: 'date', placeholder: '', required: false },
        ],
      },
    ],
    'brand-kit': [
      {
        id: 'brand', title: 'Brand Identity', description: 'Core brand information', icon: 'Palette',
        fields: [
          { id: 'brandName', label: 'Brand Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'tagline', label: 'Brand Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: true },
          { id: 'brandDescription', label: 'Brand Description', type: 'textarea', placeholder: 'Describe the brand personality, values, and target audience...', required: true },
          { id: 'industry', label: 'Industry', type: 'text', placeholder: 'e.g. Professional Services, Technology', required: false },
        ],
      },
      {
        id: 'design', title: 'Design Assets', description: 'Visual identity components', icon: 'Image',
        fields: [
          { id: 'primaryColor', label: 'Primary Brand Color (hex)', type: 'text', placeholder: 'e.g. #1a1a2e', required: false },
          { id: 'secondaryColor', label: 'Secondary Brand Color (hex)', type: 'text', placeholder: 'e.g. #c9a84c', required: false },
          { id: 'accentColor', label: 'Accent Color (hex)', type: 'text', placeholder: 'e.g. #e8b84b', required: false },
          { id: 'fontHeading', label: 'Heading Font', type: 'text', placeholder: 'e.g. Playfair Display', required: false },
          { id: 'fontBody', label: 'Body Font', type: 'text', placeholder: 'e.g. Inter', required: false },
          { id: 'assetsIncluded', label: 'Assets Included', type: 'textarea', placeholder: 'Logo variations, color palette, typography, iconography, brand voice guidelines...', required: false },
        ],
      },
    ],
    certificate: [
      {
        id: 'details', title: 'Certificate Details', description: 'What this certificate is for', icon: 'Award',
        fields: [
          { id: 'title', label: 'Certificate Title', type: 'text', placeholder: 'e.g. Certificate of Achievement', required: true },
          { id: 'recipientName', label: 'Recipient Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'reason', label: 'Reason / Achievement', type: 'textarea', placeholder: 'e.g. For outstanding contributions to the Q1 2026 project launch', required: true },
          { id: 'issuedBy', label: 'Issued By (Organization)', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'issuerTitle', label: 'Issuer Title', type: 'text', placeholder: 'e.g. CEO', required: false },
          { id: 'date', label: 'Issue Date', type: 'text', placeholder: 'e.g. March 15, 2026', required: true },
          { id: 'expiryDate', label: 'Expiry Date (if applicable)', type: 'text', placeholder: 'e.g. March 15, 2027', required: false },
          { id: 'certificateId', label: 'Certificate ID', type: 'text', placeholder: 'e.g. CERT-2026-0001', required: false },
        ],
      },
    ],
    receipt: [
      {
        id: 'header', title: 'Receipt Info', description: 'Receipt identification', icon: 'FileText',
        fields: [
          { id: 'companyName', label: 'Company / Business Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'receiptNumber', label: 'Receipt Number', type: 'text', placeholder: 'e.g. RCP-2026-0001', required: true },
          { id: 'date', label: 'Date', type: 'date', placeholder: '', required: true },
        ],
      },
      {
        id: 'details', title: 'Payment Details', description: 'Transaction information', icon: 'ShoppingCart',
        fields: [
          { id: 'itemName', label: 'Item / Service', type: 'text', placeholder: 'e.g. Consulting Services', required: true },
          { id: 'amount', label: 'Amount ($)', type: 'text', placeholder: '1200.00', required: true },
          { id: 'paymentMethod', label: 'Payment Method', type: 'text', placeholder: 'e.g. Visa **** 4242 / Bank Transfer', required: false },
          { id: 'customerName', label: 'Customer Name', type: 'text', placeholder: 'e.g. John Smith', required: false },
        ],
      },
    ],
    'company-profile': [
      {
        id: 'about', title: 'About the Company', description: 'Company overview', icon: 'Building2',
        fields: [
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'tagline', label: 'Company Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: true },
          { id: 'founded', label: 'Year Founded', type: 'text', placeholder: 'e.g. 2010', required: false },
          { id: 'description', label: 'Company Description', type: 'textarea', placeholder: 'Overview of the company, its mission, vision, and core values...', required: true },
          { id: 'headquarters', label: 'Headquarters', type: 'text', placeholder: 'e.g. New York, NY', required: false },
        ],
      },
      {
        id: 'stats', title: 'Key Statistics', description: 'Company metrics', icon: 'TrendingUp',
        fields: [
          { id: 'clients', label: 'Clients Served', type: 'text', placeholder: 'e.g. 500+', required: false },
          { id: 'projects', label: 'Projects Completed', type: 'text', placeholder: 'e.g. 1200+', required: false },
          { id: 'employees', label: 'Team Members', type: 'text', placeholder: 'e.g. 50+', required: false },
          { id: 'yearsExperience', label: 'Years in Business', type: 'text', placeholder: 'e.g. 15+', required: false },
        ],
      },
    ],
    'email-signature': [
      {
        id: 'identity', title: 'Identity', description: 'Your professional identity', icon: 'User',
        fields: [
          { id: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'title', label: 'Job Title', type: 'text', placeholder: 'e.g. CEO & Partner', required: true },
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'email', label: 'Email Address', type: 'email', placeholder: 'james@mitchell.com', required: true },
          { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (212) 555-0100', required: true },
          { id: 'website', label: 'Website', type: 'url', placeholder: 'www.mitchell.com', required: false },
          { id: 'linkedin', label: 'LinkedIn URL', type: 'url', placeholder: 'linkedin.com/in/jamesmitchell', required: false },
          { id: 'photoUrl', label: 'Profile Photo URL', type: 'url', placeholder: 'https://...headshot.jpg', required: false },
        ],
      },
    ],
    'id-card': [
      {
        id: 'identity', title: 'Identity', description: 'Employee identification', icon: 'User',
        fields: [
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'fullName', label: 'Employee Full Name', type: 'text', placeholder: 'e.g. James Mitchell', required: true },
          { id: 'title', label: 'Job Title / Department', type: 'text', placeholder: 'e.g. Senior Developer — Engineering', required: true },
          { id: 'employeeId', label: 'Employee ID', type: 'text', placeholder: 'e.g. EMP-2026-0001', required: false },
          { id: 'cardType', label: 'Card Type', type: 'select', placeholder: 'Select type', required: false, options: [
            { label: 'Employee ID', value: 'employee' },
            { label: 'Contractor / Visitor', value: 'contractor' },
            { label: 'Student ID', value: 'student' },
            { label: 'Membership Card', value: 'membership' },
          ] },
          { id: 'issueDate', label: 'Issue Date', type: 'date', placeholder: '', required: false },
          { id: 'expiryDate', label: 'Expiry Date', type: 'date', placeholder: '', required: false },
        ],
      },
    ],
    'event-invitation': [
      {
        id: 'event', title: 'Event Details', description: 'What you are inviting people to', icon: 'Calendar',
        fields: [
          { id: 'invitationHeading', label: 'Invitation Heading', type: 'text', placeholder: 'e.g. You are cordially invited', required: true },
          { id: 'eventName', label: 'Event Name', type: 'text', placeholder: 'e.g. Annual Gala 2026', required: true },
          { id: 'hostedBy', label: 'Hosted By', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'date', label: 'Date & Time', type: 'text', placeholder: 'e.g. Saturday, June 15, 2026 at 7:00 PM', required: true },
          { id: 'location', label: 'Venue', type: 'text', placeholder: 'e.g. The Ritz-Carlton, Grand Ballroom', required: true },
          { id: 'dressCode', label: 'Dress Code', type: 'text', placeholder: 'e.g. Black Tie / Business Formal / Casual', required: false },
          { id: 'rsvpInfo', label: 'RSVP Information', type: 'text', placeholder: 'e.g. RSVP by May 30 / rsvp@event.com', required: true },
          { id: 'additionalInfo', label: 'Additional Notes', type: 'textarea', placeholder: 'Menu options, parking info, plus-one details...', required: false },
        ],
      },
    ],
    'social-banner': [
      {
        id: 'content', title: 'Banner Content', description: 'What your banner communicates', icon: 'Image',
        fields: [
          { id: 'companyName', label: 'Company / Brand Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'headline', label: 'Main Headline', type: 'text', placeholder: 'e.g. Transform Your Digital Presence', required: true },
          { id: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'A short supporting message', required: false },
          { id: 'ctaText', label: 'CTA Text', type: 'text', placeholder: 'e.g. Learn More', required: false },
          { id: 'hashtags', label: 'Hashtags', type: 'text', placeholder: '#BrandGrowth #Innovation', required: false },
        ],
      },
      {
        id: 'design', title: 'Design Settings', description: 'Banner dimensions and style', icon: 'Palette',
        fields: [
          { id: 'platform', label: 'Platform', type: 'select', placeholder: 'Select platform', required: true, options: [
            { label: 'LinkedIn Banner', value: 'linkedin' },
            { label: 'Twitter / X Header', value: 'twitter' },
            { label: 'Facebook Cover', value: 'facebook' },
            { label: 'YouTube Channel Art', value: 'youtube' },
            { label: 'Custom Size', value: 'custom' },
          ] },
          { id: 'style', label: 'Style', type: 'select', placeholder: 'Select style', required: false, options: [
            { label: 'Modern Professional', value: 'modern' },
            { label: 'Bold Creative', value: 'creative' },
            { label: 'Minimal Clean', value: 'minimalist' },
            { label: 'Dark Premium', value: 'dark' },
          ] },
        ],
      },
    ],
    letterhead: [
      {
        id: 'identity', title: 'Organization Identity', description: 'Your letterhead branding', icon: 'Building2',
        fields: [
          { id: 'companyName', label: 'Company / Organization Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'tagline', label: 'Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: false },
          { id: 'address', label: 'Address', type: 'textarea', placeholder: 'Full business address', required: true },
          { id: 'phone', label: 'Phone', type: 'tel', placeholder: '+1 (212) 555-0100', required: false },
          { id: 'email', label: 'Email', type: 'email', placeholder: 'info@mitchell.com', required: false },
          { id: 'website', label: 'Website', type: 'url', placeholder: 'www.mitchell.com', required: false },
        ],
      },
    ],
    report: [
      {
        id: 'cover', title: 'Report Cover', description: 'Report identification', icon: 'FileText',
        fields: [
          { id: 'reportTitle', label: 'Report Title', type: 'text', placeholder: 'e.g. Annual Sustainability Report 2026', required: true },
          { id: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'e.g. FY 2025-2026', required: false },
          { id: 'preparedBy', label: 'Prepared By', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'date', label: 'Date', type: 'text', placeholder: 'e.g. January 2026', required: true },
        ],
      },
      {
        id: 'content', title: 'Report Content', description: 'Key findings and metrics', icon: 'BarChart2',
        fields: [
          { id: 'executiveSummary', label: 'Executive Summary', type: 'textarea', placeholder: 'High-level overview of the report findings...', required: true },
          { id: 'keyMetric1', label: 'Key Metric 1', type: 'text', placeholder: 'e.g. Revenue Growth: 34%', required: false },
          { id: 'keyMetric2', label: 'Key Metric 2', type: 'text', placeholder: 'e.g. NPS Score: 72', required: false },
          { id: 'keyMetric3', label: 'Key Metric 3', type: 'text', placeholder: 'e.g. Customer Satisfaction: 4.8/5.0', required: false },
          { id: 'outlook', label: 'Future Outlook', type: 'textarea', placeholder: 'Strategic direction, upcoming initiatives, and growth projections...', required: false },
        ],
      },
    ],
    quotation: [
      {
        id: 'header', title: 'Quotation Info', description: 'Quotation identification', icon: 'FileText',
        fields: [
          { id: 'quotationNumber', label: 'Quotation Number', type: 'text', placeholder: 'e.g. QTN-2026-0001', required: true },
          { id: 'date', label: 'Date', type: 'date', placeholder: '', required: true },
          { id: 'validUntil', label: 'Valid Until', type: 'date', placeholder: '', required: true },
        ],
      },
      {
        id: 'parties', title: 'Parties Involved', description: 'Who is involved', icon: 'Users',
        fields: [
          { id: 'fromName', label: 'From (Your Company)', type: 'text', placeholder: 'e.g. Mitchell Consulting', required: true },
          { id: 'toName', label: 'To (Client Company)', type: 'text', placeholder: 'e.g. Acme Corporation', required: true },
        ],
      },
      {
        id: 'items', title: 'Quotation Items', description: 'Products or services quoted', icon: 'ShoppingCart',
        fields: [
          { id: 'itemDescription', label: 'Item Description', type: 'text', placeholder: 'e.g. Professional Consulting Services', required: true },
          { id: 'quantity', label: 'Quantity', type: 'text', placeholder: '1', required: true },
          { id: 'unitPrice', label: 'Unit Price ($)', type: 'text', placeholder: '2500.00', required: true },
          { id: 'terms', label: 'Payment Terms', type: 'text', placeholder: 'e.g. 50% upfront, 50% on completion', required: false },
        ],
      },
    ],
    website: [
      {
        id: 'brand', title: 'Brand & Navigation', description: 'Your website identity', icon: 'Globe',
        fields: [
          { id: 'companyName', label: 'Company / Brand Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'tagline', label: 'Brand Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: false },
          { id: 'navLinks', label: 'Navigation Links', type: 'text', placeholder: 'Home, About, Services, Portfolio, Blog, Contact', required: false },
        ],
      },
      {
        id: 'content', title: 'Website Content', description: 'Main content sections', icon: 'FileText',
        fields: [
          { id: 'heroHeadline', label: 'Hero Headline', type: 'text', placeholder: 'e.g. We build digital experiences that drive growth', required: true },
          { id: 'heroSubtext', label: 'Hero Subtext', type: 'text', placeholder: 'Supporting statement for the hero section', required: false },
          { id: 'features', label: 'Key Features / Services', type: 'textarea', placeholder: 'List your main offerings, one per line...', required: false },
          { id: 'contactEmail', label: 'Contact Email', type: 'email', placeholder: 'hello@company.com', required: true },
        ],
      },
    ],
    logo: [
      {
        id: 'identity', title: 'Brand Identity', description: 'Core brand information for logo design', icon: 'Palette',
        fields: [
          { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
          { id: 'industry', label: 'Industry', type: 'text', placeholder: 'e.g. Technology, Design, Finance', required: true },
          { id: 'tagline', label: 'Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: false },
          { id: 'brandValues', label: 'Brand Values (comma separated)', type: 'text', placeholder: 'e.g. Innovation, Trust, Excellence, Creativity', required: false },
          { id: 'preferredStyle', label: 'Preferred Style', type: 'select', placeholder: 'Select style', required: false, options: [
            { label: 'Modern Minimal', value: 'modern' },
            { label: 'Classic Elegant', value: 'elegant' },
            { label: 'Bold Geometric', value: 'creative' },
            { label: 'Premium Luxury', value: 'luxury' },
            { label: 'Playful Colorful', value: 'creative' },
          ] },
          { id: 'primaryColor', label: 'Preferred Primary Color (hex)', type: 'text', placeholder: 'e.g. #1a237e', required: false },
        ],
      },
    ],
    'qr-code': [
      {
        id: 'content', title: 'QR Code Content', description: 'What the QR code links to', icon: 'Camera',
        fields: [
          { id: 'title', label: 'Title', type: 'text', placeholder: 'e.g. Scan to view our menu', required: true },
          { id: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'e.g. View our menu, portfolio, or website', required: true },
          { id: 'url', label: 'Target URL', type: 'url', placeholder: 'https://www.yourwebsite.com/scan', required: true, helpText: 'The URL the QR code will point to' },
          { id: 'description', label: 'Description', type: 'textarea', placeholder: 'What will users find when they scan?', required: false },
        ],
      },
    ],
  };

  const result = defs[key];
  if (result) return result;

  const genericFields: Record<string, StepField[]> = {
    brochure: [
      { id: 'companyName', label: 'Company Name', type: 'text', placeholder: 'e.g. Mitchell & Associates', required: true },
      { id: 'tagline', label: 'Tagline', type: 'text', placeholder: 'e.g. Excellence delivered daily', required: false },
      { id: 'description', label: 'Description', type: 'textarea', placeholder: 'Tell us about your company or project...', required: true },
      { id: 'industry', label: 'Industry', type: 'text', placeholder: 'e.g. Technology, Consulting, Design', required: false },
      { id: 'style', label: 'Design Style', type: 'select', placeholder: 'Select style', required: false, options: [
        { label: 'Modern', value: 'modern' }, { label: 'Corporate', value: 'corporate' },
        { label: 'Minimalist', value: 'minimalist' }, { label: 'Creative', value: 'creative' },
        { label: 'Elegant', value: 'elegant' }, { label: 'Luxury', value: 'luxury' },
      ] },
    ],
  };

  return [
    {
      id: 'basic', title: 'Information', description: 'Essential information for your document', icon: 'FileText',
      fields: genericFields[key] || [
        { id: 'title', label: 'Title', type: 'text', placeholder: 'Enter a title for your design', required: true },
        { id: 'description', label: 'Description', type: 'textarea', placeholder: 'Describe what you want to create', required: false, helpText: 'The more detail you provide, the better AI can assist you' },
        { id: 'style', label: 'Design Style', type: 'select', placeholder: 'Select style', required: false, options: [
          { label: 'Modern', value: 'modern' }, { label: 'Corporate', value: 'corporate' },
          { label: 'Minimalist', value: 'minimalist' }, { label: 'Creative', value: 'creative' },
          { label: 'Elegant', value: 'elegant' }, { label: 'Luxury', value: 'luxury' },
        ] },
      ],
    },
    {
      id: 'content', title: 'Content', description: 'Add your content', icon: 'FileText',
      fields: [
        { id: 'content', label: 'Content Details', type: 'textarea', placeholder: 'Provide the content you want to include...', required: false },
      ],
    },
    {
      id: 'review', title: 'Final Review', description: 'Review and customize your design', icon: 'CheckCircle',
      fields: [
        { id: 'notes', label: 'Special Instructions', type: 'textarea', placeholder: 'Any specific requirements or notes for the design...', required: false },
      ],
    },
  ];
}

export function validateStep(fields: StepField[], data: Record<string, any>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const value = data[field.id];
    if (field.required && (!value || (typeof value === 'string' && !value.trim()))) {
      errors[field.id] = `${field.label} is required`;
      continue;
    }
    if (field.validate && value) {
      const err = field.validate(value);
      if (err) errors[field.id] = err;
    }
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) errors[field.id] = 'Invalid email address';
    }
    if (field.type === 'url' && value) {
      const urlRegex = /^(https?:\/\/)?[\w\-]+(\.[\w\-]+)+[/#?]?.*$/;
      if (!urlRegex.test(value)) errors[field.id] = 'Invalid URL';
    }
  }
  return errors;
}
