# Codexveer Engineering Standard — Project Context

**Repository:** codexveer-tech/codexveer-engineering-standard  
**Owner:** @codexveer-tech  
**Context baseline:** 30 December 2026  
**Purpose:** make this repository sufficient for any developer or AI agent to continue without the original chat.

## Why this exists

Codexveer needs one durable engineering knowledge base that serves two purposes: (1) study and mastery for the owner, developers and interns, and (2) a repeatable company method for starting, building, testing, releasing and maintaining internal and client projects. We do not want a giant list of libraries. We want a small set of good defaults, explanations of why they are defaults, and evidence-based alternatives.

## What belongs here

This public, non-confidential repository contains approved standards, cookbooks, project blueprints, ADRs, learning resources, starter templates and a documentation portal. Never publish client-confidential data, credentials, private runbooks, production identifiers, personal data, incident details or commercial secrets. Keep those in access-controlled systems.

## Owner-approved frontend decisions

| Area | Approved decision | Reason / boundary |
|---|---|---|
| Primary frontend | React + Vite | Default for interactive authenticated apps, SaaS workspaces, dashboards, CRM/ERP and internal tools |
| Secondary React framework | Next.js | Use when SSR, public SEO, server components or integrated server framework capabilities justify it |
| TypeScript | Strict mode | Required for production |
| Package manager | pnpm | Company default |
| Folder architecture | Feature-first + FSD-style public boundaries + Clean Architecture inside complex features only | Find business capabilities together; prevent private cross-feature imports; isolate complex domain logic only where useful |
| Routing | React Router Data Mode | React + Vite SPA default; Next.js uses native routing |
| URL state | nuqs first for substantial typed/shareable search, filter, sort and pagination | Native router params are fine for trivial cases |
| Server state | TanStack Query | Canonical browser cache for server-owned data |
| Client state | React state first; Zustand when shared client-only state is needed | Avoid unnecessary global state or duplicate server caches |
| Forms and validation | React Hook Form + Zod | Form lifecycle and runtime validation |
| UI | Tailwind + shadcn/ui using Base UI foundations | Composable UI, tokens and accessible primitives |
| Testing | Vitest + Testing Library + MSW + Playwright | Unit, component, API-mock and browser quality |
| Component documentation | Storybook for shared UI libraries and complex products | Not required for every small application |
| Repository strategy | Single repo by default; pnpm workspaces + Turborepo when shared apps/packages emerge | Avoid premature monorepo complexity |
| AI development | AGENTS.md + bounded task specs + tests + human-reviewed PRs | AI output remains untrusted until verified |
| Knowledge repository | Public GitHub with confidential internal material separated | Share reusable learning safely |

Backend frameworks, databases (including PostgreSQL/MongoDB), GraphQL/API server choices, hosting and infrastructure are separate future standards. The frontend cookbook explains browser integrations and contracts but does not prescribe those other domains. Prefer free/open-source tools where practical; do not assume hosted free tiers are unlimited.

## Architecture rationale

The company default is a hybrid, not strict FSD and not Clean Architecture everywhere:
- Feature-first is the organising principle.
- FSD-style public entry points (for example index exports) control dependency boundaries.
- Clean/hexagonal layers such as domain, application, infrastructure and presentation are introduced inside complex features only.
- Small apps begin with app, features and shared; add entities, widgets and routes only when they clarify the design.
- Never create empty folders to satisfy a diagram.

### State ownership

URL/nuqs owns shareable view state; TanStack Query owns remote data; React owns local ephemeral UI; Zustand owns shared client-only state only when needed; React Hook Form owns form lifecycle; IndexedDB/offline state is introduced only with explicit persistence and conflict rules; BroadcastChannel is for cross-tab signals, never secrets.

## Reference projects

- Codexveer Nexus: https://github.com/codexveer-tech/codexveer-nexus — company-level separation of public site, staff workspace, API/contracts, documentation, governance, CI, security assurance and release boundaries. It uses Next.js in its web applications; learn its discipline, not a universal Next.js rule.
- CRM Workspace: https://github.com/akashmishra242/crm-workspace — practical React + Vite reference for feature ownership, TanStack Query, nuqs, typed API boundaries, RHF/Zod, virtualization, offline reads, concurrency, cross-tab coordination and safe releases. Do not copy every advanced capability into every project.

## First three approved deliveries

1. Complete React + Vite cookbook: preserve the December 2026 source and nine approved visuals; split into navigable chapters; align the Codexveer overlay; add why/when/not-when, trade-offs, working examples, testing, accessibility, security, performance, version notes and learning resources.
2. Canonical React + Vite starter: a runnable strict-TypeScript vertical slice with pnpm, React Router Data Mode, nuqs, TanStack Query, RHF/Zod, Tailwind/Base UI, Lucide, Vitest, Testing Library, MSW, Playwright, lint/format and CI. Optional libraries are recipes, not mandatory dependencies.
3. Public documentation portal: Explore (customers/stakeholders), Learn (interns/learners), Engineering (developers/tech leads). Canonical Markdown in GitHub is the source of truth; avoid a duplicate site copy.

Astro Starlight is the first docs implementation because it is documentation-first, supports Markdown/MDX, navigation, an accessible theme and built-in local search. VitePress and Docusaurus remain alternatives if versioning or React customisation later becomes more important.

## Long-term roadmap

| Phase | Outcome |
|---|---|
| P0 | Engineering foundation: public repo, defaults, ADR, governance, templates and link checks |
| P1 | Complete React + Vite cookbook |
| P2 | Canonical working React + Vite starter |
| P3 | Explore/Learn/Engineering documentation portal |
| P4 | Learning packs for each approved default: official docs, articles, named videos, courses, exercises and reference implementations |
| P5 | Reference applications: admin workspace, CRM, AI workspace |
| P6 | Project governance: intake, technology selection, ADR, code review, quality, release, maintenance and handover |
| P7 | Intern/developer onboarding with beginner/intermediate/advanced paths and assessed projects |
| P8 | Public engineering content: articles, diagrams, short videos, case studies and LinkedIn series |
| P9 | Separate standards/cookbooks for backend, databases, API architecture, DevOps/hosting, AI engineering, system design, mobile/desktop and advanced product engineering |

## Project lifecycle

Requirements and product classification → framework selection → folder/architecture choice → approved starter/blueprint → vertical-slice implementation → tests and review → accessibility/performance/security checks → preview/release/recovery documentation → monitoring and maintenance → lessons returned to the standard.

Deviations are permitted when requirements justify them. Record the requirement, alternatives, trade-offs, owner and review trigger in an ADR or project decision note.
