# Backend Troubleshooting

## Service starts locally but not in the deployment environment

Check Node runtime line, architecture/OS compatibility, binding host/port, startup command, environment variable names, permissions and whether the platform expects a different health route.

## The server returns 400 for valid-looking JSON

Inspect content type, route schema, required fields, additional properties, number/string coercion and schema version. Validate at the HTTP boundary and keep client and server contracts aligned.

## A route works but sensitive data is returned

Check whether response serialization is schema-constrained, whether the handler returns raw persistence/domain objects, and whether authorization or tenant scoping is missing. Add a regression test for forbidden fields.

## Every instance handles rate limits differently

An in-memory limiter is per process. Multiple instances need a shared limiter store or gateway-level enforcement.

## Retries create duplicate records or side effects

The command lacks idempotency or a deduplication strategy. Identify the stable operation key, persist the idempotency result at the right transaction boundary and test replay behaviour.

## Shutdown drops requests

Check whether the process stops accepting new requests, whether in-flight requests have a deadline, whether dependencies close after handlers finish, and whether the platform termination grace period is long enough.

## Logs contain credentials or private payloads

Stop logging the offending fields, configure serializer/redaction rules, restrict log access and retention, and follow the security incident process if data has already been exposed.
