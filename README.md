# icc-subs-app

Subs app: Expo / React Native for iOS, Android and web, for Ickleford Cricket Club's payments
system. The plan, standards and screen mockups are in
[icc-subs-hq](https://github.com/samlarsen1/icc-subs-hq).

Status: scaffold. This is still Expo's starter template (its two demo screens), with linting,
formatting, type checking, tests, CI and build profiles wired up. No Subs screens yet.

## Getting started

```sh
nvm use                # Node 24
npm ci
pre-commit install     # needs pre-commit 3.2 or later
npm run web            # run in the browser
```

## Building

| Platform | How | Where it runs |
|---|---|---|
| Web | `npm run build:web` | CI on every push, output in `dist/` |
| iOS | `eas build --platform ios` | Expo's cloud, via the `release-native` workflow |
| Android | `eas build --platform android` | Expo's cloud, via the `release-native` workflow |

See `CLAUDE.md` for layout and rules.
