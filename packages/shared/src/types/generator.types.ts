export enum ExportFormat {
  PDF = 'pdf',
  PNG = 'png',
  JPG = 'jpg',
  SVG = 'svg',
  DOCX = 'docx',
  PPTX = 'pptx',
  HTML = 'html',
}

export enum GeneratorCategory {
  BUSINESS = 'business',
  MARKETING = 'marketing',
  PERSONAL = 'personal',
  EVENT = 'event',
  EDUCATION = 'education',
  BRANDING = 'branding',
  SOCIAL_MEDIA = 'social_media',
  WEB = 'web',
  IDENTITY = 'identity',
  PROPOSAL = 'proposal',
}

export enum GeneratorStatus {
  ACTIVE = 'active',
  DRAFT = 'draft',
  DEPRECATED = 'deprecated',
}

export interface IGeneratorDefinition {
  id: string;
  key: string;
  name: string;
  description: string;
  category: GeneratorCategory;
  icon: string;
  thumbnailUrl: string;
  status: GeneratorStatus;
  version: string;
  order: number;
  isPremium: boolean;
  config: IGeneratorConfig;
}

export interface IGeneratorConfig {
  canvasWidth: number;
  canvasHeight: number;
  backgroundColor: string;
  defaultTheme: string;
  themes: IGeneratorTheme[];
  sections: IGeneratorSection[];
  fonts: IGeneratorFont[];
  exportFormats: ExportFormat[];
  maxPages: number;
  allowCustomSize: boolean;
}

export interface IGeneratorTheme {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  isDark: boolean;
}

export interface IGeneratorSection {
  id: string;
  type: string;
  label: string;
  fields: IGeneratorField[];
  isRequired: boolean;
  isRepeatable: boolean;
  maxRepeat?: number;
}

export interface IGeneratorField {
  id: string;
  type: 'text' | 'textarea' | 'image' | 'color' | 'select' | 'font' | 'number' | 'boolean' | 'date' | 'array';
  label: string;
  placeholder?: string;
  defaultValue?: unknown;
  required: boolean;
  validation?: Record<string, unknown>;
  options?: { label: string; value: string }[];
}

export interface IGeneratorFont {
  family: string;
  variants: string[];
  category: string;
}

export interface IDesignState {
  generatorKey: string;
  themeId: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  sections: Record<string, unknown>;
  elements: IDesignElement[];
  metadata: {
    width: number;
    height: number;
    orientation: 'portrait' | 'landscape';
  };
}

export interface IDesignElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  zIndex: number;
  style: Record<string, unknown>;
  content: Record<string, unknown>;
  locked: boolean;
  visible: boolean;
}

export interface IGeneratedProduct {
  id: string;
  userId: string;
  generatorKey: string;
  name: string;
  designState: IDesignState;
  thumbnailUrl?: string;
  version: number;
  versions: IProductVersion[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductVersion {
  version: number;
  designState: IDesignState;
  createdAt: Date;
}

export interface IAITemplateRequest {
  prompt: string;
  style?: 'corporate' | 'minimalist' | 'elegant' | 'modern' | 'creative' | 'luxury';
  layoutType?: 'stacked' | 'two-column' | 'centered' | 'header-footer' | 'grid' | 'asymmetric' | 'full-bleed' | 'magazine';
  palette?: string[];
  model?: 'gpt-4o' | 'claude-3.5-sonnet' | 'gemini-1.5-pro';
}

export interface IAITemplateResponse {
  designState: IDesignState;
  name: string;
  description: string;
  style: string;
  provider: string;
  model: string;
}

export interface IUserTemplate {
  id: string;
  userId: string;
  generatorKey: string;
  name: string;
  description: string;
  style: string;
  designState: IDesignState;
  thumbnailUrl?: string;
  isAiGenerated: boolean;
  createdAt: Date;
  updatedAt: Date;
}
