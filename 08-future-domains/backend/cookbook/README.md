# Backend Engineering Cookbook

The backend cookbook has two canonical guides. They are the only maintained cookbook sources for this domain.

## Normative implementation guide

[Production-Ready Node.js + Fastify + TypeScript Architecture Guide](Production-Ready%20Node.js%20%2B%20Fastify%20%2B%20TypeScript%20Architecture%20Guide.md) defines the accepted implementation baseline and is normative beneath Backend ADR-0002. Follow it for service structure, HTTP contracts, validation, auth/session behaviour, security, tests and delivery.

## Educational companion

[Distributed Backend & Runtime Engineering Practices](Distributed%20Backend%20%26%20Runtime%20Engineering%20Practices.md) explains resilience, concurrency, queues, outbox, caching, retries, observability and distributed-systems trade-offs. It is non-normative and does not add mandatory package or infrastructure choices.

## Precedence

Backend ADR-0002 is the accepted decision record and takes precedence over both guides. The normative guide controls implementation detail. The companion is educational only. Where this domain intersects frontend or database architecture, the owning accepted standard/ADR remains authoritative.

The former seven-chapter series has been retired and consolidated into these two documents. Its service lifecycle, modular boundaries, HTTP validation/errors, authz/tenancy, security, testing, reliability and operations material has been retained where it remains relevant.
