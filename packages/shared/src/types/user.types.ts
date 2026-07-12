export enum UserRole {
  CUSTOMER = 'customer',
  FREELANCER = 'freelancer',
  DESIGNER = 'designer',
  SALES_AGENT = 'sales_agent',
  TEAM_MANAGER = 'team_manager',
  ORGANIZATION = 'organization',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

export enum AccountStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
  PENDING_VERIFICATION = 'pending_verification',
}

export interface IUser {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string;
  phone?: string;
  role: UserRole;
  status: AccountStatus;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  mfaEnabled: boolean;
  mfaSecret?: string;
  organizationId?: string;
  referralCode: string;
  referredBy?: string;
  metadata: Record<string, unknown>;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface IUserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string;
  phone?: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: Date;
}

export interface ILoginRequest {
  email: string;
  password: string;
  mfaCode?: string;
}

export interface IRegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  referralCode?: string;
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface IPasswordResetRequest {
  email: string;
}

export interface IPasswordResetConfirm {
  token: string;
  password: string;
}
