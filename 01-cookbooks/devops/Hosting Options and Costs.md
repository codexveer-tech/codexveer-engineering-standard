# Hosting Options and Costs

Explains [ADR-0011](../../03-architecture-decisions/0011-hosting-options.md), which holds the terms and sources. Read on 1 January 2027; check again before relying on a figure.

## Choose in three questions

```mermaid
flowchart TD
  A{"Does it make money, serve a client<br/>or hold real data?"}
  A -->|No| B{"May it sleep when idle?"}
  A -->|Yes| C["Paid plan or own server,<br/>with backups"]
  B -->|Yes| F["Free: static host, free backend,<br/>free PostgreSQL"]
  B -->|No| P["Paid backend"]
  C --> D{"Who will run the server?"}
  D -->|"A provider"| M["Managed platform"]
  D -->|"You"| V["Own server with Docker Compose"]
```

## The options

| Option | Cost | Good for | You give up | You learn |
|---|---|---|---|---|
| Render and Neon free | $0 | Study, demos | Speed after idle; small limits | Releases, configuration |
| Vercel or Cloudflare frontend, Render backend | $0 | Study of edge hosting | A second provider to manage | Rewrites and proxies |
| Paid backend | From $7 a month on Render | Always-on services | Money | Running a service |
| Own server | Server rent | Control, deep learning | Your time: updates, TLS, backups | Linux, Docker, networking |
| AWS, Azure, Google Cloud | Varies | Needs a platform cannot meet | Simplicity | Cloud building blocks |

## What "free" costs

- A Render free backend sleeps after 15 idle minutes, so the next request is slow. Its docs say not to use free services for production.
- A Render free database expires after 30 days, so the reference uses Neon.
- A Neon free project holds 1 GB and 6 hours of restore history.
- A Render Hobby workspace has one seat and 5 GB of bandwidth a month.

## Vercel

Hobby is for non-commercial use. Production, client work or anything money-making needs a paid plan or another host. ADR-0011 records the position for Codexveer's own learning deployments; other readers apply Vercel's terms to their own use.

## Other stacks

| Choice | Same requirements, different detail |
|---|---|
| Next.js | `output: "standalone"` in a container, or a host that runs Next.js |
| MongoDB | Managed cluster or own replica set; there are no SQL migrations, and backups differ |
| Bearer auth | Works across origins, but changes how the frontend holds tokens; see ADR-0002 |

## Domains

Use `name.example.com` and `name-staging.example.com`. A client's project uses the client's domain in the client's account. Before editing DNS, record the current values and leave email records alone.
