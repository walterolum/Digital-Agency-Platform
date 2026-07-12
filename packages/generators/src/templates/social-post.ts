import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const SocialPostTemplate: IGeneratorDefinition = {
  id: 'gen-social-post',
  key: 'social-post',
  name: 'Social Media Post',
  description: 'Create engaging social media posts for all platforms',
  category: GeneratorCategory.SOCIAL_MEDIA,
  icon: 'share-2',
  thumbnailUrl: '/thumbnails/social-post.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 18,
  isPremium: false,
  config: {
    canvasWidth: 1080,
    canvasHeight: 1080,
    backgroundColor: '#ffffff',
    defaultTheme: 'instagram',
    themes: [
      { id: 'instagram', name: 'Instagram', primaryColor: '#E1306C', secondaryColor: '#F56040', accentColor: '#FCAF45', backgroundColor: '#ffffff', textColor: '#1E1E1E', fontFamily: 'Inter', isDark: false },
      { id: 'linkedin', name: 'LinkedIn', primaryColor: '#0A66C2', secondaryColor: '#506070', accentColor: '#FFFFFF', backgroundColor: '#F3F2EF', textColor: '#1E1E1E', fontFamily: 'Poppins', isDark: false },
      { id: 'twitter', name: 'Twitter/X', primaryColor: '#1DA1F2', secondaryColor: '#657786', accentColor: '#FFFFFF', backgroundColor: '#ffffff', textColor: '#1E1E1E', fontFamily: 'Inter', isDark: false },
      { id: 'facebook', name: 'Facebook', primaryColor: '#1877F2', secondaryColor: '#65676B', accentColor: '#FFFFFF', backgroundColor: '#ffffff', textColor: '#1C1E21', fontFamily: 'Inter', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#111827', secondaryColor: '#6B7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'background', type: 'background', label: 'Background', fields: [
        { id: 'backgroundImage', type: 'image', label: 'Background Image', required: false },
        { id: 'backgroundColor', type: 'color', label: 'Background Color', required: true, defaultValue: '#ffffff' },
        { id: 'gradient', type: 'boolean', label: 'Use Gradient', required: false, defaultValue: false },
        { id: 'gradientColor2', type: 'color', label: 'Second Gradient Color', required: false, defaultValue: '#10b981' },
        { id: 'pattern', type: 'select', label: 'Pattern Overlay', required: false, options: [
          { label: 'None', value: 'none' },
          { label: 'Dots', value: 'dots' },
          { label: 'Lines', value: 'lines' },
          { label: 'Grid', value: 'grid' },
          { label: 'Organic Shapes', value: 'organic' },
        ] },
      ], isRequired: true, isRepeatable: false },
      { id: 'content', type: 'content', label: 'Content', fields: [
        { id: 'headline', type: 'text', label: 'Headline', required: true },
        { id: 'bodyText', type: 'textarea', label: 'Body Text', required: false },
        { id: 'quote', type: 'textarea', label: 'Quote/Testimonial', required: false },
        { id: 'author', type: 'text', label: 'Author/Source', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'cta', type: 'cta', label: 'Call to Action', fields: [
        { id: 'ctaText', type: 'text', label: 'CTA Text', required: false },
        { id: 'ctaLink', type: 'text', label: 'Link/Handle', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'hashtags', type: 'hashtags', label: 'Hashtags', fields: [
        { id: 'hashtagList', type: 'array', label: 'Hashtags', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'branding', type: 'branding', label: 'Branding', fields: [
        { id: 'logo', type: 'image', label: 'Logo', required: false },
        { id: 'handle', type: 'text', label: 'Social Handle', required: false },
        { id: 'website', type: 'text', label: 'Website', required: false },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Montserrat', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.PDF],
    maxPages: 1,
    allowCustomSize: true,
  },
};