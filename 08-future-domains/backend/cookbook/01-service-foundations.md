# 1. Backend Service Foundations

## What a service is

A backend service is a long-running or event-driven process that accepts work, applies server-side rules, coordinates dependencies and returns or records an outcome. An HTTP API is one possible entry point, not the entire service.

## Separate application construction from process startup

Keep an application factory (create routes, plugins and dependencies) separate from the process entry point (read config, bind network socket, register shutdown handlers). This enables tests to instantiate the application without opening a real port.

The [Node + Fastify starter](../starters/node-fastify/README.md) follows this pattern: the app factory constructs the server; the process entry point owns startup and shutdown.

## Configuration

- Parse and validate environment values once during startup.
- Fail fast when required values are absent or malformed.
- Keep configuration access behind a typed config object; do not read environment variables throughout business modules.
- Distinguish environment configuration from secrets. Inject secrets through an approved runtime secret mechanism.
- Never commit real credentials or production environment files.

## Process and HTTP lifecycle

Understand startup, readiness, request handling, dependency failure, graceful shutdown and crash behaviour.

- Start only after required configuration and essential dependencies are ready.
- Liveness answers whether the process is running.
- Readiness answers whether it can accept work now.
- Stop accepting new work before shutdown; allow bounded in-flight work to finish.
- Do not make health routes disclose topology, secret values or detailed internal errors.

## HTTP service boundaries

An HTTP handler translates transport data into an application call and maps the outcome back to an HTTP response. It should not contain database-specific logic or the full business workflow.

Use a central place for request IDs and correlation; schema validation; error-to-status mapping; access logging and redaction; security headers, rate limits and CORS policy.

## First project skeleton

    src/
      app/                 # application factory and plugin registration
      config/              # validated runtime configuration
      features/
        capability/
          domain/          # invariants and domain types
          application/     # use cases and ports
          infrastructure/  # adapters
          http/            # routes and schemas
      shared/
        errors/
        observability/
      server.ts            # process entry point

Do not create unused folders just to match this shape. A single feature can begin with fewer directories and grow as responsibilities emerge.
