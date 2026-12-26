# Unbound

A private, local-first habit-quitting tracker built with React, TypeScript, Vite, and Tailwind CSS. There is no backend, account, analytics, or remote database. Your profile and attempt history live in this browser's LocalStorage.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run checks with:

```bash
npm test
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Create a GitHub repository (for example, `unbound`) and push this project to its `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or run **Actions → Deploy Unbound to GitHub Pages → Run workflow**). The workflow builds the app and publishes `dist` automatically.
5. After the first successful deployment, GitHub shows the published URL under Settings → Pages. For a project repository it will normally be `https://<username>.github.io/<repository>/`.

The workflow sets Vite's base path to `/<repository>/`, so hashed assets and the service worker resolve correctly for project pages. If deploying to a user/organization root site (`<username>.github.io`), change the build environment's `VITE_BASE_PATH` in `.github/workflows/deploy.yml` to `/`.

## Data, privacy, and backups

- App data is stored under the `unbound.app-data.v1` LocalStorage key for the current site origin.
- No habit name, timestamps, or spending information is sent to a server. GitHub Pages only serves static app files.
- Export a JSON backup in Settings before clearing browser storage or moving to another browser/device.
- Import validates the full data structure and supported version before replacing the current profile.
- A service worker caches the app shell and same-origin static assets for subsequent offline visits. The first visit requires a connection.

## Behavior notes

- The live counter is derived from the saved start timestamp and current wall-clock time. It does not accumulate seconds in storage.
- Reset closes the current attempt and starts another one. Completed attempts are retained.
- Longest streak is calculated from the current attempt and every completed attempt.
- Savings are estimated proportionally: daily spend × elapsed milliseconds ÷ milliseconds per day.
- Editing the current start date changes the current attempt only; completed history remains unchanged.
- “Delete all app data” removes the profile from this browser. It is separate from resetting a streak.
