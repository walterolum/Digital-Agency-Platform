import { IDesignState, IGeneratorDefinition, ExportFormat } from '@digital-agency/shared';
import {
  BusinessCardTemplate,
  CVResumeTemplate,
  InvoiceTemplate,
  CoverLetterTemplate,
  CompanyProfileTemplate,
  ReceiptTemplate,
  QuotationTemplate,
  CertificateTemplate,
  LetterheadTemplate,
  FlyerTemplate,
  PosterTemplate,
  BannerTemplate,
  BrochureTemplate,
  MenuTemplate,
  LogoTemplate,
  BrandKitTemplate,
  SocialPostTemplate,
  SocialBannerTemplate,
  EventInvitationTemplate,
  IDCardTemplate,
  QRCodeTemplate,
  EmailSignatureTemplate,
  BusinessProposalTemplate,
  ReportTemplate,
  PresentationTemplate,
  PortfolioTemplate,
  LandingPageTemplate,
  WebsiteTemplate,
} from '../templates/index';

export interface IRenderedOutput {
  html: string;
  css: string;
  width: number;
  height: number;
}

export class TemplateEngine {
  private generators: Map<string, IGeneratorDefinition> = new Map();

  registerGenerator(generator: IGeneratorDefinition): void {
    this.generators.set(generator.key, generator);
  }

  getGenerator(key: string): IGeneratorDefinition | undefined {
    return this.generators.get(key);
  }

  getAllGenerators(): IGeneratorDefinition[] {
    return Array.from(this.generators.values());
  }

  constructor() {
    this.registerDefaults();
  }

  private registerDefaults(): void {
    const templates = [
      BusinessCardTemplate,
      CVResumeTemplate,
      InvoiceTemplate,
      CoverLetterTemplate,
      CompanyProfileTemplate,
      ReceiptTemplate,
      QuotationTemplate,
      CertificateTemplate,
      LetterheadTemplate,
      FlyerTemplate,
      PosterTemplate,
      BannerTemplate,
      BrochureTemplate,
      MenuTemplate,
      LogoTemplate,
      BrandKitTemplate,
      SocialPostTemplate,
      SocialBannerTemplate,
      EventInvitationTemplate,
      IDCardTemplate,
      QRCodeTemplate,
      EmailSignatureTemplate,
      BusinessProposalTemplate,
      ReportTemplate,
      PresentationTemplate,
      PortfolioTemplate,
      LandingPageTemplate,
      WebsiteTemplate,
    ];

    for (const template of templates) {
      this.registerGenerator(template);
    }
  }

