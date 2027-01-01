# API Change Checklist

Use with [ADR-0008](../../03-architecture-decisions/0008-api-contract-openapi.md) and the [API guide](../../01-cookbooks/api/Production-Ready%20REST%20%2B%20OpenAPI%20%2B%20TypeScript%20API%20Guide.md).

- [ ] The route has request and response schemas, including errors.
- [ ] `openapi.json` is regenerated and the difference reviewed.
- [ ] Nothing existing was removed or renamed under `/api/v1`.
- [ ] Errors use the ApiError shape.
- [ ] Lists are paginated.
- [ ] Private routes say so in the specification.
