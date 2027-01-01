# Database Troubleshooting

| What you see | Likely cause | What to do |
|---|---|---|
| Backend will not start, connection refused | PostgreSQL not running or wrong `DATABASE_URL` | Check both |
| `relation does not exist` | Migrations not run | `pnpm db:migrate`, or `pnpm release:migrate` in a release |
| `permission denied` | Running as `app_runtime` where `app_migrator` is needed, or the reverse | Use the role for the job |
| `function uuidv7() does not exist` | PostgreSQL older than 18 | Upgrade the server |
| Too many connections | Pool size times instances is over the limit | Lower `DB_POOL_MAX` |
