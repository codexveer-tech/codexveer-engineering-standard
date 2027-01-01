# Start a new project

One command turns the starters into your own project. It asks only about real choices; the rules that protect quality and security are always included.

```mermaid
flowchart LR
  R["Always included<br/>not optional"] --> P["Your new project"]
  Q["Your answers<br/>9 questions"] --> P
  P --> D["docs/PROJECT_PLAN.md<br/>choices, work left, launch checklist"]
  D --> B["Start building"]
```

## Answer the questions yourself

You need a copy of this repository and Node.js 26. From its root:

```bash
node scripts/new-project.mjs
```

The project is created next to this folder. Add `--dir <folder>` to put it elsewhere. The script never writes into a folder that already has files.

## Or ask an AI assistant to do it

Open this repository in your AI coding tool and paste:

```text
Help me start a new project from this repository.
1. Run `node scripts/new-project.mjs --questions`.
2. Show me what is always included. It is not negotiable.
3. Ask me each question, one at a time, in plain language. Explain the trade-off
   and recommend an option based on what I tell you about the product.
4. Write my answers to a JSON file outside this repository, with a "name" field
   and one field per question key. Show it to me and wait for my approval.
5. Run `node scripts/new-project.mjs --answers <that file>`.
6. Read the new project's docs/PROJECT_PLAN.md and AGENTS.md, then propose the
   first feature. Do not write code until I agree.
Never weaken an "always included" rule. If I ask for something that needs an
election ADR, tell me and draft it for my approval.
```

## What you can and cannot change

| Always included | Your choice |
|---|---|
| Typed, tested, linted code with locked dependencies | React + Vite or Next.js |
| Validated requests and safe errors | Cookie or bearer sign-in |
| Migrations and least-privilege database roles | PostgreSQL, or MongoDB with a written decision |
| Versioned API with a generated specification | REST, or another protocol with a written decision |
| CI on every pull request | Hosting |
| Server sessions, CSRF, CORS, rate limits, headers, audit | Extra libraries, such as translations |

Some choices have no starter code yet: Next.js, MongoDB and other API styles. The project plan says so and lists what you have to build.

## What you get

```text
my-app/
├── backend/            Node.js + Fastify, with compose.yaml for the local database
├── frontend/           React + Vite
├── docs/
│   ├── PROJECT_PLAN.md choices, rules, work left, launch checklist
│   ├── answers.json    run again with --answers to repeat the setup
│   └── decisions/      only when a choice needs one
├── .github/            CI and dependency updates
├── AGENTS.md           rules for AI coding tools
├── render.yaml         only if you chose Render
└── README.md           how to run it
```
