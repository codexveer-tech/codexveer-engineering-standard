# DevOps ADR-0011: Hosting options, free first

- **Status:** Accepted (owner merged pull request 17, 1 January 2027)
- **Date:** 1 January 2027
- **Owner:** Codexveer engineering leadership
- **Builds on:** [ADR-0010](0010-deployment-architecture.md)

## Context

Readers range from students to teams running real services. The first priority is no cost; paid options follow when a need justifies them.

## Decision

| Situation | Frontend | Backend | Database | Cost |
|---|---|---|---|---|
| Study and demo (reference) | Render static site | Render free web service | Neon free | $0 |
| Study, alternative frontend | Vercel or Cloudflare Pages | Render free web service | Neon free | $0 |
| Always on | Render static site | Render paid service, from $7 a month | Neon free or paid | From $7 |
| Own server | Reverse proxy | Docker Compose | PostgreSQL 18 | Server rent |
| Large cloud | Concepts only | Concepts only | Concepts only | Varies |

The reference row is an example, not a requirement. Any host that meets ADR-0010 is acceptable.

## Terms and limits, read on 1 January 2027

| Provider | Finding | Source |
|---|---|---|
| Vercel Hobby | "personal or non-commercial use" only; "commercial" is not defined on the pages read | [Terms](https://vercel.com/legal/terms) |
| Render free | Backend sleeps after 15 idle minutes; docs say not to use free services for production | [Free services](https://render.com/docs/free) |
| Render free PostgreSQL | Expires after 30 days, so it is not used here | [Free services](https://render.com/docs/free) |
| Render Hobby workspace | One seat, 5 GB bandwidth a month | [Pricing](https://render.com/pricing) |
| Neon free | Permanent, 1 GB per project, 6-hour restore history | [Pricing](https://neon.com/pricing) |
| Cloudflare Pages | Limits read; terms not yet read | [Limits](https://developers.cloudflare.com/pages/platform/limits/) |

Terms and prices change. Read them again before relying on a row.

### Vercel

| Use | Vercel plan |
|---|---|
| Non-commercial learning, testing and demos, with no money made | Hobby (free) |
| Production, client work or anything commercial or money-making | A paid plan such as Pro, or another host that permits commercial use |

For Codexveer's non-commercial learning, testing and demo deployments, Hobby is approved. The repository owner confirmed this directly with Vercel by phone. It is settled for that use.

Move to the second row before a deployment becomes commercial. Readers outside Codexveer apply Vercel's terms to their own use.

## Domains

Use `name.example.com` for a product and `name-staging.example.com` for its staging copy. A client's project uses the client's domain, held in the client's account.

## Not yet verified

- That cookies and `Set-Cookie` pass through a Render or Vercel rewrite. Sign-in must be proven before either is recommended as working.
- The general terms of Neon and Cloudflare.

## Consequences

- The free path has cold starts and small limits, and holds no real personal data.
- Vercel is an option, not the default, because its free plan does not cover commercial use.

## Review triggers

A provider changes its terms or limits, a rewrite cannot carry the sign-in cookies, or a project holds real data.
