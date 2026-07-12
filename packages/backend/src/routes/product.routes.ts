import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { authenticate, AuthRequest } from '../middleware/authenticate';
import { validate } from '../middleware/validate';
import { saveProductSchema, exportProductSchema } from '@digital-agency/shared';
import { AppError } from '../middleware/error-handler';

export const productRouter = Router();

productRouter.use(authenticate as any);

productRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const generatorKey = req.query.generatorKey as string;

    const where: any = { userId: authReq.user!.id };
    if (generatorKey) where.generatorKey = generatorKey;

    const [products, total] = await Promise.all([
      prisma.generatedProduct.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.generatedProduct.count({ where }),
    ]);

    res.json({
      success: true,
      data: products,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        timestamp: new Date().toISOString(),
        version: '1.0.0',
      },
    });
  } catch (error) {
    next(error);
  }
});

productRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const product = await prisma.generatedProduct.findFirst({
      where: { id: req.params.id, userId: authReq.user!.id },
    });
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
    }
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

productRouter.post('/', validate(saveProductSchema), async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const product = await prisma.generatedProduct.create({
      data: {
        userId: authReq.user!.id,
        generatorKey: req.body.generatorKey,
        name: req.body.name,
        designState: req.body.designState,
        thumbnailUrl: req.body.thumbnailUrl,
      },
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

productRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const existing = await prisma.generatedProduct.findFirst({
      where: { id: req.params.id, userId: authReq.user!.id },
    });
    if (!existing) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
    }

    const product = await prisma.generatedProduct.update({
      where: { id: req.params.id },
      data: {
        name: req.body.name ?? existing.name,
        designState: req.body.designState ?? existing.designState,
        thumbnailUrl: req.body.thumbnailUrl ?? existing.thumbnailUrl,
        version: existing.version + 1,
      },
    });
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});

productRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const existing = await prisma.generatedProduct.findFirst({
      where: { id: req.params.id, userId: authReq.user!.id },
    });
    if (!existing) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
    }

    await prisma.generatedProduct.delete({ where: { id: req.params.id } });
    res.json({ success: true, data: { message: 'Product deleted' } });
  } catch (error) {
    next(error);
  }
});

productRouter.post('/:id/duplicate', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const existing = await prisma.generatedProduct.findFirst({
      where: { id: req.params.id, userId: authReq.user!.id },
    });
    if (!existing) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
    }

    const product = await prisma.generatedProduct.create({
      data: {
        userId: authReq.user!.id,
        generatorKey: existing.generatorKey,
        name: `${existing.name} (Copy)`,
        designState: existing.designState as any,
        thumbnailUrl: existing.thumbnailUrl,
      },
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
});
