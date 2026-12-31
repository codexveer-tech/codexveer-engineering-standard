# 3. HTTP APIs, Validation and Errors

## Route contract

For each route document:
- method and resource path;
- authentication requirement and authorization policy;
- path, query, header and body schema;
- success response schema and status;
- stable error codes/statuses;
- pagination/filter/sort rules;
- idempotency and concurrency expectations where applicable.

Use nouns for resource paths and HTTP methods for the action. Avoid RPC-style action endpoints unless the operation is genuinely a command that cannot be modelled clearly as a resource transition.

## Runtime validation

Validate all client and external input at the route boundary. Fastify uses JSON Schema for validation and response serialization. TypeBox can produce JSON Schema while providing TypeScript inference through its Fastify type provider.

Treat schemas as application code: never accept or compile user-supplied schemas. Do not perform database lookups inside initial schema validation; do authorization and resource checks in a controlled application/pre-handler stage after basic validation.

## Responses

Define response schemas as well as request schemas. This is a useful privacy and data-leakage boundary: only fields declared for the response should be sent.

Do not return ORM models, domain entities or raw database rows directly. Map them to public response DTOs.

## Error envelope

A stable format may look like:

    {
      "error": {
        "code": "TASK_NOT_FOUND",
        "message": "The requested task was not found.",
        "requestId": "request-correlation-id"
      }
    }

Do not expose stack traces, SQL messages, filesystem paths or dependency internals. Keep developer diagnostics in redacted structured logs.

## Status semantics

- 200: successful request with response representation.
- 201: resource created; include the resource representation and/or Location where appropriate.
- 202: accepted for asynchronous processing; provide a way to observe outcome.
- 204: successful operation without a response body.
- 400: malformed/invalid request.
- 401: missing or invalid authentication.
- 403: authenticated but not permitted.
- 404: resource absent or intentionally concealed.
- 409: state conflict or duplicate command.
- 422: semantically invalid content when the API's conventions distinguish it from 400.
- 429: rate limit exceeded.
- 5xx: unexpected service/dependency failure; do not leak internals.

Use one consistent convention across the service and document exceptions.

## Pagination

For small bounded sets, limit/offset may be adequate. For large or changing datasets, cursor pagination can provide more stable traversal. Enforce maximum page size and stable sort order. Database-specific implementation belongs to the Database Engineering standard.