  render(designState: IDesignState): IRenderedOutput {
    const { colors, fonts, elements, metadata } = designState;

    const css = `
      * { margin: 0; padding: 0; box-sizing: border-box; }
      :root {
        --primary: ${colors.primary};
        --secondary: ${colors.secondary};
        --accent: ${colors.accent};
        --background: ${colors.background};
        --text: ${colors.text};
        --heading-font: '${fonts.heading}', ${this.getFontCategory(fonts.heading)};
        --body-font: '${fonts.body}', ${this.getFontCategory(fonts.body)};
      }
      html, body {
        width: ${metadata.width}px;
        height: ${metadata.height}px;
        background: var(--background);
        color: var(--text);
        font-family: var(--body-font);
        overflow: hidden;
        position: relative;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
        font-feature-settings: "kern" 1, "liga" 1;
        line-height: 1.5;
      }
      h1, h2, h3, h4, h5, h6 {
        font-family: var(--heading-font);
        font-feature-settings: "kern" 1, "liga" 1, "dlig" 1;
      }
      .el {
        position: absolute;
        overflow: hidden;
      }
      .el-text {
        word-break: break-word;
      }
      .el-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .el-shape {
        pointer-events: none;
      }
    `;

    const elementsHtml = elements
      .filter((el) => el.visible)
      .map((el) => {
        const baseStyle = `
          left: ${el.x}px;
          top: ${el.y}px;
          width: ${el.width}px;
          height: ${el.height}px;
          transform: rotate(${el.rotation}deg);
          opacity: ${el.opacity};
          z-index: ${el.zIndex};
        `;

        switch (el.type) {
          case 'text': {
            const textStyle = `
              ${baseStyle}
              font-family: '${(el.style?.fontFamily as string) || fonts.body}', ${this.getFontCategory((el.style?.fontFamily as string) || fonts.body)};
              font-size: ${(el.style?.fontSize as string) || '14px'};
              font-weight: ${(el.style?.fontWeight as string) || '400'};
              line-height: ${(el.style?.lineHeight as string) || '1.5'};
              letter-spacing: ${(el.style?.letterSpacing as string) || '0'};
              text-transform: ${(el.style?.textTransform as string) || 'none'};
              color: ${(el.content?.color as string) || colors.text};
              white-space: ${(el.style?.whiteSpace as string) || 'pre-wrap'};
              text-shadow: 0 1px 2px rgba(0,0,0,0.05);
            `;
            return `<div class="el el-text" style="${textStyle}">${this.escapeHtml(String(el.content?.text || ''))}</div>`;
          }
          case 'image':
            return `<div class="el el-image" style="${baseStyle}">
              <img src="${this.escapeHtml(String(el.content?.src || ''))}" alt="" />
            </div>`;
          case 'shape': {
            const fillColor = String(el.content?.fillColor || colors.primary);
            const borderRadius = Number(el.content?.borderRadius) || 0;
            const shapeStyle = `
              ${baseStyle}
              background: ${fillColor};
              border-radius: ${borderRadius}px;
              ${el.content?.borderColor ? `border: 2px solid ${el.content.borderColor}` : ''}
              box-shadow: ${borderRadius > 0 ? `0 4px 12px ${fillColor}40, 0 1px 3px ${fillColor}20` : 'none'};
            `;
            return `<div class="el el-shape" style="${shapeStyle}"></div>`;
          }
          default:
            return '';
        }
      })
      .join('\n');

    return {
      html: `<div id="canvas">${elementsHtml}</div>`,
      css,
      width: metadata.width,
      height: metadata.height,
    };
  }

  renderToSVG(designState: IDesignState): string {
    const { colors, fonts, elements, metadata } = designState;

    let svgElements = '';
    elements
      .filter((el) => el.visible)
      .forEach((el) => {
        const cx = el.x + el.width / 2;
        const cy = el.y + el.height / 2;
        const transform = `rotate(${el.rotation}, ${cx}, ${cy})`;

        switch (el.type) {
          case 'text': {
            const fontSize = parseInt(String(el.style?.fontSize || '16'), 10);
            const fontWeight = String(el.style?.fontWeight || '400');
            const fill = String(el.content?.color || colors.text);
            const family = String(el.style?.fontFamily || fonts.body);
            const text = String(el.content?.text || '');
            svgElements += `<text x="${el.x}" y="${el.y + fontSize}" font-family="${family}" font-size="${fontSize}" font-weight="${fontWeight}" fill="${fill}" transform="${transform}">${this.escapeXml(text)}</text>`;
            break;
          }
          case 'image':
            svgElements += `<image href="${this.escapeXml(String(el.content?.src || ''))}" x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" transform="${transform}" />`;
            break;
          case 'shape': {
            const fill = String(el.content?.fillColor || colors.primary);
            const rx = Number(el.content?.borderRadius) || 0;
            svgElements += `<rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" fill="${fill}" rx="${rx}" transform="${transform}" />`;
            break;
          }
        }
      });

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${metadata.width}" height="${metadata.height}" viewBox="0 0 ${metadata.width} ${metadata.height}">
      <defs>
        <style>
          text {
            font-family: '${fonts.body}', sans-serif;
            -webkit-font-smoothing: antialiased;
            text-rendering: optimizeLegibility;
          }
        </style>
      </defs>
      <rect width="100%" height="100%" fill="${colors.background}"/>
      ${svgElements}
    </svg>`;
  }

  private getFontCategory(family: string): string {
    const serif = ['Playfair Display', 'DM Serif Display', 'Lora', 'Merriweather', 'Georgia', 'Times New Roman'];
    const isSerif = serif.some(f => family.toLowerCase().includes(f.toLowerCase()));
    return isSerif ? 'serif' : 'sans-serif';
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/\n/g, '<br/>');
  }

  private escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

export const templateEngine = new TemplateEngine();
