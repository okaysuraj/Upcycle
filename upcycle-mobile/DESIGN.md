# Upcycle mobile design

The mobile interface follows `.agents/skills/apple-design/SKILL.md` while retaining Upcycle’s green identity and existing feature catalog, permissions, and API flows.

- `constants/design.ts` owns the native palettes, system typography, and spacing. The web workspace’s shared theme is independent.
- `components/ui.tsx` provides touch controls, grouped rows, inputs, status messages, and translucent navigation. Controls respond on press and use interruptible, critically damped springs.
- `components/Sheet.tsx` provides keyboard-aware sheets with independent scrolling and persistent actions. Drag the handle to track position, release to project momentum, or grab the moving sheet to redirect it. Close buttons, backdrop taps, accessibility escape, and Android back are supported.
- `components/OverviewContent.tsx` presents the existing summary response. Missing values remain unavailable rather than becoming invented totals or progress percentages.
- `ThemeContext` observes reduced motion, reduced transparency, and increased contrast. Reduced motion replaces sheet movement with fades. Reduced transparency and increased contrast use solid navigation surfaces. Native text retains system font scaling.
- `ScreenStack` applies theme backgrounds and the reduced-motion preference to each navigation group.

`expo-blur` supplies the native iOS and web materials. Android retains a readable translucent backing without requiring experimental blur. `@expo/vector-icons/Ionicons` supplies one consistent icon family; decorative icons are hidden from assistive technology.

Run `npm run typecheck` and `npx expo export --platform all` from `upcycle-mobile` to validate types and the three platform bundles. Preview with `npm run web` or `npm run ios` / `npm run android` on a supported device. Native device review is still required for the final feel of gestures, keyboard avoidance, and system accessibility settings.
