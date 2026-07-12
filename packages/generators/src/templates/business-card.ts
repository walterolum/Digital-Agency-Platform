import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const BusinessCardTemplate: IGeneratorDefinition = {
  id: 'gen-business-card',
  key: 'business-card',
  name: 'Business Card',
  description: 'Create professional business cards with your contact details and branding',
  category: GeneratorCategory.BUSINESS,
  icon: 'credit-card',
  thumbnailUrl: '/thumbnails/business-card.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 1,
  isPremium: false,
  config: {
    canvasWidth: 1050,
    canvasHeight: 600,
    backgroundColor: '#ffffff',
    defaultTheme: 'modern',
    themes: [
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'classic', name: 'Classic', primaryColor: '#1e3a5f', secondaryColor: '#c9a84c', accentColor: '#8b7355', backgroundColor: '#ffffff', textColor: '#2d2d2d', fontFamily: 'Playfair Display', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Header', fields: [
        { id: 'logo', type: 'image', label: 'Company Logo', required: false },
        { id: 'companyName', type: 'text', label: 'Company Name', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'contact', type: 'contact', label: 'Contact Info', fields: [
        { id: 'name', type: 'text', label: 'Full Name', required: true },
        { id: 'title', type: 'text', label: 'Job Title', required: true },
        { id: 'email', type: 'text', label: 'Email', required: true },
        { id: 'phone', type: 'text', label: 'Phone', required: true },
        { id: 'website', type: 'text', label: 'Website', required: false },
        { id: 'address', type: 'textarea', label: 'Address', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'social', type: 'social', label: 'Social Links', fields: [
        { id: 'linkedin', type: 'text', label: 'LinkedIn', required: false },
        { id: 'twitter', type: 'text', label: 'Twitter', required: false },
        { id: 'instagram', type: 'text', label: 'Instagram', required: false },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG],
    maxPages: 2,
    allowCustomSize: false,
  },
};
