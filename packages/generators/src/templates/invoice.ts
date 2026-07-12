import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const InvoiceTemplate: IGeneratorDefinition = {
  id: 'gen-invoice',
  key: 'invoice',
  name: 'Invoice',
  description: 'Generate professional invoices for your business or freelance work',
  category: GeneratorCategory.BUSINESS,
  icon: 'file-text',
  thumbnailUrl: '/thumbnails/invoice.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 5,
  isPremium: false,
  config: {
    canvasWidth: 800,
    canvasHeight: 1050,
    backgroundColor: '#ffffff',
    defaultTheme: 'corporate',
    themes: [
      { id: 'corporate', name: 'Corporate', primaryColor: '#1e3a5f', secondaryColor: '#4a90d9', accentColor: '#10b981', backgroundColor: '#ffffff', textColor: '#374151', fontFamily: 'Inter', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#1a1a2e', secondaryColor: '#e94560', accentColor: '#0f3460', backgroundColor: '#ffffff', textColor: '#16213e', fontFamily: 'Poppins', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#1f2937', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'header', type: 'header', label: 'Header', fields: [
        { id: 'logo', type: 'image', label: 'Company Logo', required: false },
        { id: 'companyName', type: 'text', label: 'Company Name', required: true },
        { id: 'invoiceNumber', type: 'text', label: 'Invoice #', required: true },
        { id: 'issueDate', type: 'date', label: 'Issue Date', required: true },
        { id: 'dueDate', type: 'date', label: 'Due Date', required: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'billTo', type: 'address', label: 'Bill To', fields: [
        { id: 'clientName', type: 'text', label: 'Client Name', required: true },
        { id: 'clientEmail', type: 'text', label: 'Client Email', required: true },
        { id: 'clientAddress', type: 'textarea', label: 'Client Address', required: false },
        { id: 'clientPhone', type: 'text', label: 'Client Phone', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'items', type: 'table', label: 'Invoice Items', fields: [
        { id: 'description', type: 'text', label: 'Description', required: true },
        { id: 'quantity', type: 'number', label: 'Quantity', required: true },
        { id: 'unitPrice', type: 'number', label: 'Unit Price', required: true },
        { id: 'total', type: 'number', label: 'Total', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 50 },
      { id: 'summary', type: 'summary', label: 'Summary', fields: [
        { id: 'subtotal', type: 'number', label: 'Subtotal', required: true },
        { id: 'taxRate', type: 'number', label: 'Tax Rate (%)', required: false },
        { id: 'taxAmount', type: 'number', label: 'Tax Amount', required: false },
        { id: 'discount', type: 'number', label: 'Discount', required: false },
        { id: 'total', type: 'number', label: 'Total Due', required: true },
        { id: 'notes', type: 'textarea', label: 'Payment Notes', required: false },
      ], isRequired: true, isRepeatable: false },
    ],
    fonts: [
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Poppins', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Roboto', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG],
    maxPages: 1,
    allowCustomSize: false,
  },
};
