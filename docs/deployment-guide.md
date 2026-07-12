# Deployment Guide
## Digital Agency Platform

### Prerequisites
- Docker 24+ and Docker Compose 2.20+
- Node.js 20+ (for local development)
- PostgreSQL 16 (optional, Docker provides one)
- Redis 7 (optional, Docker provides one)
- Domain name with DNS configured
- SSL certificate (Let's Encrypt / Cloudflare)

### Local Development

```bash
# 1. Clone and install
git clone <repo> digital-agency-platform
cd digital-agency-platform
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env with your settings

# 3. Start infrastructure
docker-compose up -d postgres redis

# 4. Run database migrations
npm run db:migrate

# 5. Seed sample data (optional)
npm run db:seed

# 6. Start development servers
npm run dev
# Frontend: http://localhost:5173
# Backend: http://localhost:4000
```

### Production Deployment

#### Option 1: Docker Compose (Single Server)

```bash
# Build and start all services
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Run migrations
docker exec da-backend npm run db:migrate
```

#### Option 2: Kubernetes (Production Scale)

1. Build images and push to registry
2. Deploy using Helm charts or Kustomize
3. Configure ingress with TLS termination

#### Option 3: Manual Deployment

**Backend:**
```bash
cd packages/backend
npm run build
pm2 start dist/index.js --name da-backend
```

**Frontend:**
```bash
cd packages/frontend
npm run build
# Serve dist/ with Nginx
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | 64-char random secret | Yes |
| `STRIPE_SECRET_KEY` | Stripe API key | Yes (for payments) |
| `OPENAI_API_KEY` | OpenAI API key | Yes (for AI) |
| `AWS_ACCESS_KEY_ID` | S3 access key | No (uses local) |
| `REDIS_URL` | Redis connection string | No (continues without) |

### CI/CD Pipeline

The `.github/workflows/ci.yml` workflow:
1. Lint & typecheck
2. Run tests
3. Build all packages
4. Build & push Docker images to GHCR
5. Auto-deploy to staging (main branch)

### Monitoring

- Health checks: `/api/v1/health`
- Logs: `docker-compose logs -f backend`
- Metrics: Prometheus + Grafana (optional)

### Backup Strategy

```bash
# Database backup
docker exec da-postgres pg_dump -U user digital_agency > backup_$(date +%Y%m%d).sql

# Automated via cron: every 6 hours
0 */6 * * * /usr/local/bin/backup-db.sh

# Restore
cat backup.sql | docker exec -i da-postgres psql -U user digital_agency
```
