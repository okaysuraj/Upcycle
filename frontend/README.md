# Upcycle Web Frontend

Browser client for Upcycle with full 1:1 feature and design parity with the mobile app. Built with **React 19.3**, **Vite 8.4**, **React Router 7.18**, **Tailwind CSS 4.3**, and **Firebase JS SDK 13.5**.

## Directory Layout

```text
frontend/
├── public/           # Static assets, fonts, favicon, SPA _redirects
├── src/
│   ├── components/   # FeatureScreen, OverviewContent, AuthScreen, BinScanner, ProfilePhoto,
│   │                 # AssetField, CollectionField, ErrorBoundary, ProtectedRoute, ui/, features/
│   ├── config/       # firebase.js
│   ├── context/      # AuthContext.jsx, ThemeContext.jsx
│   ├── layouts/      # AuthLayout.jsx, WorkspaceLayout.jsx
│   ├── lib/          # Feature catalog (features/*.json) & shared client helpers (*.mjs)
│   ├── pages/        # LandingPage.jsx, auth/KycVerification.jsx
│   ├── utils/        # authFetch.js
│   ├── App.jsx       # Route tree
│   └── routes.js     # Auth and feature URL aliases
├── netlify.toml      # SPA hosting config
└── vite.config.js    # Vite dev server & /api proxy
```

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Backend API URL including `/api` (leave empty in production when `/api` is reverse-proxied on the same origin; defaults to `http://localhost:5000/api` in dev) |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server on http://localhost:5173
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production dist/ bundle locally
npm run lint     # Run ESLint 10 across the source tree
```

## Web / Mobile Parity Highlights

- **Shared feature catalog:** All 54 workspace features render through `FeatureScreen` and `/features/:feature`, plus dedicated role and legacy aliases in `src/routes.js`.
- **Overview dashboard:** `OverviewContent.jsx` mirrors the mobile overview (campus footprint hero, role-aware quick shortcuts, points balance, energy/water cards, community/events/learning links, unread notifications).
- **Rich record values:** `RecordValues.jsx` formats ISO timestamps, renders inline image previews for attachment URLs, and displays clickable link lists for URL arrays.
- **Profile & KYC:** `ProfilePhoto.jsx` previews the current photo/avatar and uploads to `/upload/profile-pic`; `KycVerification.jsx` handles multi-document vendor verification.
- **Exports:** CSV, JSON, and printable HTML/PDF exports via `src/lib/reports.mjs`.
- **QR Scanner:** Uses the browser `BarcodeDetector` API with manual bin ID lookup and dropdown fallback.
