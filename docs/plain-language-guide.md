# Plain-Language Guide

For readers who do not write code: founders, managers, clients and beginners. No prior knowledge is needed.

## What this repository is

A shared rulebook for building software, with two small working examples. Think of an architect's standard drawings: they are not a finished house, but every house built from them starts sound.

## The six areas

```mermaid
flowchart LR
  F["1 Front end<br/>what you see"] --> A["4 API<br/>the messages"] --> B["2 Back end<br/>the rules"] --> D["3 Database<br/>the records"]
  O["5 DevOps<br/>running it"] -.-> B
  S["6 Security<br/>protecting it"] -.-> F & B & D
```

In a restaurant: the front end is the dining room, the API is the order slip, the back end is the kitchen, the database is the store room, DevOps keeps the building open, and security is the locks and the records.

### 1. Front end

The screens people use. Chosen: React with Vite. Good looks like pages that load fast, work on a phone and say clearly what went wrong. [Decision](../03-architecture-decisions/0002-frontend-architecture.md)

### 2. Back end

The part that applies the rules, such as who may do what. Chosen: Node.js with Fastify. [Decision](../03-architecture-decisions/0005-backend-architecture.md)

### 3. Database

Where information is kept. Chosen: PostgreSQL. [Decision](../03-architecture-decisions/0006-database-default-postgresql.md)

### 4. API

The agreed format of messages between screens and back end, written down so both sides can rely on it. [Decision](../03-architecture-decisions/0008-api-contract-openapi.md)

### 5. DevOps and cloud

How the software is put online, updated and recovered. Any provider that meets the requirements is fine, and free options are listed first. [Decision](../03-architecture-decisions/0010-deployment-architecture.md)

### 6. Security

Keeping accounts and information safe: locked doors, limits on guessing, and a record of what happened. [Decision](../03-architecture-decisions/0013-security-baseline.md)

## What is true today

| Question | Answer |
|---|---|
| Can I run it? | Yes, on a developer's computer |
| Is it online? | No |
| Is it a finished product? | No. It is a starting point |
| Has outside security testing been done? | No |

## Questions worth asking your team

- Who can see our data, and how do we know?
- If the system is lost today, how long until it is back?
- What would we pay monthly, and what makes that grow?
- Which decisions would be expensive to change?

## Words you will meet

| Word | Meaning |
|---|---|
| ADR | A short record of a decision and why |
| Starter | Small working code to begin from |
| Repository | The folder of code and documents, with its history |
| Pull request | A proposed change, reviewed before it is added |
| CI | Automatic checks on every proposed change |
| Deploy | Put a version online |
| Migration | A planned change to the database |
| Session | The proof that you are still signed in |
