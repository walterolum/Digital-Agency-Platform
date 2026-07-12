import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const LetterheadTemplate: IGeneratorDefinition = {
  id: 'gen-letterhead',
  key: 'letterhead',
  name: 'Letterhead',
  description: 'Design professional letterheads for official correspondence',
  category: GeneratorCategory.BUSINESS,
  icon: 'file-text',
  thumbnailUrl: '/thumbnails/letterhead.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 9,
  isPremium: false,
  config: {
    canvasWidth: 850,
    canvasHeight: 1100,
    backgroundColor: '#ffffff',
    defaultTheme: 'corporate',
    themes: [
      { id: 'corporate', name: 'Corporate', primaryColor: '#1B3A5C', secondaryColor: '#4A90D9', accentColor: '#F5F7FA', backgroundColor: '#ffffff', textColor: '#333333', fontFamily: 'Inter', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'creative', name: 'Creative', primaryColor: '#6C3EB8', secondaryColor: '#FF6B6B', accentColor: '#FFE66D', backgroundColor: '#ffffff', textColor: '#2D3436', fontFamily: 'DM Sans', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Header', fields: [
        { id: 'companyName', type: 'text', label: 'Company Name', required: true },
        { id: 'logo', type: 'image', label: 'Company Logo', required: false },
        { id: 'tagline', type: 'text', label: 'Tagline', required: false },
        { id: 'address', type: 'textarea', label: 'Address', required: true },
        { id: 'phone', type: 'text', label: 'Phone', required: true },
        { id: 'email', type: 'text', label: 'Email', required: true },
        { id: 'website', type: 'text', label: 'Website', required: false },
        { id: 'taxId', type: 'text', label: 'Tax ID/VAT', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'footer', type: 'footer', label: 'Footer', fields: [
        { id: 'footerText', type: 'textarea', label: 'Footer Text', required: false },
        { id: 'socialLinks', type: 'array', label: 'Social Media Links', required: false },
        { id: 'legalNotice', type: 'textarea', label: 'Legal Notice', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'watermark', type: 'watermark', label: 'Watermark', fields: [
        { id: 'watermarkText', type: 'text', label: 'Watermark Text', required: false },
        { id: 'watermarkImage', type: 'image', label: 'Watermark Image', required: false },
        { id: 'opacity', type: 'number', label: 'Opacity (%)', required: false, defaultValue: 10 },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
      { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
      { family: 'Lora', variants: ['regular', 'medium', 'bold'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.DOCX],
    maxPages: 1,
    allowCustomSize: false,
  },
};