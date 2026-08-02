# Deploying to Netlify via GitHub Actions

## High-level steps

1. Create a Netlify site (no Git connection needed — GitHub Actions will push builds to it).
2. Grab Netlify credentials (auth token + site ID) and store them, plus the app's build-time env vars, as GitHub Actions secrets.
3. Add a Netlify SPA fallback redirect so react-router deep links don't 404.
4. Add a `netlify.toml` describing the build.
5. Add a GitHub Actions workflow that installs deps, builds, and deploys `dist/` to Netlify on every push to `main` (and optionally posts deploy previews on PRs).
6. Update the Auth0 application's allowed URLs to include the production Netlify domain.
7. Push and verify the deploy.

## Detailed steps

### 1. Create the Netlify site
- `npx netlify-cli login` (or use the Netlify dashboard).
- `npx netlify-cli sites:create` — creates an empty site, not linked to Git (deploys will come from CI, not Netlify's own GitHub integration).
- Note the generated **Site ID** (also visible later under Site settings → General → Site details).

### 2. Generate a Netlify auth token
- Netlify dashboard → User settings → Applications → **New access token**.
- This is a personal token scoped to your account; CI uses it to authenticate deploys.

### 3. Add GitHub repository secrets
Repo → Settings → Secrets and variables → Actions → New repository secret:
- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID`
- `VITE_AUTH0_DOMAIN` — same value as local `.env` (from the Auth0 app created in [[auth0.md]])
- `VITE_AUTH0_CLIENT_ID` — same value as local `.env`
- `VITE_API_BASE_URL` — only if the backend has a deployed URL; omit to keep the `/api/v1` relative default

These get injected as build-time env vars in the workflow, since Vite inlines `VITE_*` vars at build time, not runtime.

### 4. `public/_redirects` (new file)
This app uses `BrowserRouter`, so a hard refresh or deep link on e.g. `/dashboard` must be served `index.html` by Netlify instead of 404ing:
```
/*  /index.html  200
```
Vite copies everything in `public/` to the root of `dist/` unchanged, which is where Netlify expects `_redirects`.

### 5. `netlify.toml` (new file, repo root)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```
(The `[[redirects]]` block is redundant with `public/_redirects` — keeping both is fine; either alone is sufficient.)

### 6. `.github/workflows/deploy.yml` (new file)
```yaml
name: Deploy to Netlify

on:
  push:
    branches: [main]
  pull_request:

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      statuses: write
      pull-requests: write
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - run: npm ci
      - run: npm run lint
      - run: npm run build
        env:
          VITE_AUTH0_DOMAIN: ${{ secrets.VITE_AUTH0_DOMAIN }}
          VITE_AUTH0_CLIENT_ID: ${{ secrets.VITE_AUTH0_CLIENT_ID }}
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}

      - uses: nwtgck/actions-netlify@v3
        with:
          publish-dir: dist
          production-branch: main
          production-deploy: ${{ github.ref == 'refs/heads/main' }}
          github-token: ${{ secrets.GITHUB_TOKEN }}
          deploy-message: "Deploy from GitHub Actions: ${{ github.sha }}"
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```
- Push to `main` → production deploy.
- Pull requests → deploy preview, with a status comment on the PR (via `nwtgck/actions-netlify`'s built-in GitHub integration).

### 7. Update the Auth0 application's allowed URLs
The Auth0 app created for this project currently only allows `http://localhost:5173`. Once the Netlify production URL is known (e.g. `https://fastclaim-uw.netlify.app`), add it to:
- Allowed Callback URLs
- Allowed Logout URLs
- Allowed Web Origins

via the Auth0 dashboard or the `auth0_update_application` MCP tool — otherwise login/logout redirects will fail with a "Callback URL mismatch" error in production.

### 8. Push and verify
- Push to `main`, watch the workflow run in the Actions tab.
- Confirm the `actions-netlify` step logs the deployed URL.
- Open the deployed site, confirm the landing page loads, `/login` redirects to Auth0, and a direct deep link (e.g. `/dashboard`) doesn't 404.

## Files this introduces
- New: `public/_redirects`, `netlify.toml`, `.github/workflows/deploy.yml`
- GitHub repo secrets: `NETLIFY_AUTH_TOKEN`, `NETLIFY_SITE_ID`, `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`, (optional) `VITE_API_BASE_URL`
- External: Netlify site (no Git link), updated Auth0 application allowed URLs

## Implementation status
- Netlify site created: `fastclaim-uw` (Site ID `c243530c-5697-4fd1-aa8e-354d1f55b224`), production URL `https://fastclaim-uw.netlify.app`. Not linked to Git — deploys come only from the GitHub Actions workflow. (Originally named `fastclaim-underwriting-ui`; renamed via `netlify api updateSite` — `fastclaim.netlify.app` was already taken by an unrelated site.)
- `NETLIFY_AUTH_TOKEN` reused the token from the local `netlify login` CLI session rather than a separately generated dashboard PAT; functionally equivalent, but worth rotating to a dedicated token later if preferred.
- All four GitHub repo secrets set (`VITE_API_BASE_URL` was left unset — no deployed backend yet, so the app falls back to its relative `/api/v1` default).
- Auth0 application's callbacks/logout URLs/web origins updated to include the production domain alongside `localhost:5173`.
- First deploy via the workflow succeeded (Netlify confirmed `state: success`), but the live site currently returns **401 with a Netlify "Login Redirect" / Edge Access gate** — caused by the Netlify account's email not being verified yet (`confirmed_at: null` via the Netlify API). Confirming the verification email Netlify sent should lift this; no redeploy needed once that's done.
- Added `permissions: { contents: read, statuses: write, pull-requests: write }` to the workflow after the first run hit a 403 posting a GitHub commit status with the default `GITHUB_TOKEN` scope (cosmetic only — the deploy itself succeeded either way).