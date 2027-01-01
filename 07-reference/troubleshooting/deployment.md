# Deployment Troubleshooting

Likely causes, worked out from the starter's configuration and accepted design. None comes from a recorded hosted incident yet.

| Symptom | Check |
|---|---|
| Platform says no open port | `HOST` is `0.0.0.0` and `PORT` matches |
| Backend exits at start | The log names the missing or default variable |
| Sign-in fails with a CSRF error | App and API share one origin; `/api/*` is forwarded; cookies arrive |
| API calls return the app's HTML | The `/api/*` rule comes before the `index.html` fallback |
| Deep link returns 404 | The static host has a fallback to `index.html` |
| Frontend calls `localhost` | `VITE_API_URL` was not set when it was built |
| Everyone is rate limited together | Proxy trust is not configured |
| First request takes a long time | A free backend or database was asleep |
| Migration step cannot find `drizzle-kit` | In the image, run `node dist/cli/migrate.js` |
| Migration fails with permission denied | It used the runtime role; set `MIGRATION_DATABASE_URL` |
| Too many database connections | Pool size times instances exceeds the limit |
