import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const adminExists = await prisma.user.findUnique({ where: { email: 'admin@digitalagency.com' } });
  const demoExists = await prisma.user.findUnique({ where: { email: 'demo@digitalagency.com' } });

  if (adminExists && demoExists) {
    console.log('Seed data already exists, skipping.');
    return;
  }

  const passwordHash = await bcrypt.hash('Admin@123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@digitalagency.com' },
    update: {},
    create: {
      email: 'admin@digitalagency.com',
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      displayName: 'Super Admin',
      role: 'super_admin',
      status: 'active',
      isEmailVerified: true,
      referralCode: 'ADMIN001',
      subscription: {
        create: {
          planId: 'enterprise',
          tier: 'enterprise',
          billingCycle: 'yearly',
          status: 'active',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  const demo = await prisma.user.upsert({
    where: { email: 'demo@digitalagency.com' },
    update: {},
    create: {
      email: 'demo@digitalagency.com',
      passwordHash,
      firstName: 'Demo',
      lastName: 'User',
      displayName: 'Demo User',
      role: 'customer',
      status: 'active',
      isEmailVerified: true,
      referralCode: 'DEMO001',
      subscription: {
        create: {
          planId: 'professional',
          tier: 'professional',
          billingCycle: 'monthly',
          status: 'active',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      },
    },
  });

  await prisma.setting.upsert({
    where: { key: 'platform_name' },
    update: { value: '"Digital Agency"' },
    create: { key: 'platform_name', value: '"Digital Agency"', group: 'general' },
  });
  await prisma.setting.upsert({
    where: { key: 'support_email' },
    update: { value: '"support@digitalagency.com"' },
    create: { key: 'support_email', value: '"support@digitalagency.com"', group: 'general' },
  });

  console.log(`Created admin: admin@digitalagency.com / Admin@123`);
  console.log(`Created demo:  demo@digitalagency.com / Admin@123`);
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
