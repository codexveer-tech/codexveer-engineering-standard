# Security Troubleshooting

| What you see | Likely cause | What to do |
|---|---|---|
| `429 LOGIN_THROTTLED` | 10 attempts for that account in 15 minutes | Wait for `Retry-After`; check `auth.login.failed` rows |
| `429 RATE_LIMIT_EXCEEDED` for everyone | All visitors look like one address | Set `TRUST_PROXY` |
| `403 CSRF_VALIDATION_FAILED` | Token not fetched or not sent | Call `/auth/csrf`, send `X-CSRF-Token` |
| `403 FORBIDDEN` | Signed in, but the role is not allowed | Expected; change the role only if it should be |
| Signed out after refresh, `auth.session.reuse_detected` | A refresh token was sent twice | Use the single-flight helper; if unexplained, treat as theft and change the password |
| Browser blocks a script or request | Content security policy | Add the exact address to the policy |
| CI fails on "Review new dependencies" | A new dependency has a known high risk | Use a fixed version |

There is no password change screen yet; set a new password through the database or the first-user tool on a new account.
