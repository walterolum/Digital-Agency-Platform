import { UserRole } from '../types/user.types';

export interface IRoleDefinition {
  name: UserRole;
  label: string;
  description: string;
  permissions: string[];
  isSystem: boolean;
}

const CUSTOMER_PERMS = [
  'profile:read', 'profile:update',
  'generator:use', 'generator:save', 'generator:export',
  'order:create', 'order:read',
  'payment:make',
  'support:ticket:create',
];

const FREELANCER_PERMS = [
  ...CUSTOMER_PERMS,
  'template:create', 'template:share',
  'client:message',
  'project:create', 'project:manage',
];

const DESIGNER_PERMS = [
  ...FREELANCER_PERMS,
  'template:publish',
  'asset:library:use',
  'brand:kit:create',
];

export const ROLES: Record<UserRole, IRoleDefinition> = {
  [UserRole.CUSTOMER]: {
    name: UserRole.CUSTOMER,
    label: 'Customer',
    description: 'Can create and manage their own digital assets',
    permissions: CUSTOMER_PERMS,
    isSystem: true,
  },
  [UserRole.FREELANCER]: {
    name: UserRole.FREELANCER,
    label: 'Freelancer',
    description: 'Can create assets and offer services to clients',
    permissions: FREELANCER_PERMS,
    isSystem: true,
  },
  [UserRole.DESIGNER]: {
    name: UserRole.DESIGNER,
    label: 'Designer',
    description: 'Can create and publish templates for the marketplace',
    permissions: DESIGNER_PERMS,
    isSystem: true,
  },
  [UserRole.SALES_AGENT]: {
    name: UserRole.SALES_AGENT,
    label: 'Sales Agent',
    description: 'Can manage sales, referrals, and affiliate commissions',
    permissions: [
      'profile:read', 'profile:update',
      'referral:read', 'referral:create',
      'commission:read',
      'order:read', 'order:list',
      'customer:read',
    ],
    isSystem: true,
  },
  [UserRole.TEAM_MANAGER]: {
    name: UserRole.TEAM_MANAGER,
    label: 'Team Manager',
    description: 'Can manage teams and oversee projects',
    permissions: [
      'profile:read', 'profile:update',
      'team:manage', 'team:invite',
      'project:manage', 'project:assign',
      'analytics:team:read',
      'order:read', 'order:list',
    ],
    isSystem: true,
  },
  [UserRole.ORGANIZATION]: {
    name: UserRole.ORGANIZATION,
    label: 'Organization',
    description: 'Organization account with seat management',
    permissions: [
      'profile:read', 'profile:update',
      'org:manage', 'org:seats',
      'analytics:org:read',
      'billing:read', 'billing:manage',
      'team:manage',
      'audit:log:read',
    ],
    isSystem: true,
  },
  [UserRole.ADMIN]: {
    name: UserRole.ADMIN,
    label: 'Administrator',
    description: 'Can manage platform content and users',
    permissions: [
      'profile:read', 'profile:update',
      'user:read', 'user:list', 'user:suspend',
      'generator:manage', 'template:manage',
      'order:read', 'order:list', 'order:refund',
      'analytics:read',
      'support:ticket:manage',
      'content:moderate',
    ],
    isSystem: true,
  },
  [UserRole.SUPER_ADMIN]: {
    name: UserRole.SUPER_ADMIN,
    label: 'Super Administrator',
    description: 'Full platform access and configuration',
    permissions: ['*'],
    isSystem: true,
  },
};

export const PERMISSION_HIERARCHY: Record<string, string[]> = {
  'user:read': ['user:list', 'user:read'],
  'order:read': ['order:list', 'order:read'],
  'analytics:read': ['analytics:team:read', 'analytics:org:read', 'analytics:read'],
};
