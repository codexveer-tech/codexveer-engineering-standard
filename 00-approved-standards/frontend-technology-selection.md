# Frontend Technology Selection

| Product requirement | Default choice | Reason |
|---|---|---|
| Internal business application | React + Vite | Client-driven authenticated workflow |
| CRM / ERP | React + Vite | Dense interaction and operational workspace |
| Admin panel | React + Vite | Application-oriented interface |
| SaaS product | React + Vite by default | Rich client-side workflows; assess public pages separately |
| Public SEO-focused website | Next.js 16.5.x | App Router, server rendering and metadata |
| Content-heavy public platform | Next.js 16.5.x | Server rendering and content composition |
| Public site + staff workspace | Separate Next.js and Vite apps, or Next.js if shared requirements justify it | Choose deployment and rendering boundaries deliberately |
| AI dashboard | React + Vite | Interactive application and streaming UI |
| SSR-required application | Next.js 16.5.x | Framework rendering requirements |

## Kickoff questions

1. Is the main experience public/indexable content or a logged-in application?
2. Do users need server-rendered first paint, dynamic metadata or crawlable pages?
3. Does the product require server components or integrated server capabilities?
4. Is the application primarily interactive after authentication?
5. Would separate public and staff applications reduce coupling?
6. Are deployment, security and operational boundaries clear?

React + Vite is the default, not a rule to ignore requirements. Next.js is the secondary React framework when requirements justify it. Do not choose a framework solely because it is popular.

Implementation authority: [ADR-0002 — React + Vite Frontend Architecture](../03-architecture-decisions/0002-frontend-architecture.md) and [ADR-0003 — Next.js Frontend Architecture](../03-architecture-decisions/0003-frontend-nextjs.md). Next.js target: 16.5.x (Active LTS).