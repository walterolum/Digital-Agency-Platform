import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const CVResumeTemplate: IGeneratorDefinition = {
  id: 'gen-cv-resume',
  key: 'cv-resume',
  name: 'CV / Resume',
  description: 'Create ATS-friendly CVs and resumes that stand out to employers',
  category: GeneratorCategory.PERSONAL,
  icon: 'file-text',
  thumbnailUrl: '/thumbnails/cv-resume.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 2,
  isPremium: false,
  config: {
    canvasWidth: 800,
    canvasHeight: 1100,
    backgroundColor: '#ffffff',
    defaultTheme: 'professional',
    themes: [
      { id: 'professional', name: 'Professional', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#2d3748', fontFamily: 'Inter', isDark: false },
      { id: 'creative', name: 'Creative', primaryColor: '#6c3eb8', secondaryColor: '#ff6b6b', accentColor: '#ffd93d', backgroundColor: '#ffffff', textColor: '#2d3436', fontFamily: 'Poppins', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#1a1a2e', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#1f2937', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Header', fields: [
        { id: 'fullName', type: 'text', label: 'Full Name', required: true },
        { id: 'title', type: 'text', label: 'Professional Title', required: true },
        { id: 'email', type: 'text', label: 'Email', required: true },
        { id: 'phone', type: 'text', label: 'Phone', required: true },
        { id: 'location', type: 'text', label: 'Location', required: false },
        { id: 'linkedin', type: 'text', label: 'LinkedIn URL', required: false },
        { id: 'portfolio', type: 'text', label: 'Portfolio URL', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'summary', type: 'textarea', label: 'Professional Summary', fields: [
        { id: 'summary', type: 'textarea', label: 'Summary', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'experience', type: 'experience', label: 'Work Experience', fields: [
        { id: 'company', type: 'text', label: 'Company', required: true },
        { id: 'position', type: 'text', label: 'Position', required: true },
        { id: 'startDate', type: 'date', label: 'Start Date', required: true },
        { id: 'endDate', type: 'date', label: 'End Date', required: false },
        { id: 'current', type: 'boolean', label: 'Currently Working', required: false },
        { id: 'description', type: 'textarea', label: 'Description', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 10 },
      { id: 'education', type: 'education', label: 'Education', fields: [
        { id: 'institution', type: 'text', label: 'Institution', required: true },
        { id: 'degree', type: 'text', label: 'Degree', required: true },
        { id: 'field', type: 'text', label: 'Field of Study', required: true },
        { id: 'gradYear', type: 'text', label: 'Graduation Year', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 5 },
      { id: 'skills', type: 'skills', label: 'Skills', fields: [
        { id: 'skillCategory', type: 'text', label: 'Category', required: false },
        { id: 'skills', type: 'text', label: 'Skills (comma separated)', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 8 },
      { id: 'certifications', type: 'certifications', label: 'Certifications', fields: [
        { id: 'name', type: 'text', label: 'Certification Name', required: true },
        { id: 'issuer', type: 'text', label: 'Issuer', required: true },
        { id: 'date', type: 'date', label: 'Date', required: false },
      ], isRequired: false, isRepeatable: true },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Roboto', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.DOCX, ExportFormat.PNG],
    maxPages: 3,
    allowCustomSize: false,
  },
};
