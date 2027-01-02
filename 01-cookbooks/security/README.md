# Security

**Domain status:** Active · **Decisions:** [ADR-0013](../../03-architecture-decisions/0013-security-baseline.md), [ADR-0012](../../03-architecture-decisions/0012-bearer-refresh-token-rotation.md)

This domain covers how accounts, data, code and releases are protected.

> **What exists today:** protections in both starters, checked by tests; repository scanning and branch rules. There has been no penetration test and nothing is deployed.

## Start here

| I am… | Read |
|---|---|
| Not technical | [Plain-language guide](../../docs/plain-language-guide.md#6-security) |
| New to security | [Principles](principles.md), then the [learning path](../../04-learning-resources/learning-paths/security.md) |
| Building a feature | [Security guide](Production-Ready%20Security%20Guide.md) |
| Learning how one user can read another's data, and the fix | [Worked example](examples/someone-elses-record.md) |
| About to release | [Release checklist](../../07-reference/checklists/security-release.md) |
| Looking at a blocked or failing request | [Troubleshooting](../../07-reference/troubleshooting/security.md) |
| Setting up a repository | [Repository settings](repository-settings.md) |

## Documents

| Document | Authority |
|---|---|
| [Security guide](Production-Ready%20Security%20Guide.md) | Normative |
| [Principles](principles.md) | Summary |
| [Threat model and gap list](threat-model.md) | Record of the review |
| [Repository settings](repository-settings.md) | How-to for administrators |
| [Worked example: reading someone else's record](examples/someone-elses-record.md) | Illustration only |

## Precedence

ADR-0013 and ADR-0012 > [security standard](../../00-approved-standards/security-standard.md) > security guide. The other documents explain or record; they do not override these.

Observability (metrics, tracing, alerting) is still [reserved](../../08-future-domains/security-observability/README.md).
