import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const LandingPageTemplate: IGeneratorDefinition = {
  id: 'gen-landing-page',
  key: 'landing-page',
  name: 'Landing Page',
  description: 'Build high-converting landing pages for campaigns, products, and lead generation',
  category: GeneratorCategory.WEB,
  icon: 'layout',
  thumbnailUrl: '/thumbnails/landing-page.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 22,
  isPremium: true,
  config: {
    canvasWidth: 1440,
    canvasHeight: 3000,
    backgroundColor: '#ffffff',
    defaultTheme: 'conversion',
    themes: [
      { id: 'conversion', name: 'Conversion Focused', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'DM Sans', isDark: false },
      { id: 'bold', name: 'Bold', primaryColor: '#6c3eb8', secondaryColor: '#ff6b6b', accentColor: '#ffe66d', backgroundColor: '#fef3c7', textColor: '#2d3436', fontFamily: 'Poppins', isDark: false },
    ],
    sections: [
      { id: 'hero', type: 'hero', label: 'Hero Section', fields: [
        { id: 'headline', type: 'text', label: 'Headline', required: true },
        { id: 'subheadline', type: 'text', label: 'Sub-headline', required: false },
        { id: 'ctaText', type: 'text', label: 'Primary CTA Text', required: true },
        { id: 'ctaLink', type: 'text', label: 'CTA Link', required: true },
        { id: 'secondaryCtaText', type: 'text', label: 'Secondary CTA Text', required: false },
        { id: 'secondaryCtaLink', type: 'text', label: 'Secondary CTA Link', required: false },
        { id: 'heroImage', type: 'image', label: 'Hero Image/Illustration', required: false },
        { id: 'heroVideo', type: 'text', label: 'Video URL (YouTube/Vimeo)', required: false },
        { id: 'trustIndicators', type: 'array', label: 'Trust Indicators (Logos, Stats)', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'features', type: 'features', label: 'Features/Benefits', fields: [
        { id: 'sectionTitle', type: 'text', label: 'Section Title', required: false },
        { id: 'features', type: 'array', label: 'Features', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'socialProof', type: 'social-proof', label: 'Social Proof', fields: [
        { id: 'testimonials', type: 'array', label: 'Testimonials', required: true },
        { id: 'caseStudies', type: 'array', label: 'Case Studies', required: false },
        { id: 'clientLogos', type: 'array', label: 'Client Logos', required: false },
        { id: 'ratings', type: 'array', label: 'Ratings/Reviews', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'pricing', type: 'pricing', label: 'Pricing', fields: [
        { id: 'plans', type: 'array', label: 'Pricing Plans', required: true },
      ], isRequired: false, isRepeatable: false },
      { id: 'faq', type: 'faq', label: 'FAQ', fields: [
        { id: 'questions', type: 'array', label: 'FAQ Items', required: true },
      ], isRequired: false, isRepeatable: false },
      { id: 'cta', type: 'cta', label: 'Final CTA', fields: [
        { id: 'headline', type: 'text', label: 'Headline', required: true },
        { id: 'description', type: 'textarea', label: 'Description', required: false },
        { id: 'ctaText', type: 'text', label: 'CTA Text', required: true },
        { id: 'ctaLink', type: 'text', label: 'CTA Link', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'footer', type: 'footer', label: 'Footer', fields: [
        { id: 'companyName', type: 'text', label: 'Company Name', required: true },
        { id: 'description', type: 'textarea', label: 'Description', required: false },
        { id: 'links', type: 'array', label: 'Footer Links', required: false },
        { id: 'socialLinks', type: 'array', label: 'Social Links', required: false },
        { id: 'copyright', type: 'text', label: 'Copyright Text', required: false },
      ], isRequired: true, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'Space Grotesk', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.HTML, ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG],
    maxPages: 1,
    allowCustomSize: true,
  },
};