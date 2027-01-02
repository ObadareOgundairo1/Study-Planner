# Still Study Planner

A Vue 3 study planner with a Pomodoro timer, tasks, subjects, calendar, grades, and local backups.

## Build

```sh
npm ci
npm run build
```

The production site is generated in `dist/`. The `app/` entry is used by Vite and `src/` contains the Vue application.

## GitHub Pages

GitHub Pages serves the built `index.html` and `assets/` from the repository root. In **Settings → Pages**, select **Deploy from a branch**, `main`, and `/(root)`.

After changing the source, run `npm run pages` and commit the updated `index.html` and `assets/` alongside the source changes.

## Supabase

The production build uses the project URL and publishable key in `.env.production`. Cloud sync requires a signed-in session and a `planner_snapshots` table with `user_id`, `state`, and `updated_at` columns. The current interface does not include a sign-in flow, so the planner continues to use browser storage until a session is available.
