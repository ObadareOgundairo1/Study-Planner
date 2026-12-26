# Still Study Planner

A Vue 3 study planner with a Pomodoro timer, tasks, subjects, calendar, grades, and local backups.

## Build

```sh
npm ci
npm run build
```

The production site is generated in `dist/`. The included `docs/` folder is the GitHub Pages build.

## GitHub Pages

In the repository settings, open Pages and choose **Deploy from a branch**. Select the branch containing this project and the `/docs` folder. After rebuilding, copy the contents of `dist/` into `docs/` before pushing an update.

## Supabase

The production build uses the project URL and publishable key in `.env.production`. Cloud sync requires a signed-in session and a `planner_snapshots` table with `user_id`, `state`, and `updated_at` columns. The current interface does not include a sign-in flow, so the planner continues to use browser storage until a session is available.
