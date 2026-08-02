# Auth0 Integration — Implementation Log

## High-level steps

1. Ran the Auth0 MCP **onboarding** tool to create an Auth0 SPA application and save credentials to `.env`.
2. Ran the Auth0 MCP **quickstart guide** tool to configure callback/logout/web-origin URLs on the Auth0 application and fetch the React integration recipe.
3. Installed the `@auth0/auth0-react` SDK.
4. Added an `Auth0Provider` wrapper (with react-router-aware redirect handling) and mounted it at the app root.
5. Replaced the mock, `localStorage`-based `AuthContext` with a thin adapter over the Auth0 SDK, keeping the existing `useAuth()` interface so downstream components needed no changes.
6. Replaced the username/password form on the login page with a button that triggers Auth0 Universal Login.
7. Verified the build and did a live redirect smoke test (Playwright) confirming `/login` redirects to the correct Auth0 tenant/client/callback.

## Detailed changes by file

### Auth0 Dashboard (via MCP, no local file)
- Created SPA application **"fastclaim-underwriting-ui"** on tenant `dev-w3ia64tyg7ng0p3q.us.auth0.com`.
- Set Allowed Callback URLs / Logout URLs to `http://localhost:5173/`, Allowed Web Origins to `http://localhost:5173`.
- Enabled `skip_non_verifiable_callback_uri_confirmation_prompt` (required since `localhost` is a non-verifiable callback URI).

### `.env` (new, gitignored — not committed)
- Written by the MCP onboarding tool with `VITE_AUTH0_DOMAIN` and `VITE_AUTH0_CLIENT_ID`.

### `package.json` / `package-lock.json` (edited)
- Added dependency `@auth0/auth0-react@2.x`.

### `src/auth/Auth0ProviderWithNavigate.jsx` (new)
- Wraps `Auth0Provider` from `@auth0/auth0-react`, reading `domain`/`clientId` from the Vite env vars.
- Sets `authorizationParams.redirect_uri` to `window.location.origin`.
- Implements `onRedirectCallback` using `useNavigate()` so that after Auth0 redirects back, the app lands on `appState.returnTo` (defaulting to `/dashboard`) via react-router instead of a full page reload.

### `src/main.jsx` (edited)
- Wraps `<App />` with `<Auth0ProviderWithNavigate>`, itself inside `<BrowserRouter>` (required, since the provider calls `useNavigate`).

### `src/context/AuthContext.jsx` (rewritten)
- Dropped the old `AuthProvider` that stored a fake session in `localStorage` and called `src/api/authApi.js`.
- `AuthProvider` now wraps `useAuth0()` and exposes the **same shape** consumers already used — `user`, `isAuthenticated`, `isInitializing`, `login`, `logout` — so `ProtectedRoute.jsx`, `NavBar.jsx`, and `DashboardPage.jsx` needed no changes.
- `login(returnTo)` calls `loginWithRedirect({ appState: { returnTo } })`.
- `logout()` calls Auth0's `logout({ logoutParams: { returnTo: window.location.origin } })`.

### `src/pages/LoginPage.jsx` (rewritten)
- Removed the local username/password form and its validation/submit handling.
- Replaced with a single "Log In" button that calls `login()` from `useAuth()`, passing through the originally requested route (`location.state?.from?.pathname`) so `Auth0ProviderWithNavigate` can return the user there after authentication.

### `src/components/layout/ProtectedRoute.jsx` (no change)
- Already depended only on `isAuthenticated` / `isInitializing` from `useAuth()`, which the new adapter still provides.

### `src/components/layout/NavBar.jsx`, `src/pages/DashboardPage.jsx` (no change)
- Continue to read `user`/`isAuthenticated`/`logout` from `useAuth()` unchanged; `user.name` is now sourced from the Auth0 profile instead of the mock directory.

### Left in place but now unused (not deleted — had uncommitted local edits)
- `src/api/authApi.js` — the old `DEMO_USERS` mock login, no longer imported anywhere.
- `validateLoginForm` in `src/utils/validators.js` — no longer called now that the login form is gone.

## Verification performed
1. `npm run build` — compiles cleanly.
2. Started the Vite dev server on port 5173 (matching the configured Auth0 callback URL).
3. Playwright: loaded `/login`, clicked "Log In", confirmed the browser navigated to
   `https://dev-w3ia64tyg7ng0p3q.us.auth0.com/authorize?client_id=wrZdLJgrIaTpNdT6ljO6CgXM8vp6tZO0&...&redirect_uri=http%3A%2F%2Flocalhost%3A5173...`
   with no console/page errors.

## Not implemented (out of scope for this pass)
- Role-based authorization (Auth0 Roles/Actions, custom claims, a `RequireRole` guard).
- Attaching Auth0 access tokens to backend API calls (`src/api/claimsApi.js`, `src/context/ClaimsContext.jsx`).
- An `.env.example` entry for the new Auth0 vars.