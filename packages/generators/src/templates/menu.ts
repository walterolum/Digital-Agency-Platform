import { IGeneratorDefinition, GeneratorCategory, GeneratorStatus, ExportFormat } from '@digital-agency/shared';

export const MenuTemplate: IGeneratorDefinition = {
  id: 'gen-menu',
  key: 'menu',
  name: 'Menu',
  description: 'Design restaurant menus, cafe menus, and catering menus',
  category: GeneratorCategory.BUSINESS,
  icon: 'menu',
  thumbnailUrl: '/thumbnails/menu.png',
  status: GeneratorStatus.ACTIVE,
  version: '1.0.0',
  order: 14,
  isPremium: false,
  config: {
    canvasWidth: 800,
    canvasHeight: 1100,
    backgroundColor: '#ffffff',
    defaultTheme: 'restaurant',
    themes: [
      { id: 'restaurant', name: 'Restaurant', primaryColor: '#1e3a5f', secondaryColor: '#c9a84c', accentColor: '#8b7355', backgroundColor: '#fafafa', textColor: '#2d2d2d', fontFamily: 'Playfair Display', isDark: false },
      { id: 'cafe', name: 'Cafe', primaryColor: '#4e342e', secondaryColor: '#8d6e63', accentColor: '#ffb300', backgroundColor: '#fdf8f3', textColor: '#3e2723', fontFamily: 'Merriweather', isDark: false },
      { id: 'modern', name: 'Modern', primaryColor: '#111827', secondaryColor: '#6b7280', accentColor: '#374151', backgroundColor: '#ffffff', textColor: '#111827', fontFamily: 'Inter', isDark: false },
    ],
    sections: [
      { id: 'cover', type: 'cover', label: 'Cover', fields: [
        { id: 'venueName', type: 'text', label: 'Venue Name', required: true },
        { id: 'venueSubtitle', type: 'text', label: 'Subtitle/Tagline', required: false },
        { id: 'logo', type: 'image', label: 'Logo', required: false },
        { id: 'coverImage', type: 'image', label: 'Cover Image', required: false },
      ], isRequired: true, isRepeatable: false },
      { id: 'categories', type: 'categories', label: 'Menu Categories', fields: [
        { id: 'categoryName', type: 'text', label: 'Category Name', required: true },
        { id: 'categoryDescription', type: 'textarea', label: 'Description', required: false },
        { id: 'items', type: 'array', label: 'Menu Items', required: true },
      ], isRequired: true, isRepeatable: true, maxRepeat: 10 },
      { id: 'items', type: 'items', label: 'Menu Items', fields: [
        { id: 'itemName', type: 'text', label: 'Item Name', required: true },
        { id: 'itemDescription', type: 'textarea', label: 'Description', required: false },
        { id: 'itemPrice', type: 'text', label: 'Price', required: true },
        { id: 'itemDietary', type: 'select', label: 'Dietary Tags', required: false, options: [
          { label: 'Vegetarian', value: 'vegetarian' },
          { label: 'Vegan', value: 'vegan' },
          { label: 'Gluten-Free', value: 'gluten-free' },
          { label: 'Spicy', value: 'spicy' },
          { label: 'Chef Special', value: 'special' },
        ] },
        { id: 'itemImage', type: 'image', label: 'Item Image', required: false },
      ], isRequired: true, isRepeatable: true, maxRepeat: 50 },
      { id: 'specials', type: 'specials', label: 'Daily Specials', fields: [
        { id: 'specialName', type: 'text', label: 'Special Name', required: true },
        { id: 'specialDescription', type: 'textarea', label: 'Description', required: true },
        { id: 'specialPrice', type: 'text', label: 'Price', required: true },
        { id: 'specialDays', type: 'text', label: 'Available Days', required: false },
      ], isRequired: false, isRepeatable: true, maxRepeat: 10 },
      { id: 'footer', type: 'footer', label: 'Footer', fields: [
        { id: 'contactInfo', type: 'textarea', label: 'Contact Information', required: true },
        { id: 'hours', type: 'textarea', label: 'Opening Hours', required: false },
        { id: 'socialMedia', type: 'array', label: 'Social Media', required: false },
        { id: 'paymentMethods', type: 'array', label: 'Accepted Payment Methods', required: false },
      ], isRequired: true, isRepeatable: false },
    ],
    fonts: [
      { family: 'Playfair Display', variants: ['regular', 'semi-bold', 'bold'], category: 'serif' },
      { family: 'Merriweather', variants: ['regular', 'bold'], category: 'serif' },
      { family: 'Inter', variants: ['regular', 'medium', 'semi-bold', 'bold'], category: 'sans-serif' },
      { family: 'DM Sans', variants: ['regular', 'medium', 'bold'], category: 'sans-serif' },
      { family: 'Lora', variants: ['regular', 'bold'], category: 'serif' },
    ],
    exportFormats: [ExportFormat.PDF, ExportFormat.PNG, ExportFormat.JPG, ExportFormat.SVG, ExportFormat.DOCX],
    maxPages: 8,
    allowCustomSize: true,
  },
};