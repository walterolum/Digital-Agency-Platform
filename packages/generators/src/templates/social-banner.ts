import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const SocialBannerTemplate: IGeneratorDefinition = {
  id: 'gen-social-banner',
  key: 'social-banner',
  name: 'Social Media Banner',
  description: 'Create cover photos, headers, and banners for social media profiles',
  category: GeneratorCategory.SOCIAL_MEDIA,
  icon: 'image',
  thumbnailUrl: '/thumbnails/social-banner.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 19,
  isPremium: false,
  config: {
    canvasWidth: 1500,
    canvasHeight: 500,
    backgroundColor: '#ffffff',
    defaultTheme: 'linkedin',
    themes: [
      { id: 'linkedin', name: 'LinkedIn', primaryColor: '#0A66C2', secondaryColor: '#506070', accentColor: '#FFFFFF', backgroundColor: '#F3F2EF', textColor: '#1E1E1E', fontFamily: 'Poppins', isDark: false },
      { id: 'twitter', name: 'Twitter/X', primaryColor: '#1DA1F2', secondaryColor: '#657786', accentColor: '#FFFFFF', backgroundColor: '#ffffff', textColor: '#1E1E1E', fontFamily: 'Inter', isDark: false },
      { id: 'facebook', name: 'Facebook', primaryColor: '#1877F2', secondaryColor: '#65676B', accentColor: '#FFFFFF', backgroundColor: '#ffffff', textColor: '#1C1E21', fontFamily: 'Inter', isDark: false },
      { id: 'youtube', name: 'YouTube', primaryColor: '#FF0000', secondaryColor: '#282828', accentColor: '#FFFFFF', backgroundColor: '#ffffff', textColor: '#1E1E1E', fontFamily: 'Roboto', isDark: false },
    ],
    sections: [
      { id: 'background', type: 'background', label: 'Background', fields: [
        { id: 'backgroundImage', type: 'image', label: 'Background Image', required: false },
        { id: 'backgroundColor', type: 'color', label: 'Background Color', required: true, defaultValue: '#0A66C2' },
        { id: 'gradient', type: 'boolean', label: 'Use Gradient', required: false, defaultValue: false },
        { id: 'gradientColor2', type: 'color', label: 'Second Gradient Color', required: false, defaultValue: '#004182' },
      ], isRequired: true, isRepeatable: false },
      { id: 'content', type: 'content', label: 'Content', fields: [
        { id: 'headline', type: 'text', label: 'Headline/Name', required: true },
        { id: 'tagline', type: 'text', label: 'Tagline/Title', required: false },
        { id: 'description', type: 'textarea', label: 'Description', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'branding', type: 'branding', label: 'Branding', fields: [
        { id: 'logo', type: 'image', label: 'Logo', required: false },
        { id: 'ctaText', type: 'text', label: 'CTA Text', required: false },
        { id: 'ctaLink', type: 'text', label: 'CTA Link', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'social', type: 'social', label: 'Social Links', fields: [
        { id: 'website', type: 'text', label: 'Website', required: false },
        { id: 'email', type: 'text', label: 'Email', required: false },
        { id: 'location', type: 'text', label: 'Location', required: false },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Roboto', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'Montserrat', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.PDF],
    maxPages: 1,
    allowCustomSize: true,
  },
};