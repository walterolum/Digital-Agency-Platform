import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const IDCardTemplate: IGeneratorDefinition = {
  id: 'gen-id-card',
  key: 'id-card',
  name: 'ID Card',
  description: 'Design professional ID cards, badges, and access cards for employees and events',
  category: GeneratorCategory.IDENTITY,
  icon: 'id-card',
  thumbnailUrl: '/thumbnails/id-card.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 24,
  isPremium: false,
  config: {
    canvasWidth: 640,
    canvasHeight: 400,
    backgroundColor: '#ffffff',
    defaultTheme: 'standard',
    themes: [
      { id: 'standard', name: 'Standard', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#c9a84c', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'vertical', name: 'Vertical', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Header', fields: [
        { id: 'organizationName', type: 'text', label: 'Organization Name', required: true },
        { id: 'organizationLogo', type: 'image', label: 'Organization Logo', required: false },
        { id: 'cardType', type: 'text', label: 'Card Type', required: false, defaultValue: 'IDENTITY CARD' },
      ], isRequired: true, isRepeatable: false },
      { id: 'photo', type: 'photo', label: 'Photo', fields: [
        { id: 'photoImage', type: 'image', label: 'Photo', required: true },
        { id: 'photoShape', type: 'select', label: 'Photo Shape', required: false, options: [
          { label: 'Rectangle', value: 'rectangle' },
          { label: 'Circle', value: 'circle' },
          { label: 'Rounded', value: 'rounded' },
        ] },
      ], isRequired: true, isRepeatable: false },
      { id: 'personal', type: 'personal', label: 'Personal Info', fields: [
        { id: 'fullName', type: 'text', label: 'Full Name', required: true },
        { id: 'jobTitle', type: 'text', label: 'Job Title/Role', required: true },
        { id: 'employeeId', type: 'text', label: 'Employee/Member ID', required: true },
        { id: 'department', type: 'text', label: 'Department', required: false },
        { id: 'email', type: 'text', label: 'Email', required: false },
        { id: 'phone', type: 'text', label: 'Phone', required: false },
        { id: 'validFrom', type: 'date', label: 'Valid From', required: false },
        { id: 'validUntil', type: 'date', label: 'Valid Until', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'security', type: 'security', label: 'Security Features', fields: [
        { id: 'barcode', type: 'text', label: 'Barcode/QR Code Data', required: false },
        { id: 'barcodeType', type: 'select', label: 'Code Type', required: false, options: [
          { label: 'Code 128', value: 'code128' },
          { label: 'QR Code', value: 'qrcode' },
          { label: 'Data Matrix', value: 'datamatrix' },
        ] },
        { id: 'hologram', type: 'boolean', label: 'Add Hologram Effect', required: false, defaultValue: false },
        { id: 'watermark', type: 'text', label: 'Watermark Text', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'footer', type: 'footer', label: 'Footer', fields: [
        { id: 'address', type: 'textarea', label: 'Organization Address', required: false },
        { id: 'website', type: 'text', label: 'Website', required: false },
        { id: 'emergencyContact', type: 'text', label: 'Emergency Contact', required: false },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Roboto', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG],
    maxPages: 2,
    allowCustomSize: false,
  },
};