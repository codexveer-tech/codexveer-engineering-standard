---
title: Checklists
description: Review checklists for project setup, frontend quality and release readiness.
---

## Project kickoff

- [ ] Product users, outcomes and acceptance criteria are written.
- [ ] Public pages, authenticated app surfaces and rendering needs are identified.
- [ ] Data classification, permissions and privacy constraints are understood.
- [ ] Browser/device support, accessibility and performance targets are agreed.
- [ ] Backend/API and hosting owners are identified without assuming their technology.

## Frontend implementation

- [ ] TypeScript strict mode and a committed package-manager lockfile.
- [ ] Feature boundaries and public module APIs are clear.
- [ ] URL state, remote state, local UI state and form state have explicit owners.
- [ ] Untrusted runtime payloads are validated.
- [ ] Loading, empty, error, stale and permission-denied states are designed.
- [ ] Keyboard, focus, responsive and reduced-motion behaviour are checked.

## Release

- [ ] Frozen install, typecheck, lint, unit/component tests and production build pass.
- [ ] Critical Playwright journeys pass.
- [ ] Accessibility checks include manual keyboard review.
- [ ] Secrets and environment-specific values are not committed.
- [ ] Environment variables, rollback and operational owner are documented.
- [ ] Release notes and handover are complete.

For the full formal gate, see the [production quality standard](/source/00-approved-standards/production-quality-gates/).
