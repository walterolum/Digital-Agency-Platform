import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../database/prisma';
import { authenticate, authorize, AuthRequest } from '../middleware/authenticate';
import { subDays, format } from 'date-fns';

export const adminRouter = Router();

adminRouter.use(authenticate as any);
adminRouter.use(authorize('admin', 'super_admin') as any);

// Dashboard overview
adminRouter.get('/dashboard', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const [
      totalUsers,
      totalOrders,
      totalRevenue,
      activeSubscriptions,
      recentUsers,
      recentOrders,
      productsByType,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.order.count(),
      prisma.order.aggregate({ _sum: { total: true }, where: { status: 'completed' } }),
      prisma.subscription.count({ where: { status: 'active' } }),
      prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 10, select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true } }),
      prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 10 }),
      prisma.generatedProduct.groupBy({ by: ['generatorKey'], _count: true, orderBy: { _count: { generatorKey: 'desc' } }, take: 10 }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalOrders,
          totalRevenue: Number(totalRevenue._sum.total || 0),
          activeSubscriptions,
        },
        recentUsers,
        recentOrders,
        popularGenerators: productsByType.map((p: any) => ({
          key: p.generatorKey,
          count: p._count,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Users management
adminRouter.get('/users', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search as string;

    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: { id: true, email: true, firstName: true, lastName: true, role: true, status: true, isEmailVerified: true, createdAt: true, lastLoginAt: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit), timestamp: new Date().toISOString(), version: '1.0.0' },
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.patch('/users/:id/status', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { status } = req.body;
    await prisma.user.update({ where: { id: req.params.id }, data: { status } });
    res.json({ success: true, data: { message: 'User status updated' } });
  } catch (error) {
    next(error);
  }
});

// Orders management
adminRouter.get('/orders', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        include: { user: { select: { email: true, firstName: true, lastName: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count(),
    ]);

    res.json({
      success: true,
      data: orders,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit), timestamp: new Date().toISOString(), version: '1.0.0' },
    });
  } catch (error) {
    next(error);
  }
});

// Analytics
adminRouter.get('/analytics', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const days = parseInt(req.query.days as string) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [dailyUsers, dailyOrders, revenue, subscriptionsByPlan] = await Promise.all([
      prisma.user.groupBy({ by: ['createdAt'], _count: true, where: { createdAt: { gte: since } } }),
      prisma.order.groupBy({ by: ['createdAt'], _count: true, _sum: { total: true }, where: { createdAt: { gte: since } } }),
      prisma.order.aggregate({ _sum: { total: true }, _count: true, where: { createdAt: { gte: since }, status: 'completed' } }),
      prisma.subscription.groupBy({ by: ['tier'], _count: true }),
    ]);

    res.json({
      success: true,
      data: {
        dailyUsers,
        dailyOrders,
        revenue: { total: Number(revenue._sum.total || 0), count: revenue._count },
        subscriptionsByPlan,
        period: { days, since },
      },
    });
  } catch (error) {
    next(error);
  }
});

// Settings
adminRouter.get('/settings', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const settings = await prisma.setting.findMany();
    const result: Record<string, any> = {};
    settings.forEach((s: any) => { result[s.key] = s.value; });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

adminRouter.put('/settings', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const { key, value, group } = req.body;
    const setting = await prisma.setting.upsert({
      where: { key },
      update: { value, group: group || 'general' },
      create: { key, value, group: group || 'general' },
    });
    res.json({ success: true, data: setting });
  } catch (error) {
    next(error);
  }
});

// Audit logs
adminRouter.get('/audit-logs', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        include: { user: { select: { email: true, firstName: true, lastName: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.auditLog.count(),
    ]);

    res.json({
      success: true,
      data: logs,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit), timestamp: new Date().toISOString(), version: '1.0.0' },
    });
  } catch (error) {
    next(error);
  }
});

// Dashboard helper endpoints
adminRouter.get('/recent-orders', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const orders = await prisma.order.findMany({
      include: { user: { select: { email: true, firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/recent-users', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { id: true, email: true, firstName: true, lastName: true, role: true, createdAt: true },
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/generator-stats', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const stats = await prisma.generatedProduct.groupBy({
      by: ['generatorKey'],
      _count: true,
      orderBy: { _count: { generatorKey: 'desc' } },
      take: 20,
    });
    res.json({ success: true, data: stats.map((s: any) => ({ key: s.generatorKey, count: s._count })) });
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/revenue-chart', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const days = parseInt(req.query.days as string) || 30;
    const since = subDays(new Date(), days);
    
    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: since }, status: 'completed' },
      select: { createdAt: true, total: true },
      orderBy: { createdAt: 'asc' },
    });

    const dailyData: Record<string, number> = {};
    for (let i = 0; i < days; i++) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      dailyData[date] = 0;
    }

    orders.forEach((order: any) => {
      const date = format(order.createdAt, 'yyyy-MM-dd');
      if (dailyData[date] !== undefined) {
        dailyData[date] += Number(order.total);
      }
    });

    const chartData = Object.entries(dailyData)
      .map(([date, revenue]) => ({ date, revenue }))
      .reverse();

    res.json({ success: true, data: chartData });
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/user-growth-chart', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const days = parseInt(req.query.days as string) || 30;
    const since = subDays(new Date(), days);
    
    const users = await prisma.user.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const dailyData: Record<string, number> = {};
    for (let i = 0; i < days; i++) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      dailyData[date] = 0;
    }

    users.forEach((user: any) => {
      const date = format(user.createdAt, 'yyyy-MM-dd');
      if (dailyData[date] !== undefined) {
        dailyData[date] += 1;
      }
    });

    const chartData = Object.entries(dailyData)
      .map(([date, count]) => ({ date, users: count }))
      .reverse();

    res.json({ success: true, data: chartData });
  } catch (error) {
    next(error);
  }
});

adminRouter.get('/subscription-distribution', async (req: Request, res: Response, next: NextFunction) => {
  const authReq = req as AuthRequest;
  try {
    const distribution = await prisma.subscription.groupBy({
      by: ['tier'],
      _count: true,
    });
    res.json({ success: true, data: distribution });
  } catch (error) {
    next(error);
  }
});