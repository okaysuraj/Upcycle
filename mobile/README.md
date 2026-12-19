# Upcycle Mobile App

Cross-platform mobile and web client built with **Expo SDK 58.0.7**, **React Native 0.88.2**, **Expo Router 58**, **NativeWind 4.2**, **React Native Reanimated 4.7**, **Firebase JS SDK 13.5**, and **TypeScript**.

See [DESIGN.md](./DESIGN.md) for visual, motion, and accessibility design details.

## Directory Layout

```text
mobile/
├── app/              # Expo Router routes: (auth), (student), (staff), (admin), (vendor), user, features/[feature]
├── assets/           # App icons, splash screen, Jakarta fonts
├── components/       # FeatureScreen, OverviewContent, WorkspaceShell, AuthScreen, BinScanner,
│                     # ProfilePhoto, AssetField, CollectionField, Sheet, ui, features/
├── config/           # firebase.ts
├── constants/        # design.ts (light/dark palettes, typography, spacing)
├── context/          # AuthContext.tsx, ThemeContext.tsx
├── lib/              # Feature catalog (features/*.json), client helpers (*.mjs), TS declarations (*.d.mts)
├── utils/            # api.ts, exportRecords.ts
├── app.json          # Expo config (slug/scheme: upcycle-mobile)
├── metro.config.js   # Metro + NativeWind config
└── tsconfig.json     # Strict TypeScript config
```

## Environment Variables

Copy `.env.example` to `.env`:

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | HTTPS backend API URL including `/api` (required for release builds; defaults to `http://<expo-host>:5000/api` in dev) |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | Firebase web API key |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `EXPO_PUBLIC_FIREBASE_APP_ID` | Firebase app ID |

## Scripts

```bash
npm install        # Install dependencies
npm start          # Start Expo dev server
npm run android    # Open on Android emulator/device
npm run ios        # Open on iOS simulator/device
npm run web        # Open web preview via Expo
npm run typecheck  # Run TypeScript check (tsc --noEmit)
```

## Release Validation

```bash
npm run typecheck
npx expo export --platform all
```

> Native device review is still recommended for final verification of gestures, keyboard avoidance, camera QR scanning, document picking, and system accessibility settings (reduced motion, reduced transparency, increased contrast).

## Notes on Pinned Versions

- **Expo SDK:** Pinned to `58.0.7` with stable `react-native@0.88.2` (required by `react-native-reanimated@4.7.1` peer constraints).
- **NativeWind:** Uses stable `nativewind@4.2.7` with `tailwindcss@3.4.19` (`nativewind@5.x` is still a release candidate).
