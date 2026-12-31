# Backend Migration and Upgrade Routine

Every runtime, framework and plugin upgrade should identify source/target versions, support windows, breaking changes, dependency compatibility, validation commands, deployment sequencing and rollback.

## Standard process

1. Record current runtime, framework, plugin and tooling versions.
2. Check official release notes and support policy for the full version range.
3. Review breaking changes, deprecations and security advisories.
4. Verify adapter/plugin compatibility against the exact Fastify or Nest version.
5. Upgrade on a dedicated branch and update the lockfile.
6. Run clean frozen install, typecheck, lint, unit/integration tests and production build.
7. Test health routes, error handling, authz and critical integration flows.
8. Deploy gradually where the platform allows; monitor latency/error rate and rollback triggers.
9. Update the version snapshot, migration notes and last-verified date.

## Current official sources

- Node.js releases: https://nodejs.org/en/about/previous-releases
- Fastify migration guides: https://fastify.dev/docs/latest/Guides/Migration-Guide-V5/
- NestJS migration guides: https://docs.nestjs.com/migration-guide
- Express version support: https://expressjs.com/en/support/
