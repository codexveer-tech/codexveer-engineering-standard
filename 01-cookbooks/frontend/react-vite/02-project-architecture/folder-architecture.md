# Folder Architecture: Codexveer Hybrid

## Recommendation

Feature-first is the primary organising principle. Add FSD-style public boundaries to control dependencies. Introduce Clean/Hexagonal layers inside complex features only.

| Pattern | Best fit | Trade-off |
|---|---|---|
| Minimal | Prototype, small site | Can become difficult when domains grow |
| Layer-first | Small/medium simple application | One capability spreads across global folders |
| Feature-first | SaaS, CRM, dashboards | Needs clear feature ownership and public APIs |
| Strict FSD | Large applications/teams | More concepts and conventions |
| Clean/Hexagonal | Complex domain logic | Can become ceremony if applied everywhere |
| Package-by-domain monorepo | Multiple related apps | Workspace and release complexity |

## Recommended starting tree

    src/
      app/
        providers/
        router/
        layouts/
        config/
      features/
        contacts/
          api/
          model/
          ui/
          schemas/
          lib/
          types/
          index.ts
        billing/
          domain/
          application/
          infrastructure/
          presentation/
          index.ts
      shared/
        ui/
        api/
        hooks/
        lib/
        config/
      main.tsx

The contacts example is a straightforward feature. Billing illustrates deeper separation when domain rules, orchestration and adapters justify it.

## Boundary rules

1. A feature owns its UI, API calls, schemas, hooks and domain logic.
2. Features expose intentional public entry points.
3. Other features import public exports, not private paths.
4. Shared modules remain generic and dependency-light.
5. Domain logic does not depend on React, browser APIs or transport details.
6. Infrastructure adapts APIs, storage and external systems to application/domain contracts.
7. Avoid circular dependencies.
8. Add entities/widgets/routes layers only when they clarify the codebase.
9. Do not create empty folders to satisfy a diagram.

Use stricter FSD when there are many domains, multiple teams and capacity to enforce its rules. Use Clean Architecture for complex pricing, permissions, billing, workflow or compliance rules.
