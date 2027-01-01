# Deployment Release Checklist

Rules: [ADR-0010](../../03-architecture-decisions/0010-deployment-architecture.md). How: [deployment guide](../../01-cookbooks/devops/Production-Ready%20Deployment%20Guide.md).

## Before

- [ ] CI passed on the commit being released.
- [ ] Image is tagged with that commit SHA.
- [ ] Migrations reviewed; the previous version still works with the new schema.
- [ ] Backup or restore point exists, if the data matters.
- [ ] New variables are set in the target environment.
- [ ] The plan's terms permit this use.
- [ ] The previous image SHA is noted.

## Release

- [ ] Migrations applied with the migration role.
- [ ] New version reports ready.

## After

- [ ] Sign-in, reload and sign-out work at the public address.
- [ ] A deep link opens.
- [ ] Logs show no new errors and no secrets.
- [ ] Rate limits see real client addresses.

## First release of an environment

- [ ] Its own database, secrets and roles.
- [ ] Demo seeding off; first user created deliberately.
- [ ] Spending limits or alerts set, where offered.
- [ ] A restore has been practised before real data arrives.
