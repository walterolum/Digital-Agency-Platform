import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const EmailSignatureTemplate: IGeneratorDefinition = {
  id: 'gen-email-signature',
  key: 'email-signature',
  name: 'Email Signature',
  description: 'Create professional HTML email signatures with logos, social links, and branding',
  category: GeneratorCategory.BUSINESS,
  icon: 'mail',
  thumbnailUrl: '/thumbnails/email-signature.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 26,
  isPremium: false,
  config: {
    canvasWidth: 600,
    canvasHeight: 200,
    backgroundColor: '#ffffff',
    defaultTheme: 'professional',
    themes: [
      { id: 'professional', name: 'Professional', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#c9a84c', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'personal', type: 'personal', label: 'Personal Info', fields: [
        { id: 'fullName', type: 'text', label: 'Full Name', required: true },
        { id: 'jobTitle', type: 'text', label: 'Job Title', required: true },
        { id: 'department', type: 'text', label: 'Department', required: false },
        { id: 'pronouns', type: 'text', label: 'Pronouns', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'contact', type: 'contact', label: 'Contact Details', fields: [
        { id: 'email', type: 'text', label: 'Email', required: true },
        { id: 'phone', type: 'text', label: 'Phone', required: false },
        { id: 'mobile', type: 'text', label: 'Mobile', required: false },
        { id: 'website', type: 'text', label: 'Website', required: false },
        { id: 'address', type: 'textarea', label: 'Address', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'company', type: 'company', label: 'Company', fields: [
        { id: 'companyName', type: 'text', label: 'Company Name', required: true },
        { id: 'logo', type: 'image', label: 'Company Logo', required: false },
        { id: 'tagline', type: 'text', label: 'Tagline', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'social', type: 'social', label: 'Social Links', fields: [
        { id: 'linkedin', type: 'text', label: 'LinkedIn URL', required: false },
        { id: 'twitter', type: 'text', label: 'Twitter/X URL', required: false },
        { id: 'instagram', type: 'text', label: 'Instagram URL', required: false },
        { id: 'facebook', type: 'text', label: 'Facebook URL', required: false },
        { id: 'github', type: 'text', label: 'GitHub URL', required: false },
        { id: 'youtube', type: 'text', label: 'YouTube URL', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'legal', type: 'legal', label: 'Legal/Disclaimer', fields: [
        { id: 'disclaimer', type: 'textarea', label: 'Disclaimer Text', required: false },
        { id: 'confidentiality', type: 'textarea', label: 'Confidentiality Notice', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'banner', type: 'banner', label: 'Promotional Banner', fields: [
        { id: 'bannerImage', type: 'image', label: 'Banner Image', required: false },
        { id: 'bannerLink', type: 'text', label: 'Banner Link', required: false },
        { id: 'bannerAlt', type: 'text', label: 'Alt Text', required: false },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Roboto', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.HTML, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.PDF],
    maxPages: 1,
    allowCustomSize: false,
  },
};