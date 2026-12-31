# 4. Authentication, Authorization and Tenancy

## Authentication

Authentication establishes a principal (human user, service identity or other actor). Decide the mechanism from the product's identity architecture; do not invent a password/JWT implementation inside an isolated service starter.

Verify token/session signature, issuer, audience, expiry and intended use. Define rotation, revocation, refresh, logout and service-to-service trust. A decoded token is not automatically a trustworthy authorization decision.

## Authorization

Authorization checks whether the principal may perform a specific action on a specific resource in the current context.

- Enforce permissions on every protected operation.
- Check object ownership and access, not just whether the user is logged in.
- Keep roles/scopes server-controlled.
- Deny by default when a decision cannot be made.
- Do not trust user IDs, tenant IDs, price or ownership passed in request bodies.
- Re-check authorization after loading the resource in the relevant tenant/security context.

## Multi-tenancy

For a multi-tenant product:
- derive tenant context from verified authentication or a trusted server-side mapping;
- scope every tenant-owned read and write;
- prevent IDOR/BOLA by checking both object and tenant authorization;
- include tenant context in cache keys and background jobs where relevant;
- test cross-tenant access explicitly;
- define support/admin access and audit requirements.

Database row-level security, schema-per-tenant and database-per-tenant are Database Engineering decisions. The backend must understand and enforce the resulting isolation contract.

## Cookies and browser clients

When browser authentication uses cookies, define Secure, HttpOnly and SameSite attributes, CSRF protection, origin checks and session rotation. CORS is not an authentication mechanism. Token storage and refresh behaviour must be consistent with the frontend and identity-provider architecture.

## Service identities

Give service-to-service callers distinct identities and least-privilege permissions. Avoid shared static tokens with no owner or rotation process. Log identity metadata safely without logging secrets.
