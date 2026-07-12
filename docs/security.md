# Security Documentation
## Digital Agency Platform

### Overview
This document outlines the security measures implemented to protect user data, prevent attacks, and maintain compliance with industry standards.

### 1. Authentication

#### JWT Token Strategy
- **Access Token**: 15-minute expiry, signed with HS256
- **Refresh Token**: 7-day expiry, stored hashed in database
- **Token Rotation**: Each refresh invalidates the previous token
- **JWT ID**: Unique `jti` per token prevents replay attacks

#### Password Policy
- Minimum 8 characters
- Requires uppercase, lowercase, number, special character
- Hashed with bcrypt (cost factor 12)
- Rate-limited to 5 attempts per minute per IP

#### Multi-Factor Authentication
- TOTP-based (Google Authenticator, Authy)
- Recovery codes provided on setup
- Optional per user

### 2. Data Protection

#### Encryption
| Data State | Method |
|------------|--------|
| In Transit | TLS 1.3 (HTTPS) |
| At Rest | AES-256 |
| Passwords | bcrypt (cost 12) |
| MFA Secrets | Encrypted at rest |
| Database | Transparent Data Encryption |

#### Data Classification
- **Public**: Generator templates, color palettes, platform info
- **Internal**: Usage analytics, aggregated metrics
- **Confidential**: User profiles, orders, subscription data
- **Restricted**: Password hashes, MFA secrets, payment tokens

### 3. API Security

#### Rate Limiting
- Global: 100 requests/15 minutes per IP
- Auth endpoints: 10 requests/15 minutes per IP
- AI endpoints: 20 requests/15 minutes per IP
- File upload: 5 requests/15 minutes per IP

#### Input Validation
- Zod schemas for all request bodies
- Whitelist-based validation (reject unknown fields)
- SQL injection prevention via Prisma parameterized queries
- XSS sanitization via DOMPurify on rendered content

#### Headers
```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 1; mode=block
Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com
```

### 4. File Upload Security

- Accepted types: image/jpeg, image/png, image/gif, image/webp, image/svg+xml
- Max file size: 10MB
- File name sanitization (UUID-based)
- Virus scanning via ClamAV (optional)
- Stored outside web root

### 5. Session Management

- HTTP-only cookies for refresh tokens
- SameSite=Strict cookie policy
- Session invalidation on password change
- Force logout all devices option
- Device fingerprinting for anomaly detection

### 6. Audit Logging

All admin actions are logged:
| Field | Description |
|-------|-------------|
| `userId` | Who performed the action |
| `action` | What was done (user.suspend, order.refund) |
| `entity` | Target entity type |
| `entityId` | Target entity ID |
| `details` | JSON payload with changes |
| `ipAddress` | Source IP |
| `userAgent` | Client user agent |
| `createdAt` | Timestamp |

### 7. Compliance

#### GDPR
- Data export endpoint for user data
- Account deletion with full data removal
- Cookie consent banner
- Privacy policy and terms of service

#### PCI-DSS (Payment Card Industry)
- No card data stored on our servers
- Stripe handles all payment processing
- PCI-compliant via Stripe integration

### 8. Incident Response

1. **Detection**: Automated monitoring + user reports
2. **Containment**: Suspend affected accounts, revoke tokens
3. **Investigation**: Audit log analysis
4. **Remediation**: Patch vulnerability
5. **Notification**: Affected users notified within 72 hours
6. **Post-mortem**: Root cause analysis documented

### 9. Backup & Recovery

- Automated DB backups every 6 hours
- 30-day retention
- Encrypted backup storage
- Recovery tested quarterly
- Disaster recovery plan documented
