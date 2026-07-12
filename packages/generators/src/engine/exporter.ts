import { IDesignState, ExportFormat } from '@digital-agency/shared';
import { templateEngine } from './template-engine';
import { logger } from './logger';

export async function exportDesign(
  designState: IDesignState,
  format: ExportFormat,
  options?: { quality?: number; dpi?: number }
): Promise<Buffer> {
  const rendered = templateEngine.render(designState);

  switch (format) {
    case 'svg':
      const svg = templateEngine.renderToSVG(designState);
      return Buffer.from(svg);
    case 'png':
      return await exportToImage(designState, 'png', options?.quality || 90);
    case 'jpg':
      return await exportToImage(designState, 'jpeg', options?.quality || 85);
    case 'pdf':
      return await exportToPDF(designState);
    default:
      throw new Error(`Unsupported export format: ${format}`);
  }
}

async function exportToImage(
  designState: IDesignState,
  format: 'png' | 'jpeg',
  quality: number
): Promise<Buffer> {
  try {
    const sharp = require('sharp');
    const svg = templateEngine.renderToSVG(designState);
    return await sharp(Buffer.from(svg))
      .toFormat(format, { quality })
      .toBuffer();
  } catch (error) {
    logger.error(`Image export failed: ${error}`);
    throw new Error('Image export failed');
  }
}

async function exportToPDF(designState: IDesignState): Promise<Buffer> {
  try {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({
      size: [designState.metadata.width, designState.metadata.height],
      margin: 0,
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));

    const svg = templateEngine.renderToSVG(designState);

    const sharp = require('sharp');
    const pngBuffer = await sharp(Buffer.from(svg))
      .png()
      .toBuffer();

    doc.image(pngBuffer, 0, 0, {
      width: designState.metadata.width,
      height: designState.metadata.height,
    });

    doc.end();

    return new Promise((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
    });
  } catch (error) {
    logger.error(`PDF export failed: ${error}`);
    throw new Error('PDF export failed');
  }
}
