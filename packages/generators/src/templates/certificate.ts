import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const CertificateTemplate: IGeneratorDefinition = {
  id: 'gen-certificate',
  key: 'certificate',
  name: 'Certificate',
  description: 'Create beautiful certificates for achievements, courses, and recognition',
  category: GeneratorCategory.EDUCATION,
  icon: 'award',
  thumbnailUrl: '/thumbnails/certificate.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 8,
  isPremium: false,
  config: {
    canvasWidth: 1100,
    canvasHeight: 850,
    backgroundColor: '#ffffff',
    defaultTheme: 'classic',
    themes: [
      { id: 'classic', name: 'Classic', primaryColor: '#1e3a5f', secondaryColor: '#c9a84c', accentColor: '#8b7355', backgroundColor: '#ffffff', textColor: '#2d2d2d', fontFamily: 'Playfair Display', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'elegant', name: 'Elegant', primaryColor: '#6c3eb8', secondaryColor: '#c9a84c', accentColor: '#ff6b6b', backgroundColor: '#fef3c7', textColor: '#2d3436', fontFamily: 'DM Sans', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Header', fields: [
        { id: 'title', type: 'text', label: 'Certificate Title', required: true, defaultValue: 'Certificate of Achievement' },
        { id: 'subtitle', type: 'text', label: 'Subtitle', required: false },
        { id: 'logo', type: 'image', label: 'Organization Logo', required: false },
        { id: 'seal', type: 'image', label: 'Seal/Emblem', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'recipient', type: 'recipient', label: 'Recipient', fields: [
        { id: 'recipientName', type: 'text', label: 'Recipient Name', required: true },
        { id: 'recipientTitle', type: 'text', label: 'Title/Role', required: false },
        { id: 'achievement', type: 'textarea', label: 'Achievement Description', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'details', type: 'details', label: 'Details', fields: [
        { id: 'courseName', type: 'text', label: 'Course/Program Name', required: false },
        { id: 'instructor', type: 'text', label: 'Instructor/Issuer', required: false },
        { id: 'date', type: 'date', label: 'Date Issued', required: true },
        { id: 'certificateId', type: 'text', label: 'Certificate ID', required: false },
        { id: 'hours', type: 'text', label: 'Hours/Credits', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'signatures', type: 'signatures', label: 'Signatures', fields: [
        { id: 'signatory1Name', type: 'text', label: 'Signatory 1 Name', required: true },
        { id: 'signatory1Title', type: 'text', label: 'Signatory 1 Title', required: true },
        { id: 'signatory1Signature', type: 'image', label: 'Signatory 1 Signature', required: false },
        { id: 'signatory2Name', type: 'text', label: 'Signatory 2 Name', required: false },
        { id: 'signatory2Title', type: 'text', label: 'Signatory 2 Title', required: false },
        { id: 'signatory2Signature', type: 'image', label: 'Signatory 2 Signature', required: false },
      ], isRequired: true, isRepeatable: false },
    ],
    fonts: [
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
      { family: 'DM Serif Display', variants: ['regular'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG],
    maxPages: 1,
    allowCustomSize: true,
  },
};