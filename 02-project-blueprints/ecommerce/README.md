# Ecommerce Blueprint

Treat price, inventory, tax, payment and order state as backend-authoritative. Plan accessible product discovery and selection, cart recovery, checkout failure handling, consent-aware analytics, returns and order support.

For a public, indexable storefront that benefits from server rendering and product metadata, evaluate Next.js 16.5.x under [ADR-0003](../../03-architecture-decisions/0003-frontend-nextjs.md). For a separate authenticated operations/admin workspace, use React + Vite under [ADR-0002](../../03-architecture-decisions/0002-frontend-architecture.md), unless the requirements justify a shared Next.js application. Payment, backend, database and hosting choices remain separate decisions.