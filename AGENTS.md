# Instructions for AI coding agents

This is the public Codexveer Engineering Standard repository.

## Authority

- Approved defaults live in 00-approved-standards/.
- Detailed explanations and alternatives live in 01-cookbooks/.
- Material decisions live in 03-architecture-decisions/.
- Governance lives in GOVERNANCE.md.

Do not silently change an approved default. Propose an ADR and update related documents consistently.

## Content rules

- Prefer official documentation and primary sources.
- Verify fast-changing version claims before writing.
- Label company defaults, optional tools, experiments and deprecated recommendations.
- Explain trade-offs and when not to use a tool.
- Do not invent benchmarks, compatibility claims or sources.
- Do not present Lighthouse scores as proof of full accessibility conformance.
- Keep backend, database and hosting standards out of the frontend standard except for integration boundaries.

## Confidentiality

Never add credentials, tokens, client data, production identifiers, private incident details or confidential commercial information. AI-generated code and documentation require human review.

## Quality

Use descriptive headings and relative links. Include understandable examples. Run node scripts/check-links.mjs when changing Markdown.
