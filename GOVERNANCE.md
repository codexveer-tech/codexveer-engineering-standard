# Governance

## Purpose

Maintain a trustworthy, usable engineering standard that guides real Codexveer projects and teaches the reasoning behind choices.

## Document classes

1. Approved standards: authoritative current defaults.
2. Cookbooks: detailed implementation guidance and alternatives.
3. Project blueprints: repeatable starting points for product categories.
4. ADRs: decisions and their rationale/history.
5. Learning resources: official docs, articles, videos, courses and exercises.
6. Private company material: confidential client runbooks, incidents, credentials and commercial information. This never belongs in this public repository.

## Recommendation status

- Approved: default when it fits.
- Optional: adopt when requirements justify it.
- Experimental: evaluate; not a default.
- Deprecated: do not introduce in new projects.

## Change process

A proposal changing an approved default includes the problem and evidence; requirements; options; migration and maintenance costs; security, accessibility and performance implications; recommendation and review trigger.

Material changes require an ADR. Update the approved standard, cookbook, starter templates and changelog together.

## Review cadence

- Monthly: security advisories, dependency changes and broken links.
- Quarterly: defaults and ecosystem fit.
- After major projects: lessons learned.
- On major framework/runtime releases: compatibility and migration assessment.

Prefer official primary sources. Include version context for fast-changing facts. Never describe automated scores as certification. Examples must not contain secrets or client data.
