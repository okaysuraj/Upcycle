# Upcycle Backend API

REST API powering both the Upcycle web and mobile clients. Built with **Node.js (>= 24)**, **Express 5.3**, **Prisma 7.10** (`@prisma/adapter-pg`), **PostgreSQL (Neon)**, **Firebase Admin**, and **Cloudinary**.

## Directory Layout

```text
backend/
├── config/       # db.js (pg Pool + PrismaPg adapter), firebaseAdmin.js, cloudinary.js
├── features/     # Feature validation catalog (index.mjs + 9 domain JSON files)
├── middleware/   # auth.js, rbac.js, featureValidation.js, production.js
├── prisma/       # schema.prisma + SQL migrations
├── routes/       # 26 route modules registered in routes/index.js
├── utils/        # http helpers, publicUser serializer, assignmentEngine, storageStatus
├── prisma.config.ts
└── server.js     # Entry point, CORS, security middleware, health checks, graceful shutdown
```

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development` or `production` |
| `PORT` | No | Server port (defaults to `5000`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string (use your Neon **pooled** URL) |
| `DIRECT_DATABASE_URL` | Recommended | Unpooled PostgreSQL URL used by Prisma migrations (falls back to `DATABASE_URL`) |
| `FIREBASE_PROJECT_ID` | Production | Firebase Admin project ID |
| `FIREBASE_CLIENT_EMAIL` | Production | Firebase Admin service account email |
| `FIREBASE_PRIVATE_KEY` | Production | Firebase Admin service account private key |
| `FRONTEND_URL` | Production | Comma-separated allowed CORS origins (`https://` enforced in production) |
| `TRUST_PROXY_HOPS` | No | Exact number of trusted reverse proxy hops (integer >= 0, default `0`) |
| `CLOUDINARY_CLOUD_NAME` | Uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Uploads | Cloudinary API secret |

## Scripts

```bash
npm install        # Installs deps and runs postinstall (`prisma generate`)
npm run dev        # Starts API with nodemon on PORT (default 5000)
npm start          # Starts API in production mode (`node server.js`)
npm run db:validate  # Validates prisma/schema.prisma
npm run db:status    # Shows migration status against DIRECT_DATABASE_URL / DATABASE_URL
npm run db:deploy    # Applies pending Prisma migrations (run before deploying)
```

## Registered API Route Groups

All routes are registered in `routes/index.js` under `/api`:

- **Auth & Users:** `/api/auth`, `/api/users`
- **Operations & Campus:** `/api/campuses`, `/api/buildings`, `/api/waste`, `/api/recycling`, `/api/horticulture`, `/api/tasks`, `/api/resources`, `/api/fleet`, `/api/shifts`
- **Sustainability & Analytics:** `/api/records`, `/api/esg`, `/api/goals`, `/api/analytics`
- **Marketplace & Payments:** `/api/marketplace`, `/api/payments`
- **Community & Engagement:** `/api/community`, `/api/events`, `/api/education`, `/api/gamification`, `/api/notifications`
- **Platform & Media:** `/api/admin`, `/api/content`, `/api/support`, `/api/upload`
- **Health:** `GET /api/live` (liveness), `GET /api/health` (PostgreSQL connectivity check)

## Production Hardening

- **Headers & Limits:** Helmet 9 security headers, `X-Request-ID`, `Cache-Control: no-store`, `256kb` JSON payload limit, and `express-rate-limit` (300/min `/api`, 30/min mutating `/api/auth`, 20/min `/api/upload`).
- **Validation:** `middleware/featureValidation.js` validates incoming payloads against `features/index.mjs` before hitting route handlers.
- **Database Pool:** Bounded `pg.Pool` (`max: 10`, connection timeout `10s`, statement timeout `15s`, query timeout `20s`) with graceful shutdown on `SIGTERM`/`SIGINT`.
- **Prisma Version Note:** Pinned to **7.10.1** (latest production-stable release). Prisma `8.0.0-rc.x` is currently a release candidate and intentionally avoided for production.
