# Repository Security Settings

**Status:** Applied to this repository on 1 January 2027; use it for your own. Only a repository administrator can change these. Each is free for a public repository on GitHub at the time of writing; check before relying on it.

## Settings > Advanced Security

Older GitHub layouts call this page "Code security".

| Setting | Do | Gives |
|---|---|---|
| Private vulnerability reporting | Enable | A private way to report a problem |
| Dependency graph | Enable, if offered | Needed by the dependency check in CI |
| Dependabot alerts | Enable | Notice of known vulnerable dependencies |
| Dependabot security updates | Enable | A pull request with the fix |
| CodeQL analysis | Set up, **Default** | Code scanning, with no workflow file |
| Secret Protection and push protection | Enable | Blocks known secret formats on push |

## Settings > Rules > Rulesets

New branch ruleset, named `protect-main`:

| Field | Value |
|---|---|
| Enforcement | Active |
| Target | Default branch |
| Restrict deletions, block force pushes | On |
| Require a pull request before merging | On, with 0 approvals while there is one maintainer |
| Require status checks to pass | `Docs and change detection`, `Website build`, `React + Vite starter`, `Node + Fastify starter`, `Sign-in across both starters`, `React + Vite workbench` |

A job skipped because its area did not change counts as passed. A commit marked `[skip ci]` produces no checks, so it cannot be merged under this rule.

## Check it worked

- A direct push to `main` is refused.
- The **Security** tab shows **Report a vulnerability**.
