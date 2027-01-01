# DevOps and Cloud Learning Path

Do the [frontend foundations](frontend-foundations.md) and [backend](backend-engineering.md) paths first. Use invented data and free plans.

| Stage | Read | Exercise | You can now |
|---|---|---|---|
| 1. Configuration | [Guide, section 2](../../01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md#2-configuration) | Start the backend with `NODE_ENV=production` and fix each refusal | Say why each variable exists |
| 2. Containers | [Guide, section 3](../../01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md#3-packaging-the-backend) | Write a `Dockerfile` and stop the container cleanly | Explain image, layer and signal |
| 3. One origin | [Guide, section 1](../../01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md#1-the-shape) | Put a local reverse proxy in front of both starters | Explain why the cookie needs it |
| 4. Database releases | [Guide, section 5](../../01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md#5-release-order) | Rename a column in two releases | Change a schema without downtime |
| 5. Hosting | [Options and costs](../../01-cookbooks/devops/Hosting%20Options%20and%20Costs.md) | Compare two options for a project and write why | Choose within a budget |
| 6. Recovery | [Operations](../../01-cookbooks/devops/Operations%20and%20Scale%20Practices.md#recovery) | Dump a database, delete it, restore it | Say what you would lose and for how long |

Stage 2 needs Docker.

## Primary sources

- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)
- [PostgreSQL backup and restore](https://www.postgresql.org/docs/current/backup.html)
- [The Twelve-Factor App](https://12factor.net/)
- [GitHub Actions documentation](https://docs.github.com/actions)
