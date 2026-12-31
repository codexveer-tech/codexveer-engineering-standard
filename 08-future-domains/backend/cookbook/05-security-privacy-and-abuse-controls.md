# 5. Security, Privacy and Abuse Controls

## Threat boundary

Threat-model the service's data, entry points, identities, dependencies and trust boundaries. Include users, browsers, service identities, webhook senders, background jobs, operators and third-party systems.

## Input and output

- Validate size, structure, range and semantics at every untrusted boundary.
- Use safe serializers and response schemas.
- Prevent mass assignment: accept only explicitly allowed writable fields.
- Restrict upload size, type, decompression and processing time.
- Avoid command, path, template and query injection with parameterized APIs and safe libraries.
- Do not fetch arbitrary URLs without SSRF protections and egress policy.

## Authentication and authorization

Enforce server-side identity and object-level authorization. Check tenant ownership and resource scope in every route/use case. Test broken object-level authorization scenarios.

## Abuse and resource limits

Apply per-route rate limits with an appropriate key and shared state where multiple instances require it; request/body/header size limits; connection and downstream timeouts; bounded concurrency and queue depth; pagination caps; upload and decompression limits; and cost limits on expensive searches, exports and AI/dependency calls.

An in-memory limiter only protects one process and resets on restart. Production multi-instance controls need a shared design or gateway policy.

## Secrets and logs

- Do not commit secrets or include them in source examples.
- Redact Authorization, Cookie, Set-Cookie and sensitive personal fields.
- Avoid full body logging by default.
- Do not return error stacks or environment details to callers.
- Rotate compromised credentials; do not merely delete a leaked file from the latest commit.

## Dependency and supply-chain hygiene

Pin supported versions with a lockfile, run reproducible installs, audit dependency changes, review transitive dependency risk, restrict install scripts where practical, and apply security updates promptly. Keep production dependencies small.

## Privacy

Collect only data required for the product purpose. Set retention, deletion, export and audit expectations. Logs and traces are data stores too: apply access, redaction and retention controls to them.
