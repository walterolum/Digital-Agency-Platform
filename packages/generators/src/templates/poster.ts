import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const PosterTemplate: IGeneratorDefinition = {
  id: 'gen-poster',
  key: 'poster',
  name: 'Poster',
  description: 'Design stunning posters for events, movies, concerts, and campaigns',
  category: GeneratorCategory.MARKETING,
  icon: 'image',
  thumbnailUrl: '/thumbnails/poster.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 11,
  isPremium: true,
  config: {
    canvasWidth: 1200,
    canvasHeight: 1800,
    backgroundColor: '#ffffff',
    defaultTheme: 'cinematic',
    themes: [
      { id: 'cinematic', name: 'Cinematic', primaryColor: '#1A1A2E', secondaryColor: '#16213E', accentColor: '#C9A84C', backgroundColor: '#0F0F23', textColor: '#E8E0D5', fontFamily: 'Playfair Display', isDark: true },
      { id: 'bold', name: 'Bold', primaryColor: '#FF3366', secondaryColor: '#FF9933', accentColor: '#33CC99', backgroundColor: '#ffffff', textColor: '#1E1E1E', fontFamily: 'Montserrat', isDark: false },
      { id: 'minimal', name: 'Minimal', primaryColor: '#1E1E1E', secondaryColor: '#6B7280', accentColor: '#F3F4F6', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
      { id: 'artistic', name: 'Artistic', primaryColor: '#6C3EB8', secondaryColor: '#FF6B6B', accentColor: '#FFE66D', backgroundColor: '#FEF3C7', textColor: '#2D3436', fontFamily: 'DM Sans', isDark: false },
    ],
    sections: [
      { id: 'background', type: 'background', label: 'Background', fields: [
        { id: 'backgroundImage', type: 'image', label: 'Background Image', required: false },
        { id: 'backgroundColor', type: 'color', label: 'Background Color', required: true, defaultValue: '#1A1A2E' },
        { id: 'overlayGradient', type: 'boolean', label: 'Add Gradient Overlay', required: false, defaultValue: true },
      ], isRequired: true, isRepeatable: false },
      { id: 'headline', type: 'headline', label: 'Headline', fields: [
        { id: 'mainTitle', type: 'text', label: 'Main Title', required: true },
        { id: 'subtitle', type: 'text', label: 'Subtitle', required: false },
        { id: 'titleStyle', type: 'select', label: 'Title Style', required: false, options: [
          { label: 'Large & Bold', value: 'large-bold' },
          { label: 'Modern Minimal', value: 'minimal' },
          { label: 'Elegant Script', value: 'script' },
          { label: 'Retro/Vintage', value: 'retro' },
        ] },
      ], isRequired: true, isRepeatable: false },
      { id: 'details', type: 'details', label: 'Event Details', fields: [
        { id: 'date', type: 'date', label: 'Date', required: false },
        { id: 'time', type: 'text', label: 'Time', required: false },
        { id: 'venue', type: 'text', label: 'Venue', required: false },
        { id: 'location', type: 'textarea', label: 'Location/Address', required: false },
        { id: 'price', type: 'text', label: 'Ticket Price', required: false },
        { id: 'ageRestriction', type: 'text', label: 'Age Restriction', required: false },
        { id: 'website', type: 'text', label: 'Website/Tickets URL', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'features', type: 'features', label: 'Features/Highlights', fields: [
        { id: 'featuresList', type: 'array', label: 'Highlights', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'credits', type: 'credits', label: 'Credits', fields: [
        { id: 'organizers', type: 'array', label: 'Organizers', required: false },
        { id: 'sponsors', type: 'array', label: 'Sponsors', required: false },
        { id: 'artists', type: 'array', label: 'Artists/Performers', required: false },
      ], isRequired: false, isRepeatable: false },
      { id: 'qrCode', type: 'qr', label: 'QR Code', fields: [
        { id: 'qrUrl', type: 'text', label: 'QR Code URL', required: false },
        { id: 'qrLabel', type: 'text', label: 'QR Code Label', required: false, defaultValue: 'Scan for Tickets' },
      ], isRequired: false, isRepeatable: false },
    ],
    fonts: [
      { family: 'Montserrat', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'Space Grotesk', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG],
    maxPages: 1,
    allowCustomSize: true,
  },
};