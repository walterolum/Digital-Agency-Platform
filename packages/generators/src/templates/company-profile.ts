import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const CompanyProfileTemplate: IGeneratorDefinition = {
  id: 'gen-company-profile',
  key: 'company-profile',
  name: 'Company Profile',
  description: 'Showcase your company with a professional profile document',
  category: GeneratorCategory.BUSINESS,
  icon: 'building',
  thumbnailUrl: '/thumbnails/company-profile.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 4,
  isPremium: true,
  config: {
    canvasWidth: 800,
    canvasHeight: 1100,
    backgroundColor: '#ffffff',
    defaultTheme: 'corporate',
    themes: [
      { id: 'corporate', name: 'Corporate', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#c9a84c', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'creative', name: 'Creative', primaryColor: '#6c3eb8', secondaryColor: '#ff6b6b', accentColor: '#ffe66d', backgroundColor: '#fef3c7', textColor: '#2d3436', fontFamily: 'DM Sans', isDark: false },
    ],
    sections: [
      { id: 'cover', type: 'cover', label: 'Cover Page', fields: [
        { id: 'companyName', type: 'text', label: 'Company Name', required: true },
        { id: 'tagline', type: 'text', label: 'Tagline', required: false },
        { id: 'logo', type: 'image', label: 'Company Logo', required: false },
        { id: 'year', type: 'text', label: 'Year', required: true, defaultValue: new Date().getFullYear().toString() },
      ], isRequired: true, isRepeatable: false },
      { id: 'overview', type: 'overview', label: 'Company Overview', fields: [
        { id: 'mission', type: 'textarea', label: 'Mission Statement', required: true },
        { id: 'vision', type: 'textarea', label: 'Vision Statement', required: true },
        { id: 'values', type: 'array', label: 'Core Values', required: false },
        { id: 'founded', type: 'text', label: 'Year Founded', required: false },
        { id: 'employees', type: 'text', label: 'Number of Employees', required: false },
        { id: 'locations', type: 'array', label: 'Office Locations', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'services', type: 'services', label: 'Services/Products', fields: [
        { id: 'serviceName', type: 'text', label: 'Service Name', required: true },
        { id: 'serviceDescription', type: 'textarea', label: 'Description', required: true },
        { id: 'serviceIcon', type: 'image', label: 'Service Icon', required: false },
      ], isRequired: true, isRepeatable: true, maxRepeat: 10 },
      { id: 'team', type: 'team', label: 'Leadership Team', fields: [
        { id: 'memberName', type: 'text', label: 'Name', required: true },
        { id: 'memberTitle', type: 'text', label: 'Title', required: true },
        { id: 'memberBio', type: 'textarea', label: 'Bio', required: false },
        { id: 'memberPhoto', type: 'image', label: 'Photo', required: false },
      ], isRequired: false, isRepeatable: true, maxRepeat: 12 },
      { id: 'achievements', type: 'achievements', label: 'Achievements', fields: [
        { id: 'achievementTitle', type: 'text', label: 'Title', required: true },
        { id: 'achievementYear', type: 'text', label: 'Year', required: false },
        { id: 'achievementDescription', type: 'textarea', label: 'Description', required: true },
      ], isRequired: false, isRepeatable: true, maxRepeat: 8 },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
      { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.DOCX],
    maxPages: 10,
    allowCustomSize: true,
  },
};