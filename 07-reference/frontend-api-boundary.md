# Frontend API Boundary Reference

This file is a navigation pointer, not a separate implementation standard.

For the current React + Vite API, authentication, CSRF, retry and response-handling contract, follow [ADR-0002](../03-architecture-decisions/0002-frontend-architecture.md) and the normative [Architecture Guide, §7–§8](../01-cookbooks/frontend/react-vite/Production-Ready%20React%20%2B%20Vite%20%2B%20TypeScript%20Architecture%20Guide.md).

The server side of this contract is indexed in the [backend API contract reference](backend-api-contract.md).

The API contract is defined by [ADR-0008](../03-architecture-decisions/0008-api-contract-openapi.md); the frontend auth table is frozen in ADR-0002 and ADR-0003. The `/api/v1/` version prefix lives in the base URL.

The backend remains responsible for authentication, authorization, business rules and durable persistence. Do not introduce a competing HTTP boundary or authentication contract in this reference page.
