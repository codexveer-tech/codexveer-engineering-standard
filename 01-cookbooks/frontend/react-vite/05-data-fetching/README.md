# Data Fetching

Default: native fetch behind a typed feature API boundary, Zod runtime parsing where data is untrusted, TanStack Query for cache and lifecycle.

A feature API module should own endpoint paths and request/response types, pass AbortSignal through to fetch, map HTTP/network errors into predictable application errors, validate runtime payloads at trust boundaries, and keep transport concerns out of UI components.

Do not put API keys or secrets in browser code. The backend is the authority for access control and business rules.
