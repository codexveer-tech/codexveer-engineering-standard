// Create a new project from the starters by answering a few questions.
//   node scripts/new-project.mjs                       ask every question
//   node scripts/new-project.mjs --questions           print rules and questions as JSON (for AI agents)
//   node scripts/new-project.mjs --answers file.json   use saved answers
//   node scripts/new-project.mjs --name my-app --yes   accept every default
// Add --dir <folder> to choose where the project goes (default: next to this repository).
import fs from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/codexveer-tech/codexveer-engineering-standard';

/** Always in every project. Changing one needs a written decision (ADR), not an answer here. */
export const ALWAYS = [
  ['Front end', 'Strict TypeScript, feature folders with lint-enforced boundaries, tests with a coverage threshold', 'ADR-0002'],
  ['Front end', 'Loading, empty and error states; keyboard access (target WCAG 2.2 AA)', 'Quality gates'],
  ['Back end', 'Strict TypeScript, schema validation of every request and response, safe errors, health checks', 'ADR-0005'],
  ['Database', 'Committed migrations, hashed credentials, separate migration and runtime roles', 'ADR-0006'],
  ['API', 'One generated specification, versioned base URL, one error shape', 'ADR-0008'],
  ['DevOps', 'Locked dependencies, CI on every pull request, configuration from the environment', 'ADR-0010'],
  ['Security', 'Server-side sessions, CSRF protection, allowlisted CORS, rate limits, security headers, audit records', 'ADR-0013'],
  ['Security', 'No secrets in the repository or the browser bundle', 'ADR-0013'],
];

/** Real choices. The first option is the default. */
export const QUESTIONS = [
  { key: 'frontend', area: 'Front end', ask: 'Which front end?', options: {
    'react-vite': 'React + Vite: applications behind a sign-in (starter included)',
    nextjs: 'Next.js: public pages that must rank in search (decision and guide only, no starter yet)' } },
  { key: 'auth', area: 'Security', ask: 'How do clients stay signed in?', options: {
    cookie: 'HttpOnly cookie: browsers (recommended)',
    bearer: 'Bearer tokens: only when cookies cannot be used' } },
  { key: 'database', area: 'Database', ask: 'Which database?', options: {
    postgresql: 'PostgreSQL 18 with Drizzle (starter included)',
    mongodb: 'MongoDB: needs an accepted election ADR; you write the repositories (ADR-0007)' } },
  { key: 'api', area: 'API', ask: 'Which API style?', options: {
    rest: 'REST with OpenAPI (starter included)',
    other: 'Another protocol: needs an accepted election ADR (ADR-0009)' } },
  { key: 'hosting', area: 'DevOps', ask: 'Where will it run?', options: {
    'render-neon': 'Render and Neon free plans, for a demo (configuration included)',
    later: 'Decide later; any host that meets ADR-0010' } },
  { key: 'zustand', area: 'Optional', ask: 'Is there client state shared by distant screens (Zustand)?', options: { no: 'No', yes: 'Yes' } },
  { key: 'i18n', area: 'Optional', ask: 'More than one language (i18next)?', options: { no: 'No', yes: 'Yes' } },
  { key: 'monitoring', area: 'Optional', ask: 'Error tracking (Sentry or similar)?', options: { no: 'No', yes: 'Yes' } },
  { key: 'storybook', area: 'Optional', ask: 'A shared component catalogue (Storybook)?', options: { no: 'No', yes: 'Yes' } },
];

const OPTIONAL = {
  zustand: 'Add Zustand: one store, only for shared client state (front-end guide, section 6).',
  i18n: 'Add i18next (front-end guide, section 7).',
  monitoring: 'Add error tracking and upload hidden source maps (front-end guide, section 16).',
  storybook: 'Add Storybook with the accessibility add-on (front-end guide, section 11).',
};

export function resolveAnswers(given = {}) {
  const name = String(given.name ?? '').trim();
  if (!/^[a-z][a-z0-9-]{1,39}$/.test(name)) throw new Error('The project name needs 2 to 40 lower-case letters, digits or hyphens, starting with a letter.');
  const answers = { name };
  for (const { key, options } of QUESTIONS) {
    const value = String(given[key] ?? Object.keys(options)[0]);
    if (!Object.hasOwn(options, value)) throw new Error(`${key} must be one of: ${Object.keys(options).join(', ')}.`);
    answers[key] = value;
  }
  const unknown = Object.keys(given).filter((key) => !Object.hasOwn(answers, key));
  if (unknown.length) throw new Error(`Unknown answer: ${unknown.join(', ')}.`);
  return answers;
}

