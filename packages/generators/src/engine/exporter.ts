import { IDesignState, ExportFormat } from '@digital-agency/shared';
import { templateEngine } from './template-engine';
import { logger } from './logger';
import * as zlib from 'zlib';
import { promisify } from 'util';

const gzip = promisify(zlib.gzip);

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
    case 'docx':
      return await exportToDocx(designState);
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

async function exportToDocx(designState: IDesignState): Promise<Buffer> {
  try {
    const svg = templateEngine.renderToSVG(designState);
    const w = designState.metadata.width || 800;
    const h = designState.metadata.height || 600;

    const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8">
<style>
  body { margin: 0; padding: 0; width: ${w}px; height: ${h}px; overflow: hidden; background: ${designState.colors?.background || '#fff'}; -webkit-font-smoothing: antialiased; }
  .el { position: absolute; overflow: hidden; }
</style>
</head><body>
${(designState.elements || []).filter((e: any) => e.visible !== false).map((el: any) => {
  const style = `left:${el.x || 0}px;top:${el.y || 0}px;width:${el.width || 100}px;height:${el.height || 50}px;opacity:${el.opacity ?? 1}`;
  if (el.type === 'text') {
    const s = el.style || {};
    return `<div class="el" style="${style};font-family:${s.fontFamily || designState.fonts?.body || 'Inter'};color:${el.content?.color || designState.colors?.text || '#1e293b'};font-size:${s.fontSize || '13px'};font-weight:${s.fontWeight || '400'};line-height:${s.lineHeight || '1.5'}">${String(el.content?.text || '')}</div>`;
  }
  if (el.type === 'shape') {
    return `<div class="el" style="${style};background:${el.content?.fillColor || designState.colors?.primary || '#ccc'};border-radius:${el.content?.borderRadius || 0}px"></div>`;
  }
  if (el.type === 'image' && el.content?.src) {
    return `<div class="el" style="${style}"><img src="${el.content.src}" style="width:100%;height:100%;object-fit:cover" /></div>`;
  }
  return '';
}).join('\n')}
</body></html>`;

    return Buffer.from(html);
  } catch (error) {
    logger.error(`DOCX export failed: ${error}`);
    throw new Error('DOCX export failed');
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
