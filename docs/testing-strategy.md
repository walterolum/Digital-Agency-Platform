# Testing Strategy
## Digital Agency Platform

### Test Pyramid

```
        ╱╲
       ╱ E2E ╲
      ╱────────╲
     ╱ Integration ╲
    ╱────────────────╲
   ╱   Unit Tests      ╲
  ╱──────────────────────╲
 ╱   Static Analysis      ╲
╱──────────────────────────╲
```

### 1. Static Analysis
- **ESLint**: Code quality and style
- **TypeScript**: Type checking (`tsc --noEmit`)
- **Prettier**: Code formatting
- Run on: Every commit and PR

### 2. Unit Tests (Vitest)

**Backend:**
- Service layer tests (auth, users, products)
- Utility function tests
- Validation schema tests
- Middleware tests (auth, validation)

**Frontend:**
- Component render tests
- Store logic tests (Zustand)
- Hook tests
- Utility function tests

**Coverage Target**: 80%+

### 3. Integration Tests

**API Tests:**
- `supertest` for Express route testing
- Test database (separate PostgreSQL instance)
- Auth flow (register → login → refresh → protected routes)
- CRUD operations for all entities
- Payment flow simulation

**Frontend:**
- React Testing Library for component integration
- API mocking (MSW - Mock Service Worker)
- Form submission flows
- Error state handling

### 4. E2E Tests (Playwright)

**Critical User Flows:**
1. User registration and email verification
2. Login and session persistence
3. Generator selection and canvas editing
4. Product save and retrieval
5. Export to PDF/PNG
6. Subscription purchase flow
7. Admin user management

### 5. Performance Tests

- **Load Testing**: k6 scripts for concurrent user simulation
  - Target: 10,000 concurrent users
  - Threshold: p95 < 200ms API response
- **Stress Testing**: Identify breaking points
- **Endurance Testing**: 24-hour run for memory leaks
- **Spike Testing**: Sudden traffic increase

### 6. Security Tests

- **SAST**: Static Application Security Testing (SonarQube)
- **DAST**: Dynamic Application Security Testing (OWASP ZAP)
- **Dependency Scanning**: `npm audit`, Snyk
- **Container Scanning**: Trivy for Docker images

### 7. Test Commands

```bash
# Run all tests
npm test

# Backend tests only
npm run test -w packages/backend

# Frontend tests only
npm run test -w packages/frontend

# E2E tests
npx playwright test

# Type checking
npm run typecheck

# Linting
npm run lint
```

### 8. CI/CD Integration

The CI pipeline (`.github/workflows/ci.yml`) runs:
1. Lint & Typecheck (fail fast)
2. Unit + Integration tests
3. Build verification
4. Security scan (weekly)

### 9. Test Data Strategy

- **Unit tests**: Generated mocks and fixtures
- **Integration tests**: Seed data scripts + test DB
- **E2E tests**: Isolated test accounts in staging environment
- Never use production data in tests
