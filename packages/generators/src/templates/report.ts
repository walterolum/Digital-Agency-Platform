import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const ReportTemplate: IGeneratorDefinition = {
  id: 'gen-report',
  key: 'report',
  name: 'Report',
  description: 'Create professional business reports, analytics reports, and research documents',
  category: GeneratorCategory.BUSINESS,
  icon: 'file-bar-chart',
  thumbnailUrl: '/thumbnails/report.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 28,
  isPremium: true,
  config: {
    canvasWidth: 800,
    canvasHeight: 1100,
    backgroundColor: '#ffffff',
    defaultTheme: 'corporate',
    themes: [
      { id: 'corporate', name: 'Corporate', primaryColor: '#1B3A5C', secondaryColor: '#4A90D9', accentColor: '#F5F7FA', backgroundColor: '#ffffff', textColor: '#333333', fontFamily: 'Inter', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#3b82f6', secondaryColor: '#64748b', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#1e293b', fontFamily: 'Poppins', isDark: false },
      { id: 'analytical', name: 'Analytical', primaryColor: '#1e3a5f', secondaryColor: '#6b7280', accentColor: '#3b82f6', backgroundColor: '#f8fafc', textColor: '#1e293b', fontFamily: 'DM Sans', isDark: false },
    ],
    sections: [
      { id: 'cover', type: 'cover', label: 'Cover Page', fields: [
        { id: 'reportTitle', type: 'text', label: 'Report Title', required: true },
        { id: 'subtitle', type: 'text', label: 'Subtitle', required: false },
        { id: 'author', type: 'text', label: 'Author/Department', required: true },
        { id: 'date', type: 'date', label: 'Date', required: true },
        { id: 'confidentiality', type: 'select', label: 'Confidentiality', required: false, options: [
          { label: 'Public', value: 'public' },
          { label: 'Internal', value: 'internal' },
          { label: 'Confidential', value: 'confidential' },
          { label: 'Restricted', value: 'restricted' },
        ] },
        { id: 'logo', type: 'image', label: 'Company Logo', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'toc', type: 'toc', label: 'Table of Contents', fields: [
        { id: 'autoGenerate', type: 'boolean', label: 'Auto-generate', required: false, defaultValue: true },
      ], isRequired: false, isRepeatable: false },
      { id: 'executive', type: 'executive', label: 'Executive Summary', fields: [
        { id: 'summary', type: 'textarea', label: 'Summary', required: true },
        { id: 'keyFindings', type: 'array', label: 'Key Findings', required: false },
        { id: 'recommendations', type: 'array', label: 'Recommendations', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'introduction', type: 'introduction', label: 'Introduction', fields: [
        { id: 'background', type: 'textarea', label: 'Background', required: false },
        { id: 'objectives', type: 'array', label: 'Objectives', required: false },
        { id: 'scope', type: 'textarea', label: 'Scope', required: false },
        { id: 'methodology', type: 'textarea', label: 'Methodology', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'body', type: 'body', label: 'Main Body', fields: [
        { id: 'sections', type: 'array', label: 'Sections', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 20 },
      { id: 'charts', type: 'charts', label: 'Charts & Data', fields: [
        { id: 'chartTitle', type: 'text', label: 'Chart Title', required: true },
        { id: 'chartType', type: 'select', label: 'Chart Type', required: true, options: [
          { label: 'Bar Chart', value: 'bar' },
          { label: 'Line Chart', value: 'line' },
          { label: 'Pie Chart', value: 'pie' },
          { label: 'Area Chart', value: 'area' },
          { label: 'Table', value: 'table' },
        ] },
        { id: 'chartData', type: 'textarea', label: 'Data (CSV/JSON)', required: true },
        { id: 'chartDescription', type: 'textarea', label: 'Description', required: false },
      ], isRequired: false, isRepeatable: true, maxRepeat: 15 },
      { id: 'conclusion', type: 'conclusion', label: 'Conclusion', fields: [
        { id: 'conclusion', type: 'textarea', label: 'Conclusion', required: true },
        { id: 'recommendations', type: 'array', label: 'Recommendations', required: false },
        { id: 'nextSteps', type: 'array', label: 'Next Steps', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'appendix', type: 'appendix', label: 'Appendix', fields: [
        { id: 'appendixItems', type: 'array', label: 'Appendix Items', required: false },
      ], isRequired: false, isRepeatable: true, maxRepeat: 10 },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
      { family: 'Source Sans Pro', variants: ['regular', 'semi-bold', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.DOCX],
    maxPages: 30,
    allowCustomSize: true,
  },
};