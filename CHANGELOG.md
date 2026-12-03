# Changelog

All notable changes to this project are documented in this file. The project uses [Semantic
Versioning](https://semver.org/).

## [Unreleased]

- The desktop viewer is loaded from its own address with a one-time ticket (`src` instead of `srcDoc`) and the iframe sandbox is `allow-scripts allow-downloads`, without `allow-same-origin`: the viewer page can no longer read this app's `localStorage` (login tokens). Needs the backend with `GET /viewer/page/<ticket>`.
- The role is read from the `scope` claim of the access token instead of a second `localStorage` key (`role`); older sessions' key is removed at the next login or logout.
- `QuotaPage.test.jsx` expected the old limits text; updated.
- Translations are JSON files (`src/locales/en.json`, `de.json`); English is bundled, German loads when it is first used (own 9.5 kB chunk). `i18n.js` went from 1424 to 38 lines; the keys are unchanged and a test checks both languages have the same keys.
- `SearchSelect` and `Combobox` are one component, `components/Select.jsx` (`multiple` for chips, `allowCustom` for free text with suggestions); the existing tests pass unchanged.
- `App.css` (1869 lines) is split into 11 files in `src/styles`, none over 300 lines; the built stylesheet is byte for byte identical. The check for unused classes found none: the classes it flagged are Bootstrap's or built from a variable (`error-state-${tone}`).
- Folders by feature: `src/features/{admin,user,auth,monitoring}` with their views, api, hooks and components (116 files moved, imports rewritten); shared UI in `components/{forms,layout,feedback,actions}`, HTTP clients in `api/http`. `src/architecture.test.js` checks that admin, user and auth do not import each other, that shared folders import no feature, and that no folder has more than 12 files.
- `views/dashboard/admin/permissions.jsx` (529 lines) is split into 10 files in `features/admin/views/permissions` (largest 102 lines) with a small reducer for the open dialog; 7 new tests for the page and the reducer.
- The session is reached through `auth/authProvider` only (`getAccessToken`, `getRole`, `login`, `logout`, `refresh`, ...; `setAuthProvider` swaps it, e.g. for Keycloak); `tokenManager` is the local implementation and a lint rule forbids importing it elsewhere.

- `src/api` (without the feature folders' own api files) and `src/auth` are TypeScript, with the types of the Java backend's DTOs in `api/types.ts`; `npm run typecheck` (`tsc --noEmit`, strict) runs in CI. The clients that unwrap the response body are typed as such (`DataClient`). The tests stay JavaScript.

- `useResource` (and with it `useDashboardData` and all 17 pages that load data) runs on TanStack Query (`@tanstack/react-query`, one shared client in `src/data/queryClient.js`, no provider needed). Same statuses and same `reload` behaviour: 7 new tests describe them and pass on the old and the new hook. Nothing is cached after a page is left and nothing refetches by itself, as before. `useMonitoring` stays as it is: it loads on demand when a button or an owner id asks for it and keeps its last result, which a mutation would drop.

## [2.0.0]

- **Breaking — backend URLs and client id** come from `REACT_APP_DAAS_API_URL`, `REACT_APP_AUTH_API_URL` and
  `REACT_APP_OAUTH_CLIENT_ID` instead of hard-coded hosts; hard-coded service credentials were removed.
- **Breaking — API calls:** logout goes to the auth service with the user's tokens, user enable/disable uses `PATCH`,
  and new accounts need a valid email and a strong password.
- Moved to Node 26, Vite 8 (was Create React App), Vitest 4 (was Jest), React 19, React Router 7, ESLint 10 and
  Font Awesome 7 as a webfont (main bundle ~700 kB → 265 kB).
- Rewrote the code: `src` went from 50,474 to 7,140 lines, lint warnings from 600 to 0, tests from 1 to 72.
- Added an API layer (`src/api/`) with one client per backend, token refresh and retry on `401`, and cancelled
  requests when leaving a page.
- Added the `X-Request-ID` header on every request, also in the frontend error logs.
- Added the "My resources" page (limits vs. usage) and the admin "System status" page.
- Added central routes with a role guard, lazy-loaded pages, an error boundary, a leveled logger and shared
  components, hooks and Yup schemas.
- Admin settings, monitoring, viewer and setup pages are generated from configuration instead of copy-pasted code;
  each form keeps its own values and results show all returned fields.
- Unknown URLs show "Not found", navigation no longer reloads the page, and banners hide after 2 s everywhere.
- The request alert is centered and says what was done and, on failure, why (the backend's reason and status code,
  e.g. "Only admins may change system objects (403)"); failures stay 6 s. DaaS requests ask for JSON so its errors
  carry that reason.
- On the user dashboard, Delete is disabled with a hint for system objects (owner 0) and their environments, which
  only admins may delete.
- Added CI (lint, tests, build, audit, secret and image scans, push to GHCR), a manual deploy workflow, Dependabot and
  Prettier; the Dockerfile uses `npm ci` and pinned Node and nginx images.
- Fixed: the session (refresh token stored as `Bearer …`, logout on network errors).
- Fixed: stopping an environment always failed, "My files" did not refresh, shared items showed as own, and search
  could not widen its results.
- Fixed: viewer resize and scale values the backend does not accept, and Docker image create sending the wrong Ceph
  flags.
- Fixed: 307 placeholder error texts under every field, raw translation keys, "Get app/file" and admin task list
  showing no result, and monitoring showing file fields for tasks.
- Fixed: the loading spinner never appeared, the header called the API on the login page, and pages updated state
  after being left.
- Fixed: `docker-compose.prod.yml` mapped the wrong port.
- Removed dead views and routes, three admin actions whose endpoints do not exist, ~1,300 commented-out blocks, ~280
  unused imports and variables, unused localStorage keys and `console.log` calls.
- Removed `react-scripts`, `react-router-dom`, `yarn.lock`, ~15 MB of unused images and fonts, and CORS headers sent
  on requests.
