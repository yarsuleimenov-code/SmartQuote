# Production Deployment

Status: CURRENT deployment and public-demo context. Owner: Engineering / Operations.

## Google Sheets Endpoint Protection

Frontend config lives in `js/config.js`.

Generate a production token and store it only in deployment settings:

```text
SHEETS_AUTH_TOKEN=<generated-secret-token>
```

The same value must be configured in Apps Script and in the Cloudflare Pages Function environment:

1. Open the Apps Script project.
2. Go to **Project Settings**.
3. Under **Script Properties**, add:
   - Property: `SHEETS_AUTH_TOKEN`
   - Value: the generated secret token
4. Save properties.
5. Replace Apps Script code with `google-apps-script.gs`.
6. Deploy a new Web App version.

Without this property, Google Sheets saves are rejected.

## Frontend Production Config

`js/config.js` controls:

- environment name;
- public app API endpoint;
- enabled/disabled state.

The frontend must call `/api/sheets/save`. Do not put the real Apps Script endpoint or token in browser JavaScript.

## Cloudflare Pages Environment Variables

Set these variables for the deployed Pages project:

```text
APPS_SCRIPT_ENDPOINT=<apps-script-web-app-url>
SHEETS_AUTH_TOKEN=<generated-secret-token>
ADMIN_AUTH_TOKEN=<generated-admin-login-token>
ADMIN_SESSION_SECRET=<generated-cookie-signing-secret>
```

Prototype write integrations are fail-closed. The Sheets proxy accepts writes only when both test-only flags are set server-side:

```text
SMARTQUOTE_ENVIRONMENT=test
ENABLE_TEST_SHEETS_WRITES=true
```

Do not set these flags for the default deployed prototype. The frontend does not contain the Apps Script endpoint or token. Browser-side Pricing Admin writes remain disabled in `js/config.js`; local prototype storage continues to work.

The test Apps Script project must use matching Script Properties. The quote/estimate writer requires `SMARTQUOTE_ENVIRONMENT=test` and `ENABLE_TEST_SHEETS_WRITES=true`. The separate Pricing Admin test script requires `SMARTQUOTE_ENVIRONMENT=test` and `ENABLE_TEST_PRICING_ADMIN_WRITES=true`. Missing properties deny writes.

## Public Demo Browser Baseline

- Root pages load pinned local Tailwind `3.4.17` CSS and Lucide `0.468.0`; no runtime UI script is loaded from a CDN.
- `_headers` enables HSTS, nosniff, frame denial, Referrer-Policy, Permissions-Policy and no-store HTML caching on Cloudflare Pages.
- CSP is intentionally `Report-Only` while legacy inline scripts remain. It excludes `unsafe-eval`; enforcement should be enabled only after inline scripts are moved to local files or nonces/hashes are introduced.
- The former fixed prototype badge was removed because it obscured page controls. Prototype/mock boundaries must be stated in the relevant page content without a global overlay.
- Rebuild static Tailwind CSS after adding new utility classes:

```powershell
pnpm dlx tailwindcss@3.4.17 -i assets/tailwind-input.css -o assets/vendor/tailwind-3.4.17.min.css --minify --content './*.html,./js/*.js,./sidebar.js'
```

The Pages Function at `functions/api/sheets/save.js` injects `SHEETS_AUTH_TOKEN` server-side before forwarding the request to Apps Script.

`ADMIN_AUTH_TOKEN` is the token entered on `admin-login.html`.
`ADMIN_SESSION_SECRET` signs the HttpOnly admin session cookie. Use a different random value from `ADMIN_AUTH_TOKEN`.

Admin-only HTML routes are protected by `functions/_middleware.js`. Basic users can still use calculator pages and generate customer estimate HTML/PDF documents.

## Recommended Next Security Step

For stronger business use:

```text
Frontend -> Cloudflare Pages Function -> Apps Script -> Google Sheets
```
