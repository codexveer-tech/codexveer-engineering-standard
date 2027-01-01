# API Troubleshooting

| What you see | Likely cause | What to do |
|---|---|---|
| `404 ROUTE_NOT_FOUND` | Missing `/api/v1` | Check the base address |
| `400 REQUEST_VALIDATION_FAILED` | Body does not match the schema | Compare with `openapi.json` |
| Browser reports a CORS error | Origin not on the allowlist | Add the exact origin to `CORS_ORIGINS` |
| `401` on a route that worked before | Route now needs sign-in, or session ended | Sign in again |
| Contract test fails | Code and `openapi.json` differ | `pnpm openapi:generate`, then review |
