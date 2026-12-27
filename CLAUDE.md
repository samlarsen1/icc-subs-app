# icc-subs-app

@AGENTS.md

The Subs app for Ickleford Cricket Club: one Expo codebase for iOS, Android and web.
Plan and standards: `../icc-subs-hq/PLAN.md`. Screen designs: `../icc-subs-hq/mockups/`.

## How each platform is built

- **Web**: `npm run build:web` writes a static site to `dist/`, deployed to Cloudflare.
- **iOS and Android**: built in Expo's cloud with EAS (`eas.json` profiles: development,
  preview, production). No Mac needed. The `release-native` workflow has one job per platform.
- `ios/` and `android/` are generated and never committed. Native settings go in `app.json`
  and config plugins.
- Platform-specific code uses file suffixes: `thing.ios.tsx`, `thing.android.tsx`,
  `thing.web.tsx`. Shared code has no suffix.
- Store listings live in `store/ios/` and `store/android/`.

## Commands

- `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`
- `npm run api:types` after the contract changes. The app's deploy then waits for an API that
  meets that version.
- `npx expo install <package>` to add a dependency (never plain `npm install <package>`)

## Rules

- TypeScript strict. No `any`.
- Money is whole pence, shown with `formatPence` from `src/lib/money.ts`. Never floats.
- Talk to the API only through the client generated from `icc-subs-contract`.
- No secrets in the app. Anything in an `EXPO_PUBLIC_` variable ships to every user.
- Never read or write `.env`. Never call live Stripe or Auth0 from tests.
- Public repo: test data and screenshots must use invented people and sessions. Real session
  dates, times and venues live only in the database.
