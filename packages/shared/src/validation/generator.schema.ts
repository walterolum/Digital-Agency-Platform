import { z } from 'zod';

export const colorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid hex color');

export const designElementSchema = z.object({
  id: z.string(),
  type: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number().min(-360).max(360),
  opacity: z.number().min(0).max(1),
  zIndex: z.number(),
  style: z.record(z.unknown()),
  content: z.record(z.unknown()),
  locked: z.boolean(),
  visible: z.boolean(),
});

export const designStateSchema = z.object({
  generatorKey: z.string(),
  themeId: z.string(),
  colors: z.object({
    primary: colorSchema,
    secondary: colorSchema,
    accent: colorSchema,
    background: colorSchema,
    text: colorSchema,
  }),
  fonts: z.object({
    heading: z.string(),
    body: z.string(),
  }),
  sections: z.record(z.unknown()),
  elements: z.array(designElementSchema),
  metadata: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    orientation: z.enum(['portrait', 'landscape']),
  }),
});

export const saveProductSchema = z.object({
  generatorKey: z.string(),
  name: z.string().min(1).max(200),
  designState: designStateSchema,
  thumbnailUrl: z.string().url().optional(),
});

export const exportProductSchema = z.object({
  productId: z.string(),
  format: z.enum(['pdf', 'png', 'jpg', 'svg']),
  options: z
    .object({
      quality: z.number().min(1).max(100).optional(),
      dpi: z.number().optional(),
      pageRange: z.string().optional(),
    })
    .optional(),
});

export const generateWithAiSchema = z.object({
  generatorKey: z.string(),
  prompt: z.string().min(1).max(2000),
  section: z.string().optional(),
  context: z.record(z.unknown()).optional(),
});

export type SaveProductInput = z.infer<typeof saveProductSchema>;
export type ExportProductInput = z.infer<typeof exportProductSchema>;
export type GenerateWithAiInput = z.infer<typeof generateWithAiSchema>;
