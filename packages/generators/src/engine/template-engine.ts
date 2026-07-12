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
      body {
        width: ${metadata.width}px;
        height: ${metadata.height}px;
        background: ${colors.background};
        color: ${colors.text};
        font-family: '${fonts.body}', sans-serif;
        overflow: hidden;
        position: relative;
      }
      h1, h2, h3, h4, h5, h6 {
        font-family: '${fonts.heading}', sans-serif;
        color: ${colors.primary};
      }
      .element {
        position: absolute;
        transition: all 0.2s ease;
      }
      .element:hover {
        outline: 2px solid ${colors.primary};
        outline-offset: 2px;
      }
    `;

    const elementsHtml = elements
      .filter((el) => el.visible)
      .map((el) => {
        const style = `
          left: ${el.x}px;
          top: ${el.y}px;
          width: ${el.width}px;
          height: ${el.height}px;
          transform: rotate(${el.rotation}deg);
          opacity: ${el.opacity};
          z-index: ${el.zIndex};
        `;

        switch (el.type) {
          case 'text':
            return `<div class="element" style="${style}font-family: '${fonts.body}', sans-serif; color: ${colors.text};">
              ${el.content.text || ''}
            </div>`;
          case 'image':
            return `<div class="element" style="${style}">
              <img src="${el.content.src || ''}" style="width:100%;height:100%;object-fit:cover;" />
            </div>`;
          case 'shape':
            return `<div class="element" style="${style}
              background: ${el.content.fillColor || colors.primary};
              border-radius: ${el.content.borderRadius || 0}px;
              ${el.content.borderColor ? `border: 2px solid ${el.content.borderColor}` : ''}
            "></div>`;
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
        switch (el.type) {
          case 'text':
            svgElements += `<text x="${el.x}" y="${el.y + 20}" font-family="${fonts.body}" font-size="16" fill="${colors.text}" transform="rotate(${el.rotation}, ${el.x + el.width / 2}, ${el.y + el.height / 2})">${el.content.text || ''}</text>`;
            break;
          case 'image':
            svgElements += `<image href="${el.content.src || ''}" x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" />`;
            break;
          case 'shape':
            svgElements += `<rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" fill="${el.content.fillColor || colors.primary}" rx="${el.content.borderRadius || 0}" />`;
            break;
        }
      });

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${metadata.width}" height="${metadata.height}" viewBox="0 0 ${metadata.width} ${metadata.height}">
      <rect width="100%" height="100%" fill="${colors.background}"/>
      <defs>
        <style>
          text { font-family: '${fonts.body}', sans-serif; }
        </style>
      </defs>
      ${svgElements}
    </svg>`;
  }
}

export const templateEngine = new TemplateEngine();