const SKIP = new Set(['node_modules', 'dist', 'coverage', 'playwright-report', 'test-results', '.tanstack']);
// Local environment files may hold secrets; only the example is copied.
const isPrivate = (name) => (name.startsWith('.env') && name !== '.env.example') || /\.(pem|key|log|tsbuildinfo)$/.test(name) || name === 'vitest.local.ts';

function copy(from, to) {
  fs.cpSync(from, to, { recursive: true, filter: (file) => !SKIP.has(path.basename(file)) && !isPrivate(path.basename(file)) });
}

function edit(file, ...changes) {
  let text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  for (const [from, to] of changes) {
    // A silent miss would ship a half-configured project.
    if (typeof from === 'string' ? !text.includes(from) : !text.match(from)) throw new Error(`${path.basename(file)} no longer contains ${from}. Update new-project.mjs.`);
    text = typeof from === 'string' ? text.replaceAll(from, to) : text.replace(from, to);
  }
  fs.writeFileSync(file, text);
}

const write = (dir, file, text) => {
  const target = path.join(dir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${text.trim()}\n`);
};

/** Points links that left the starter folder back at this standard. */
function repointLinks(file) {
  const text = fs.readFileSync(file, 'utf8')
    .replaceAll('](../../', `](${REPO}/blob/main/`)
    .replaceAll('](../node-fastify/', '](../backend/');
  fs.writeFileSync(file, text);
}

const title = (name) => name.split('-').map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ');

function electionAdr(number, subject, source) {
  return `
# ADR ${number}: Use ${subject}

**Status:** Proposed. Do not build on it until the project owner accepts it.

Required by [${source}](${REPO}/tree/main/03-architecture-decisions).

## Why the default does not fit

_Write the product need and the evidence._

## What we accept

_Write the extra work, risks and cost._
`;
}

const ciJob = {
  backend: `
  backend:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
        with: { version: 10.34.9, run_install: false }
      - uses: actions/setup-node@v7
        with: { node-version: "26", cache: pnpm, cache-dependency-path: backend/pnpm-lock.yaml }
      - run: pnpm install --frozen-lockfile
      - run: pnpm format:check
      - run: pnpm typecheck
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
      - run: bash scripts/smoke-container.sh`,
  frontend: `
  frontend:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
        with: { version: 10.34.9, run_install: false }
      - uses: actions/setup-node@v7
        with: { node-version: "26", cache: pnpm, cache-dependency-path: frontend/pnpm-lock.yaml }
      - run: pnpm install --frozen-lockfile
      - run: pnpm format:check
      - run: pnpm tsc -b
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
      - run: pnpm exec playwright install --with-deps --only-shell chromium
      - run: pnpm exec playwright test`,
  fullstack: `
  sign-in:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    services:
      postgres:
        image: postgres:18.7-alpine
        env: { POSTGRES_USER: codexveer, POSTGRES_PASSWORD: change-me, POSTGRES_DB: codexveer }
        ports: ["5432:5432"]
        options: --health-cmd "pg_isready -U codexveer" --health-interval 5s --health-retries 10
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/action-setup@v6
        with: { version: 10.34.9, run_install: false }
      - uses: actions/setup-node@v7
        with: { node-version: "26" }
      - run: pnpm install --frozen-lockfile
      - run: pnpm install --frozen-lockfile
        working-directory: backend
      - run: pnpm exec playwright install --with-deps --only-shell chromium
      - run: pnpm test:fullstack`,
};

function plan(a) {
  const chosen = QUESTIONS.map(({ key, ask, options }) => `| ${ask} | ${options[a[key]]} |`).join('\n');
  const always = ALWAYS.map(([area, rule, source]) => `| ${area} | ${rule} | ${source} |`).join('\n');
  const todo = [
    a.frontend === 'nextjs' && 'Build the Next.js front end in `frontend/` following ADR-0003. Sign-in, CSRF and API rules stay the same.',
    a.database === 'mongodb' && 'Get `docs/decisions/0001-database.md` accepted, then replace the PostgreSQL repositories using the MongoDB guide. Until then the project runs on PostgreSQL.',
    a.api === 'other' && 'Get `docs/decisions/0002-api.md` accepted before replacing the REST routes.',
    ...Object.entries(OPTIONAL).map(([key, text]) => a[key] === 'yes' && text),
    'Replace the example tasks feature with your first real feature.',
    'Add pagination to every list and `Idempotency-Key` to creation requests: the examples have neither.',
    'Decide how users are invited, and how they reset a password: the starter has no sign-up or reset.',
    'Replace the visible starter wording and the demo account.',
  ].filter(Boolean).map((item) => `- [ ] ${item}`).join('\n');

  return `
# ${title(a.name)}: project plan

Created from the [Codexveer Engineering Standard](${REPO}). Share this page with anyone who needs to understand the project.

## Your choices

| Question | Answer |
|---|---|
${chosen}

## Always included

These are not choices. Changing one needs a written decision in \`docs/decisions/\`.

| Area | Rule | Source |
|---|---|---|
${always}

## To build

${todo}

## Before real users

- [ ] A threat model for your own data and users.
- [ ] Backups configured and a restore actually rehearsed.
- [ ] A rollback rehearsed.
- [ ] Error and uptime monitoring, and someone who receives the alerts.
- [ ] Privacy notice and data retention decided.
- [ ] An independent security review for sensitive or regulated data.
`;
}

export function createProject(given, target) {
  const a = resolveAnswers(given);
  const dir = path.resolve(target);
  if (dir === ROOT || dir.startsWith(ROOT + path.sep)) throw new Error('Choose a folder outside this repository.');
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty. Nothing was changed.`);
  const react = a.frontend === 'react-vite';
  const render = a.hosting === 'render-neon';
  const at = (...parts) => path.join(dir, ...parts);

  copy(path.join(ROOT, 'starters/node-fastify'), at('backend'));
  edit(at('backend/package.json'), ['"codexveer-node-fastify-starter"', `"${a.name}-backend"`]);
  edit(at('backend/.env.example'), ['AUTH_MODE=cookie', `AUTH_MODE=${a.auth}`]);
  repointLinks(at('backend/README.md'));

  if (react) {
    copy(path.join(ROOT, 'starters/react-vite'), at('frontend'));
    edit(at('frontend/package.json'), ['"codexveer-react-vite-starter"', `"${a.name}-frontend"`]);
    edit(at('frontend/.env.example'), ['VITE_AUTH_MODE=cookie', `VITE_AUTH_MODE=${a.auth}`]);
    edit(at('frontend/index.html'), ['Codexveer Frontend Starter', title(a.name)]);
    for (const file of ['src/app/AppShell.tsx', 'src/app/AppShell.test.tsx']) edit(at('frontend', file), ['Codexveer workspace', `${title(a.name)} workspace`]);
    edit(at('frontend/playwright.fullstack.config.ts'),
      ['cwd: "../node-fastify"', 'cwd: "../backend"'],
      ['env: { DATABASE_URL: databaseUrl }', `env: { DATABASE_URL: databaseUrl, AUTH_MODE: "${a.auth}" }`],
      ['VITE_AUTH_MODE: "cookie"', `VITE_AUTH_MODE: "${a.auth}"`]);
    repointLinks(at('frontend/README.md'));
  } else {
    write(dir, 'frontend/README.md', `# Front end (Next.js)\n\nNo starter exists yet. Follow [ADR-0003](${REPO}/blob/main/03-architecture-decisions/0003-frontend-nextjs.md).`);
  }

  for (const file of ['.editorconfig', '.gitattributes', '.gitignore']) fs.copyFileSync(path.join(ROOT, file), at(file));

  write(dir, '.github/workflows/ci.yml', `
name: CI
on:
  pull_request:
  workflow_dispatch:
permissions:
  contents: read
concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true
jobs:${ciJob.backend}${react ? ciJob.frontend + ciJob.fullstack : ''}
`);
  const npmDirs = react ? ['/backend', '/frontend'] : ['/backend'];
  write(dir, '.github/dependabot.yml', `
version: 2
updates:
  - package-ecosystem: npm
    directories: [${npmDirs.map((item) => `"${item}"`).join(', ')}]
    schedule: { interval: monthly }
    groups:
      minor-and-patch:
        update-types: [minor, patch]
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: monthly }
`);

  if (render) {
    fs.copyFileSync(path.join(ROOT, 'render.yaml'), at('render.yaml'));
    edit(at('render.yaml'),
      [/^# Render Blueprint[\s\S]*?(?=services:)/, '# Render Blueprint. Database on Neon (PostgreSQL 18). Check the addresses marked ADDRESS.\n'],
      ['codexveer-std', a.name],
      ['rootDir: starters/node-fastify', 'rootDir: backend'],
      ['rootDir: starters/react-vite', 'rootDir: frontend']);
    if (a.auth === 'bearer') edit(at('render.yaml'),
      ['value: cookie', 'value: bearer'],
      ['      - key: CORS_ORIGINS', '      - key: AUTH_MODE\n        value: bearer\n      - key: CORS_ORIGINS']);
    // Without a React front end there is no static site to publish.
    if (!react) edit(at('render.yaml'), [/\n  - type: web\n    name: [a-z0-9-]+-web[\s\S]*$/, '\n']);
  }

  if (a.database === 'mongodb') write(dir, 'docs/decisions/0001-database.md', electionAdr('0001', 'MongoDB', 'ADR-0007'));
  if (a.api === 'other') write(dir, 'docs/decisions/0002-api.md', electionAdr('0002', 'another API protocol', 'ADR-0009'));
  write(dir, 'docs/PROJECT_PLAN.md', plan(a));
  write(dir, 'docs/answers.json', JSON.stringify(a, null, 2));

  write(dir, 'AGENTS.md', `
# Instructions for AI coding agents

Read \`docs/PROJECT_PLAN.md\` and \`docs/decisions/\` before changing anything.

## Rules

${ALWAYS.map(([area, rule, source]) => `- ${area}: ${rule} (${source}).`).join('\n')}
- Decisions come from the [Codexveer Engineering Standard](${REPO}). Deviate only through an accepted ADR in \`docs/decisions/\`.
- Never commit secrets, personal data or client data.
- Ask before adding a technology, changing the API contract or changing how sign-in works.

## Layout

- \`backend/\`: Node.js and Fastify. Features under \`src/features/<name>/\` with domain, application, infrastructure and http layers.
${react ? '- `frontend/`: React and Vite. Features under `src/features/<name>/`; features never import each other.' : '- `frontend/`: Next.js, following ADR-0003.'}

## Before saying work is done

Run in each changed folder: ${react ? '`pnpm format:check`, `pnpm lint`, `pnpm test`, `pnpm build`, and the type check (`pnpm tsc -b` in frontend, `pnpm typecheck` in backend)' : '`pnpm format:check`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`'}. Report failures honestly.
`);

  write(dir, 'README.md', `
# ${title(a.name)}

Read the [project plan](docs/PROJECT_PLAN.md) first.

## Run it

You need Node.js 26, pnpm and Docker (or your own PostgreSQL 18). The commands work in PowerShell and in bash.

Database, in \`backend/\`:

\`\`\`bash
docker compose up -d --wait
\`\`\`

Back end, in \`backend/\`:

\`\`\`bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm db:migrate
pnpm dev
\`\`\`
${react ? `
Front end, in \`frontend/\`, in a second terminal:

\`\`\`bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
\`\`\`

Sign in with the demo account in \`backend/.env\`.
` : ''}
## Licence

The code copied from the starters is MIT licensed; keep the \`LICENSE\` files in those folders. Choose the licence for your own work.
`);
  return { dir, answers: a };
}

