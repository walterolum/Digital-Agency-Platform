# Digital Agency Platform

A modern, scalable, AI-powered SaaS platform for creating professional digital assets. Generate business cards, CVs, invoices, flyers, logos, social media graphics, and 28+ other digital products from one dashboard.

## 🚀 Quick Start

```bash
# Prerequisites: Node.js 20+, Docker
git clone <repo> digital-agency-platform
cd digital-agency-platform
npm install
cp .env.example .env

# Start infrastructure (PostgreSQL + Redis)
docker-compose up -d postgres redis

# Run migrations & seed data
npm run db:migrate
npm run db:seed

# Start development
npm run dev
```

- **Frontend**: http://localhost:5173
- **API**: http://localhost:4000/api/v1

## 🏗️ Architecture

```
digital-agency-platform/
├── packages/
│   ├── frontend/          React 18 + Vite + TailwindCSS
│   ├── backend/           Express.js + Prisma + TypeScript
│   ├── shared/            Types, validation, constants
│   ├── generators/        Template engine
│   ├── ai/                AI service abstraction
│   └── infrastructure/    Docker, Nginx, DB scripts
└── docs/                  Full documentation
```

## ✨ Features

### 28+ Digital Asset Generators
Business Card, CV/Resume, Cover Letter, Company Profile, Invoice, Receipt, Quotation, Certificate, Letterhead, Flyer, Poster, Banner, Brochure, Menu, Logo, Brand Kit, Social Posts, Presentation, Portfolio, Landing Page, Website, Event Invitation, ID Card, QR Code, Email Signature, Business Proposal, Report

### AI-Powered
- Content generation (OpenAI/Anthropic)
- Layout & design suggestions
- Grammar correction & rewriting
- Translation (50+ languages)
- Brand name & slogan generation

### Business Features
- Subscription plans (Free to Enterprise)
- Stripe + Mobile Money payments
- Referral & affiliate system
- Coupons & discounts
- Order tracking & analytics

### Enterprise Security
- JWT with refresh token rotation
- Role-based access control (8 roles)
- Multi-factor authentication
- Audit logging
- Rate limiting & input validation

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, TailwindCSS, Zustand |
| Backend | Node.js 20, Express.js, TypeScript, Prisma |
| Database | PostgreSQL 16, Redis 7 |
| Auth | JWT, Passport.js, Speakeasy MFA |
| Payments | Stripe, Mobile Money |
| AI | OpenAI GPT-4, Anthropic Claude |
| Infrastructure | Docker, Nginx, GitHub Actions |

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [SRS](docs/SRS.md) | Software Requirements Specification |
| [Architecture](docs/architecture.md) | System architecture & data flow |
| [API Docs](docs/api-documentation.md) | Full API reference |
| [Deployment](docs/deployment-guide.md) | Production deployment guide |
| [Security](docs/security.md) | Security measures & compliance |
| [Testing](docs/testing-strategy.md) | Testing approach & coverage |
| [Business Model](docs/business-model.md) | Monetization & growth roadmap |

## 👥 User Roles

- **Customer** - Create & manage digital assets
- **Freelancer** - Share templates, message clients
- **Designer** - Publish templates to marketplace
- **Sales Agent** - Manage referrals & commissions
- **Team Manager** - Manage teams & projects
- **Organization** - Organization accounts with seats
- **Admin** - Platform management
- **Super Admin** - Full system access

## 🛡️ Security

- TLS 1.3 encryption in transit
- AES-256 encryption at rest
- bcrypt password hashing (cost 12)
- Rate limiting per endpoint
- SQL injection prevention (Prisma)
- XSS & CSRF protection (Helmet)
- File upload validation
- Comprehensive audit logging

## 📊 Testing

```bash
npm test              # All tests
npm run lint          # Code quality
npm run typecheck     # Type safety
npm run build         # Build verification
```

## 🐳 Deployment

```bash
# Production (Docker Compose)
docker-compose up -d

# Manual
cd packages/backend && npm run build && pm2 start dist/index.js
cd packages/frontend && npm run build  # Serve with Nginx
```

## 📈 Business Model

| Plan | Price | Best For |
|------|-------|----------|
| Free | $0 | Getting started |
| Starter | $12.99/mo | Freelancers |
| Professional | $24.99/mo | Professionals |
| Business | $49.99/mo | Teams & SMEs |
| Enterprise | $149.99/mo | Large organizations |

## 🗺️ Roadmap

- **Phase 1** (Months 1-2): MVP with 5 generators, auth, payments
- **Phase 2** (Months 3-4): 15+ generators, marketplace, affiliate system
- **Phase 3** (Months 5-6): All 28 generators, white-label, mobile app
- **Phase 4** (Year 2): API marketplace, team collaboration, AI automation

## 📄 License

MIT License - see [LICENSE](LICENSE)

## 🤝 Contributing

Contributions are welcome! Please read our [contributing guidelines](CONTRIBUTING.md).
