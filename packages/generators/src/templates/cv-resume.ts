import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const CVResumeTemplate: IGeneratorDefinition = {
  id: 'gen-cv-resume',
  key: 'cv-resume',
  name: 'CV / Resume',
  description: 'Premium A4 resume with dark sidebar, gold accents, timeline, and progress bars — industry-standard editorial design',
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
    defaultTheme: 'premium-resume',
    themes: [
      { id: 'premium-resume', name: 'Premium Resume', primaryColor: '#1a1a2e', secondaryColor: '#475569', accentColor: '#e8b84b', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'corporate', name: 'Corporate', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#c9a84c', backgroundColor: '#f8fafc', textColor: '#1e293b', fontFamily: 'Inter', isDark: false },
      { id: 'creative', name: 'Creative', primaryColor: '#6c3eb8', secondaryColor: '#ff6b6b', accentColor: '#fbbf24', backgroundColor: '#ffffff', textColor: '#2d3436', fontFamily: 'Poppins', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#18181b', secondaryColor: '#71717a', accentColor: '#e4e4e7', backgroundColor: '#fafafa', textColor: '#18181b', fontFamily: 'Space Grotesk', isDark: false },
      { id: 'elegant', name: 'Elegant', primaryColor: '#8b5e83', secondaryColor: '#c9a7b0', accentColor: '#d4af37', backgroundColor: '#fdfbf7', textColor: '#2d2327', fontFamily: 'Playfair Display', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Full Name & Title', fields: [
        { id: 'fullName', type: 'text', label: 'Full Name', required: true },
        { id: 'title', type: 'text', label: 'Professional Title', required: true },
        { id: 'tagline', type: 'text', label: 'Tagline', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'sidebar', type: 'sidebar', label: 'Left Sidebar', fields: [
        { id: 'email', type: 'text', label: 'Email', required: true },
        { id: 'phone', type: 'text', label: 'Phone', required: true },
        { id: 'location', type: 'text', label: 'Location', required: false },
        { id: 'website', type: 'text', label: 'Website', required: false },
        { id: 'linkedin', type: 'text', label: 'LinkedIn URL', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'about', type: 'textarea', label: 'About Me', fields: [
        { id: 'summary', type: 'textarea', label: 'Professional Summary', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'experience', type: 'experience', label: 'Work Experience', fields: [
        { id: 'company', type: 'text', label: 'Company', required: true },
        { id: 'position', type: 'text', label: 'Position', required: true },
        { id: 'startDate', type: 'text', label: 'Start Date', required: true },
        { id: 'endDate', type: 'text', label: 'End Date', required: true },
        { id: 'description', type: 'textarea', label: 'Description', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 5 },
      { id: 'education', type: 'education', label: 'Education', fields: [
        { id: 'degree', type: 'text', label: 'Degree', required: true },
        { id: 'institution', type: 'text', label: 'Institution', required: true },
        { id: 'year', type: 'text', label: 'Year', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 3 },
      { id: 'skills', type: 'skills', label: 'Skills', fields: [
        { id: 'skillName', type: 'text', label: 'Skill Name', required: true },
        { id: 'proficiency', type: 'number', label: 'Proficiency (0-100)', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 12 },
      { id: 'references', type: 'references', label: 'References', fields: [
        { id: 'refName', type: 'text', label: 'Reference Name', required: true },
        { id: 'refTitle', type: 'text', label: 'Title / Company', required: false },
        { id: 'refPhone', type: 'text', label: 'Phone', required: false },
      ], isRequired: false, isRepeatable: true, maxRepeat: 3 },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Space Grotesk', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.DOCX, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG],
    maxPages: 1,
    allowCustomSize: false,
  },
};
