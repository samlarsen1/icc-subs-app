# icc-subs-app

Subs app: Expo / React Native for iOS, Android and web, for Ickleford Cricket Club's payments
system. The plan, standards and screen mockups are in
[icc-subs-hq](https://github.com/samlarsen1/icc-subs-hq).

Status: web test version. Auth0 sign-in is real. With `EXPO_PUBLIC_API_URL` set, everything comes
from the Subs API: accounts, children, sessions, card and bank payments through Stripe Checkout and cash
marked by coaches. Without it, the app runs on sample data kept in the browser
(`src/api/demo-api.ts`). Sign-in on iOS and Android is not built yet.

## Getting started

```sh
nvm use                # Node 24
npm ci
pre-commit install     # needs pre-commit 3.2 or later
npm run web            # run in the browser
```

Sign-in needs the three Auth0 settings listed in `.env.example`. The app names any that are
missing. To use the real API, run it first: see the `icc-subs-api` README.

## Building

| Platform | How | Where it runs |
|---|---|---|
| Web | `npm run build:web` | CI on every push, output in `dist/` |
| iOS | `eas build --platform ios` | Expo's cloud, via the `release-native` workflow |
| Android | `eas build --platform android` | Expo's cloud, via the `release-native` workflow |

## Deploying the web app

`.github/workflows/deploy.yml` updates the test site whenever `main` changes, or by hand from the
Actions tab. It serves `dist/` from Cloudflare, creates the hostname if needed, then checks the
site answers. `icc-subs-api` adds itself to the same hostname under `/api`.

The deploy first waits up to 12 minutes for the live API to meet the contract version this app was
built from, so the two repos can be merged in any order. If it never does, nothing is deployed. For
the first deploy to a new hostname there is no API yet: run it by hand and tick **First deploy**.

Settings go in this repo's `staging` environment on GitHub (**Settings > Environments**): the
variable `SITE_HOST`, and the secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and the three
`EXPO_PUBLIC_AUTH0_` settings in `.env.example`. `scripts/set-staging-secrets.sh` in `icc-subs-hq`
sets the secrets from your shell.

In Auth0, the application must also allow the site: `https://<SITE_HOST>/callback` as a callback
URL, and `https://<SITE_HOST>` as a logout URL and web origin.

See `CLAUDE.md` for layout and rules.
