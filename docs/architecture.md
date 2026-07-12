# System Architecture
## Digital Agency Platform

### Overall Architecture

The platform follows a **modular monolith** architecture with clear separation of concerns, designed to be split into microservices when scaling demands.

### Package Structure

```
digital-agency-platform/
├── packages/
│   ├── frontend/        # React SPA (Vite + TypeScript + TailwindCSS)
│   ├── backend/         # Express API (TypeScript + Prisma)
│   ├── shared/          # Common types, validation, constants
│   ├── generators/      # Template engine for each generator type
│   ├── ai/              # AI service layer abstraction
│   └── infrastructure/  # Docker, Nginx, DB init scripts
├── docs/                # All documentation
└── .github/             # CI/CD workflows
```

### Data Flow

1. **Client → CDN → Nginx → Frontend** (Static assets)
2. **Client → Nginx → Backend API** (Dynamic requests)
3. **Backend → PostgreSQL** (Persistent data)
4. **Backend → Redis** (Session cache, rate limiting, queues)
5. **Backend → AI Service** (Content generation)
6. **Backend → S3/Local** (File storage)

### Database Design

**Key Tables:**
- `users` - Core user data with role and status
- `refresh_tokens` - JWT refresh token rotation
- `subscriptions` - Plan subscriptions per user
- `generated_products` - Saved product designs
- `orders` - Purchase orders
- `payments` - Payment transactions
- `coupons` - Discount codes
- `notifications` - User notifications
- `audit_logs` - Security audit trail
- `settings` - Platform configuration

### Security Architecture

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Rate       │    │  JWT Auth   │    │  Role-Based │
│  Limiting   │ -> │  + Refresh  │ -> │  Access     │
│  (express)  │    │  Rotation   │    │  Control    │
└─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │
       v                  v                  v
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Input      │    │  SQL Inj.   │    │  XSS/CSRF   │
│  Validation │    │  Prevention │    │  Protection │
│  (Zod)      │    │  (Prisma)   │    │  (Helmet)   │
└─────────────┘    └─────────────┘    └─────────────┘
```

### Scalability Strategy

**Vertical**: Increase container resources  
**Horizontal**:  
- Stateless API servers behind load balancer  
- Database read replicas for query scaling  
- Redis cluster for distributed caching  
- CDN for static asset delivery  

### Monitoring & Observability

- Health check endpoint (`/api/v1/health`)
- Winston logging with structured JSON
- Audit logs for all admin operations
- Rate limiting with configurable thresholds
- Graceful shutdown handling