/** Reads one line at a time, so piped input works as well as typing. */
async function ask(given) {
  const input = createInterface({ input: process.stdin });
  const lines = input[Symbol.asyncIterator]();
  const prompt = async (text) => {
    process.stdout.write(text);
    const { value, done } = await lines.next();
    if (done) throw new Error('Input ended before every question was answered.');
    return value.trim();
  };
  try {
    console.log('\nAlways included (not optional):');
    for (const [area, rule] of ALWAYS) console.log(`  - ${area}: ${rule}`);
    given.name ||= await prompt('\nProject name (lower-case, for example shop-portal): ');
    for (const { key, area, ask: question, options } of QUESTIONS) {
      if (given[key]) continue;
      const keys = Object.keys(options);
      console.log(`\n[${area}] ${question}`);
      keys.forEach((option, index) => console.log(`  ${index + 1}. ${options[option]}`));
      let choice;
      while (!choice) {
        const reply = await prompt(`Choose 1-${keys.length} [1]: `);
        choice = reply === '' ? keys[0] : keys[Number(reply) - 1];
      }
      given[key] = choice;
    }
    return given;
  } finally {
    input.close();
  }
}

async function main(args) {
  if (args.includes('--questions')) {
    console.log(JSON.stringify({ always: ALWAYS, questions: QUESTIONS }, null, 2));
    return;
  }
  const flags = {};
  for (let i = 0; i < args.length; i += 1) {
    const flag = args[i];
    if (flag === '--yes') flags.yes = true;
    else if (['--name', '--dir', '--answers'].includes(flag) && args[i + 1]) flags[flag.slice(2)] = args[(i += 1)];
    else throw new Error(`Unknown or incomplete option: ${flag}`);
  }
  let given = flags.answers ? JSON.parse(fs.readFileSync(flags.answers, 'utf8')) : {};
  if (flags.name) given.name = flags.name;
  if (!flags.yes && !flags.answers) given = await ask(given);
  const answers = resolveAnswers(given);
  const { dir } = createProject(answers, flags.dir ?? path.join(ROOT, '..', answers.name));
  console.log(`\nCreated ${dir}\nStart with docs/PROJECT_PLAN.md, then README.md.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
