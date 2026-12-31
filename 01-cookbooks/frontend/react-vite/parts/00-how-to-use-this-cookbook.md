# How to Use the Codexveer React + Vite Cookbook

# Contents {#contents}

- [How to use this masterbook](#how-to-use)
- [Part I — Choose the right software shape](../MASTERBOOK.md#part-i)
  - [1. What React + Vite is—and what it is not](../MASTERBOOK.md#ch-01)
  - [2. Classify the product before writing code](../MASTERBOOK.md#ch-02)
  - [3. Product discovery, UX, and delivery planning](../MASTERBOOK.md#ch-03)
- [Part II — A modern, free-first stack](../MASTERBOOK.md#part-ii)
  - [4. Recommended baseline stack](../MASTERBOOK.md#ch-04)
  - [5. Create the project correctly](../MASTERBOOK.md#ch-05)
- [Part III — Architecture and folders](../MASTERBOOK.md#part-iii)
  - [6. Architecture principles](../MASTERBOOK.md#ch-06)
  - [7. Folder structures: choose among proven patterns](../MASTERBOOK.md#ch-07)
  - [8. Component architecture and reusable UI](../MASTERBOOK.md#ch-08)
- [Part IV — Data, state, API and realtime](../MASTERBOOK.md#part-iv)
  - [9. State management](../MASTERBOOK.md#ch-09)
  - [10. Cross-tab, background and real-time communication](../MASTERBOOK.md#ch-10)
- [Part V — Accessibility, performance, SEO and UX](../MASTERBOOK.md#part-v)
  - [11. Accessibility engineering](../MASTERBOOK.md#ch-11)
  - [12. Performance engineering and Lighthouse](../MASTERBOOK.md#ch-12)
- [Part VI — Security, privacy and reliability](../MASTERBOOK.md#part-vi)
  - [13. Security for browser applications](../MASTERBOOK.md#ch-13)
  - [14. Reliability, errors and observability](../MASTERBOOK.md#ch-14)
- [Part VII — Testing, delivery and operations](../MASTERBOOK.md#part-vii)
  - [15. Testing strategy](../MASTERBOOK.md#ch-15)
  - [16. CI/CD](../MASTERBOOK.md#ch-16)
- [Part VIII — Repositories, monorepos and team design](../MASTERBOOK.md#part-viii)
  - [17. Repository architecture](../MASTERBOOK.md#ch-17)
- [Part IX — Version management, dependencies and upgrades](../MASTERBOOK.md#part-ix)
  - [18. Version strategy](../MASTERBOOK.md#ch-18)
- [Part X — Product capabilities and specialised frontend systems](../MASTERBOOK.md#part-x)
  - [19. Choosing capabilities by product requirement](../MASTERBOOK.md#ch-19)
- [Part XI — AI-assisted engineering and AI features](../MASTERBOOK.md#part-xi)
  - [20. How AI changes frontend engineering](../MASTERBOOK.md#ch-20)
- [Part XII — Integration architecture](../MASTERBOOK.md#part-xii)
  - [21. Choose the backend and API contract](../MASTERBOOK.md#ch-21)
  - [22. Browser platform capabilities](../MASTERBOOK.md#ch-22)
  - [23. Forms, imports, exports and operational UX](../MASTERBOOK.md#ch-23)
- [Part XIII — Delivery, freelance practice and governance](../MASTERBOOK.md#part-xiii)
  - [24. A professional project lifecycle](../MASTERBOOK.md#ch-24)
  - [25. Versioning, feature flags and release operations](../MASTERBOOK.md#ch-25)
- [Part XIV — The master production gate](../MASTERBOOK.md#part-xiv)
  - [26. Complete production-readiness checklist](../MASTERBOOK.md#ch-26)
- [Part XV — Quick reference and appendices](../MASTERBOOK.md#part-xv)
  - [27. The ten decisions before the first sprint](../MASTERBOOK.md#ch-27)
  - [28. Recommended build sequence](../MASTERBOOK.md#ch-28)
  - [Appendix A — Example feature module](../MASTERBOOK.md#app-a)
  - [Appendix B — Repository instruction file](../MASTERBOOK.md#app-b)
  - [Appendix C — Reusable engineering prompts](../MASTERBOOK.md#app-c)
  - [Appendix D — Glossary](../MASTERBOOK.md#app-d)
  - [Appendix E — Official documentation and source library](../MASTERBOOK.md#app-e)

## About this edition

**Reference edition:** 30 December 2026  
**Audience:** solo developers, freelancers, product engineers, technical leads, and teams building maintainable web frontends  
**Bias:** free-first, open standards, open-source tools where practical, boring defaults before fashionable complexity  
**Status:** a versioned engineering handbook. Re-check current release notes, browser support, and hosting terms before production upgrades.


## Codexveer approval overlay — the company baseline

This book is a broad engineering reference. The following choices are the current **Codexveer defaults** and take precedence over older generic alternatives elsewhere in this reference. A listed tool is not a mandatory dependency for every project: adopt it when the project has the capability need described in the approved standard.

| Area | Codexveer default | Rule |
|---|---|---|
| Primary framework | React + Vite | Default for interactive applications, SaaS workspaces, dashboards, portals and internal tools |
| Secondary React framework | Next.js | Use when SSR, server components, public SEO or framework-level server capabilities justify it |
| Language/runtime | TypeScript strict + supported Node LTS | Strict TypeScript for production; pin runtime and package-manager versions |
| Package manager | pnpm | One package manager and committed lockfile per repository |
| Architecture | Feature-first + FSD-style public boundaries + selective Clean Architecture | Clean layers only inside complex features; no empty architecture folders |
| Routing (Vite) | React Router Data Mode | Native Next.js routing in Next.js projects |
| URL state | nuqs first | Shareable search/filter/sort/pagination state; simple router params are fine for trivial cases |
| Server state | TanStack Query | Canonical client cache for server-owned data |
| Local state | React `useState` / `useReducer` first | Keep state with its nearest owner |
| Shared client-only state | Zustand when necessary | Never mirror the query cache into another store without a reason |
| Forms and validation | React Hook Form + Zod | Client validation aids UX; server remains authoritative |
| Styling and UI | Tailwind CSS + shadcn/ui using Base UI foundations | Existing Radix projects do not need migration |
| Icons | Lucide | Default icon set |
| Tests | Vitest + Testing Library + MSW + Playwright | Unit/component/network/browser layers |
| Accessibility | WCAG 2.2 AA target + axe + Lighthouse + manual testing | Automated scores are signals, not conformance certification |
| Component documentation | Storybook | Shared UI libraries and complex products, not every tiny application |
| Repository | Single repository by default | pnpm workspaces + Turborepo only when multiple apps/packages genuinely benefit |
| AI-assisted development | `AGENTS.md` + bounded task specs + tests + human-reviewed PRs | AI output is untrusted until verified |

The company standard is maintained in [`00-approved-standards/frontend-standard.md`](../../../../00-approved-standards/frontend-standard.md). The decision history is in [ADR-0001](../../../../03-architecture-decisions/0001-frontend-standard-baseline.md).

**Scope boundary:** this is a frontend cookbook. It teaches browser-side integration with REST, GraphQL, RPC and backend services, but does not select backend frameworks, databases, hosting vendors or infrastructure platforms. Those will have separate cookbooks and standards. Deployment chapters here describe frontend build/release contracts only.


> **The governing principle:** build the smallest architecture that safely satisfies the product's real requirements, then evolve it through evidence. React + Vite is a strong toolset—not a universal answer to every software problem.


---

# How to use this masterbook {#how-to-use}

This is a navigable reference, not a course that must be read linearly. The architecture and examples build on the supplied React + Vite starter reference, while adding software selection, accessibility, testing, security, delivery, monorepos, version governance and AI-era workflows.

| Reader's job | Start here | Then use |
|---|---|---|
| Decide whether React + Vite is right | Part I | Product-type blueprints in Part X |
| Start a new project | Part II | Parts III–IV for structure and data |
| Choose a folder architecture | Chapter 7 | Chapter 6 for principles and boundaries |
| Choose state management | Chapter 9 | Chapter 10 for cross-tab/realtime; Part XII for API and browser integration |
| Build a reusable UI system | Chapter 8 | Chapter 11 for accessibility and Chapter 12 for performance |
| Make the app accessible and fast | Part V | Production gate in Part XIV |
| Scale to multiple apps or teams | Part VIII / Chapter 17 | Part IX for versions; Part VII for CI/CD |
| Choose backend/API and integrations | Part XII | Chapters 21–23 for contracts and browser capabilities |
| Use AI agents safely | Part XI | Appendices B–C for instructions and prompts |
| Freelance or deliver a client project | Chapters 3 and 24 | Chapter 24 for intake, scope, handover and maintenance |

**Reading rule:** do not install every tool in this guide. Pick one default per concern, ship one vertical slice, measure the gaps, and add another tool only when a real requirement justifies it.

## Editorial labels

- **Default:** best starting choice for most new React + Vite applications.
- **Use when:** a specific constraint makes an alternative better.
- **Optional:** useful, but not part of the minimum stack.
- **Advanced:** powerful and easy to misuse; introduce only with a clear need.
- **Paid / limited free tier:** the core tool may be free/open-source, but hosted usage, scale, or advanced features may cost money.

## What “free” means here

A tool can be open-source and free to self-host while its hosted service has limits or paid plans. A free tier may change, impose usage limits, restrict commercial use, or exclude team features. Check current terms before promising a client a service will remain free. The recommended core engineering stack can be built without paying for a proprietary framework.

---
