# Reusable Engineering Domain Pack Template

Use this template when opening a new engineering domain such as backend, database, API, DevOps/cloud, AI, system design, security or mobile.

## Required artefacts

```text
<domain>/
  README.md                         # Scope, status, audience and navigation
  00-approved-standard.md           # Defaults, requirements and exceptions
  01-technology-selection.md         # Product requirements -> options -> selection
  cookbook/
    README.md                        # How-to index
    01-foundations.md
    02-architecture.md
    03-implementation.md
    04-testing-and-quality.md
    05-security-and-reliability.md
    06-delivery-and-operations.md
  blueprints/
    README.md
  starters/
    README.md
  learning/
    README.md
    learning-path.md
    exercises.md
  reference/
    checklists.md
    troubleshooting.md
    migrations.md
  decisions/
    README.md
```

Do not create empty implementation files simply to fill this shape. Use the folder plan to scope work; add chapters when the topic is ready to teach or apply.

Draft a new domain under `08-future-domains/<domain>/`. Once its ADR is accepted, promote the content into the top-level folders as described in [Future Engineering Domains](../../08-future-domains/README.md#promotion).

## Domain proposal

- Problem and users:
- In-scope concerns:
- Explicitly out of scope:
- Dependencies on other domains:
- Product/project evidence:
- Candidate approaches:
- Security/privacy/regulatory considerations:
- Cost and operational implications:
- Owner and reviewers:
- First milestone and measurable acceptance criteria:

## Approval and publication gate

A technology becomes an approved default only after credible alternatives are compared, primary sources are reviewed, support/licensing/security implications are checked, the owner approves the decision, and an ADR is recorded. Mark unverified material as proposed or experimental.
