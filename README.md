# Upcycle

Upcycle is a campus sustainability and circular-economy platform with 1:1 feature parity across web and mobile, backed by a single Node.js, Express, Prisma, and PostgreSQL (Neon) API.

Students, volunteers, vendors, staff, and administrators share one catalog of 54 features—covering waste logging, smart bins and QR scanning, collection dispatches, energy/water/carbon tracking, ESG reports, marketplace listings and RFPs, campus events, organizations, learning hub, rewards, KYC document review, notifications, and platform administration.

## Repository Structure

Each application is self-contained with its own `package.json`, dependencies, and copy of the feature catalog:

```text
Upcycle/
├── backend/    # Node.js + Express 5 + Prisma 7 API (feature catalog in backend/features/)
├── frontend/   # Vite 8 + React 19 + Tailwind CSS 4 web app (helpers/catalog in frontend/src/lib/)
└── mobile/     # Expo SDK 58 + React Native 0.88 + TypeScript app (helpers/catalog in mobile/lib/)
```

> **Catalog sync note:** Because there is no top-level `shared/` folder, any change to the 9 domain JSON files or client helpers must be applied identically to `backend/features/`, `frontend/src/lib/`, and `mobile/lib/`.

## Technology Stack

| Layer | Key Technologies |
| --- | --- |
| **Database** | PostgreSQL (Neon cloud database supported natively with pooled + direct URLs) |
| **Backend API** | Node.js >= 24, Express 5.3, Prisma 7.10 (`@prisma/adapter-pg`), Firebase Admin 14.7, Cloudinary 2.12, Helmet 9, express-rate-limit 8.7 |
| **Web Frontend** | React 19.3, Vite 8.4, React Router 7.18, Tailwind CSS 4.3, Firebase JS SDK 13.5, ESLint 10 |
| **Mobile App** | Expo SDK 58.0.7, React Native 0.88.2, Expo Router 58, NativeWind 4.2, React Native Reanimated 4.7, Firebase JS SDK 13.5, TypeScript |

## Quick Start (Local Development with Neon)

No Docker is required. Connect directly to a cloud [Neon](https://neon.tech) PostgreSQL database.

### 1. Backend API

```bash
cd backend
cp .env.example .env
# Set DATABASE_URL (Neon pooled URL) and DIRECT_DATABASE_URL (Neon unpooled URL),
# plus Firebase Admin and Cloudinary credentials.
npm install
npx prisma generate
npm run db:deploy
npm run dev
```

API health checks:
- `GET http://localhost:5000/api/live` — liveness check (no DB query)
- `GET http://localhost:5000/api/health` — readiness check (verifies PostgreSQL connectivity)

### 2. Web Frontend

```bash
cd frontend
cp .env.example .env
# Fill in VITE_FIREBASE_* variables (leave VITE_API_URL empty to use the Vite /api proxy
# or set it to http://localhost:5000/api).
npm install
npm run dev
```

Runs at `http://localhost:5173`.

### 3. Mobile App

```bash
cd mobile
cp .env.example .env
# Fill in EXPO_PUBLIC_FIREBASE_* variables. In dev, EXPO_PUBLIC_API_URL defaults to
# http://<expo-host>:5000/api; production builds require an HTTPS EXPO_PUBLIC_API_URL.
npm install
npm start
```

## Authentication & Security Model

- **Identity provider:** Firebase Authentication (email/password + verified email required before API access).
- **Database sync:** `POST /api/auth/register` creates the PostgreSQL profile after Firebase signup; `GET /api/auth/me` syncs the signed-in profile on load.
- **Role-based access control:** Enforced on both backend middleware (`requireRole`) and client feature catalog visibility (`permitted()`).
- **Uploads:** Validated server-side (JPEG, PNG, WebP, GIF, PDF up to 10 MB) and stored on Cloudinary.
- **Production fail-closed endpoints:** Features without an active third-party provider intentionally fail closed rather than simulating success:
  - `POST /api/payments/create-checkout-session` → `501` (online payments not configured)
  - `POST /api/marketplace/:id/buy` → `501` (payments/escrow not configured)
  - `GET /api/auth/2fa-secret` & `POST /api/auth/verify-2fa` → `501` (MFA provider not configured)
  - `POST /api/auth/quick-token` → `410` (email-only sign-in removed)

## Production Deployment Checklist

- [ ] Set `NODE_ENV=production` in `backend/.env` / hosting environment.
- [ ] Configure `DATABASE_URL` (pooled Neon URL) and `DIRECT_DATABASE_URL` (unpooled Neon URL).
- [ ] Run `npm run db:deploy` in `backend/` before starting the API server.
- [ ] Set `FRONTEND_URL` to comma-separated `https://` origins only (enforced by `validateEnvironment()`).
- [ ] Set `TRUST_PROXY_HOPS` to match the exact number of reverse proxies in front of Node.js.
- [ ] Configure `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, and `CLOUDINARY_*` secrets.
- [ ] Build the web app (`cd frontend && npm run build`) and deploy `frontend/dist/`.
- [ ] Set `EXPO_PUBLIC_API_URL` to your `https://.../api` endpoint before creating mobile release builds.
- [ ] Verify `npm run lint` and `npm run build` in `frontend/`, `npm run typecheck` in `mobile/`, and `npm run db:validate` in `backend/`.

## Per-App Documentation

- [Backend API README](./backend/README.md)
- [Web Frontend README](./frontend/README.md)
- [Mobile App README](./mobile/README.md)
- [Mobile Design Notes](./mobile/DESIGN.md)
