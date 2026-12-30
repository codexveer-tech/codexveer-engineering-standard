---
title: Trade-offs and decisions
description: How Codexveer records alternatives, exceptions and architecture decisions.
---

The default stack is a starting point, not a reason to ignore real product requirements.

## Decision process

1. Describe the unmet requirement.
2. Compare at least two credible options when the decision is material.
3. Evaluate user value, security, accessibility, performance, cost, maintenance and team skill.
4. Choose the smallest option that satisfies the constraint.
5. Record consequences, owners and review triggers in an ADR.

## Current examples

- React + Vite is the default for interactive authenticated products; evaluate Next.js for SSR, public SEO or integrated server requirements.
- Use native React state before adding Zustand.
- Keep a single TanStack Query cache rather than copying remote records into multiple stores.
- Start with one repository; add pnpm workspaces and Turborepo only when multiple apps/packages genuinely share code or release tasks.

Browse the [ADR library](/source/03-architecture-decisions/) and the [ADR template](/source/05-templates/architecture-decision-record/).
