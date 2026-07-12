# API Documentation
## Digital Agency Platform v1

**Base URL**: `/api/v1`  
**Auth**: Bearer token in `Authorization` header

### Authentication

#### `POST /auth/register`
```json
// Request
{ "email": "user@example.com", "password": "Str0ng!Pass", "firstName": "John", "lastName": "Doe" }
// Response 201
{ "success": true, "data": { "user": {...}, "tokens": {...} } }
```

#### `POST /auth/login`
```json
// Request
{ "email": "user@example.com", "password": "Str0ng!Pass" }
// Response 200
{ "success": true, "data": { "user": {...}, "tokens": { "accessToken": "...", "refreshToken": "...", "expiresIn": 900 } } }
```

#### `POST /auth/refresh`
```json
// Request
{ "refreshToken": "..." }
// Response 200
{ "success": true, "data": { "accessToken": "...", "refreshToken": "...", "expiresIn": 900 } }
```

#### `POST /auth/logout`
```json
// Request
{ "refreshToken": "..." }
// Response 200
{ "success": true, "data": { "message": "Logged out successfully" } }
```

#### `GET /auth/me`
```json
// Response 200
{ "success": true, "data": { "id": "...", "email": "...", "role": "customer", "subscription": {...} } }
```

### Users

| Method | Path | Description |
|--------|------|-------------|
| GET | `/users/profile` | Get user profile |
| PUT | `/users/profile` | Update profile |
| PUT | `/users/password` | Change password |
| GET | `/users/products` | List user's products |
| GET | `/users/orders` | List user's orders |
| GET | `/users/notifications` | Get notifications |
| PUT | `/users/notifications/:id/read` | Mark notification read |

### Generators

| Method | Path | Description |
|--------|------|-------------|
| GET | `/generators` | List all generators |
| GET | `/generators/:key` | Get generator details |
| GET | `/generators/:key/templates` | Get templates |
| GET | `/generators/:key/fonts` | Available fonts |
| GET | `/generators/:key/colors` | Color palettes |

### Products

| Method | Path | Description |
|--------|------|-------------|
| GET | `/products` | List user's products |
| GET | `/products/:id` | Get product |
| POST | `/products` | Create product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| POST | `/products/:id/duplicate` | Duplicate product |

### AI

| Method | Path | Description |
|--------|------|-------------|
| POST | `/ai/generate` | Generate content |
| POST | `/ai/improve` | Improve/rewrite content |
| POST | `/ai/suggest-design` | Design suggestions |
| POST | `/ai/brand-suggestions` | Brand name/slogan ideas |

### Orders & Payments

| Method | Path | Description |
|--------|------|-------------|
| GET | `/orders` | List orders |
| POST | `/orders` | Create order |
| POST | `/payments/create-intent` | Create payment intent |
| POST | `/payments/confirm` | Confirm payment |
| GET | `/payments/methods` | Available payment methods |
| GET | `/payments/history` | Payment history |

### Subscriptions

| Method | Path | Description |
|--------|------|-------------|
| GET | `/subscriptions/plans` | Available plans |
| GET | `/subscriptions/current` | Current subscription |
| PUT | `/subscriptions/cancel` | Cancel at period end |
| PUT | `/subscriptions/change` | Change plan |

### Admin

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/dashboard` | Dashboard stats |
| GET | `/admin/users` | List all users |
| PATCH | `/admin/users/:id/status` | Update user status |
| GET | `/admin/orders` | List all orders |
| GET | `/admin/analytics` | Analytics data |
| GET | `/admin/settings` | Platform settings |
| PUT | `/admin/settings` | Update setting |
| GET | `/admin/audit-logs` | Audit trail |

### Error Responses

```json
// Validation Error (400)
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Validation failed", "details": { "email": ["Invalid email address"] } } }

// Auth Error (401)
{ "success": false, "error": { "code": "UNAUTHORIZED", "message": "Invalid or expired token" } }

// Forbidden (403)
{ "success": false, "error": { "code": "FORBIDDEN", "message": "Insufficient permissions" } }

// Not Found (404)
{ "success": false, "error": { "code": "NOT_FOUND", "message": "Resource not found" } }

// Rate Limited (429)
{ "success": false, "error": { "code": "RATE_LIMIT", "message": "Too many requests" } }
```
