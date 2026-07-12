import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const BannerTemplate: IGeneratorDefinition = {
  id: 'gen-banner',
  key: 'banner',
  name: 'Banner',
  description: 'Create web banners, social media headers, and promotional banners',
  category: GeneratorCategory.MARKETING,
  icon: 'image',
  thumbnailUrl: '/thumbnails/banner.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 12,
  isPremium: false,
  config: {
    canvasWidth: 1200,
    canvasHeight: 400,
    backgroundColor: '#ffffff',
    defaultTheme: 'clean',
    themes: [
      { id: 'clean', name: 'Clean', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'corporate', name: 'Corporate', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#c9a84c', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'creative', name: 'Creative', primaryColor: '#6c3eb8', secondaryColor: '#ff6b6b', accentColor: '#ffe66d', backgroundColor: '#fef3c7', textColor: '#2d3436', fontFamily: 'DM Sans', isDark: false },
    ],
    sections: [
      { id: 'background', type: 'background', label: 'Background', fields: [
        { id: 'backgroundImage', type: 'image', label: 'Background Image', required: false },
        { id: 'backgroundColor', type: 'color', label: 'Background Color', required: true, defaultValue: '#3b82f6' },
        { id: 'gradient', type: 'boolean', label: 'Use Gradient', required: false, defaultValue: false },
        { id: 'gradientColor2', type: 'color', label: 'Second Gradient Color', required: false, defaultValue: '#10b981' },
      ], isRequired: true, isRepeatable: false },
      { id: 'content', type: 'content', label: 'Main Content', fields: [
        { id: 'headline', type: 'text', label: 'Headline', required: true },
        { id: 'subheadline', type: 'text', label: 'Sub-headline', required: false },
        { id: 'ctaText', type: 'text', label: 'CTA Button Text', required: false },
        { id: 'ctaLink', type: 'text', label: 'CTA Link', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'branding', type: 'branding', label: 'Branding', fields: [
        { id: 'logo', type: 'image', label: 'Logo', required: false },
        { id: 'tagline', type: 'text', label: 'Tagline', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'social', type: 'social', label: 'Social Links', fields: [
        { id: 'facebook', type: 'text', label: 'Facebook URL', required: false },
        { id: 'twitter', type: 'text', label: 'Twitter/X URL', required: false },
        { id: 'instagram', type: 'text', label: 'Instagram URL', required: false },
        { id: 'linkedin', type: 'text', label: 'LinkedIn URL', required: false },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Montserrat', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.PDF],
    maxPages: 1,
    allowCustomSize: true,
  },
};