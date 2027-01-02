// Run the CI gates locally, in parallel.
//   node scripts/verify.mjs                     every area
//   node scripts/verify.mjs docs backend        only these areas
//   node scripts/verify.mjs --changed           areas changed since origin/main
//   node scripts/verify.mjs --list-areas [ref]  print changed areas as JSON (used by CI)
import { execFileSync, spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const install = 'pnpm install --frozen-lockfile';
const chromium = 'pnpm exec playwright install --only-shell chromium';

export const AREAS = {
  docs: { dir: '.', steps: ['node --test scripts/check-links.test.mjs scripts/verify.test.mjs scripts/new-project.test.mjs', 'node scripts/check-links.mjs'] },
  website: { dir: 'website', steps: [install, 'pnpm build'] },
  frontend: { dir: 'starters/react-vite', steps: [install, 'pnpm format:check', 'pnpm exec tsc -b', 'pnpm lint', 'pnpm test', 'pnpm analyze', chromium, 'pnpm exec playwright test'] },
  backend: { dir: 'starters/node-fastify', steps: [install, 'pnpm format:check', 'pnpm typecheck', 'pnpm lint', 'pnpm db:check', 'pnpm test', 'pnpm build'] },
  // Real frontend against real backend. Needs PostgreSQL 18 at DATABASE_URL.
  fullstack: { dir: 'starters/react-vite', steps: [install, `pnpm --dir ../node-fastify ${install.slice(5)}`, chromium, 'pnpm test:fullstack'] },
  labs: { dir: 'labs/react-vite/workbench', steps: [install, 'pnpm typecheck', 'pnpm lint', 'pnpm test:run', 'pnpm build', chromium, 'pnpm test:e2e'] },
};

// Areas in one lane run in order: both browser suites serve on port 4173.
const LANES = [['docs'], ['website'], ['frontend', 'labs'], ['backend']];

const RULES = [
  // A CI or verifier change can affect every gate.
  [/^(\.github\/|scripts\/verify\.mjs$)/, Object.keys(AREAS)],
  [/^starters\/react-vite\//, ['frontend', 'fullstack']],
  [/^starters\/node-fastify\//, ['backend', 'fullstack']],
  [/^labs\/react-vite\/workbench\/(?!.*\.md$)/, ['labs']],
  // Everything the website mirrors, plus its own source and sync script.
  [/^(0\d-[^/]+|labs|website)\//, ['website']],
  [/^scripts\/sync-website-content\.mjs$/, ['website']],
];

export function areasFor(files) {
  const areas = new Set(['docs']);
  for (const file of files) {
    for (const [pattern, names] of RULES) if (pattern.test(file)) names.forEach((name) => areas.add(name));
  }
  return Object.keys(AREAS).filter((name) => areas.has(name));
}

function changedFiles(ref) {
  // --no-renames reports both sides of a move, so the old area is checked too.
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
  return [
    ...git('diff', '--name-only', '--no-renames', '-z', ref),
    ...git('ls-files', '--others', '--exclude-standard', '-z'),
  ];
}

function runStep(command, cwd) {
  return new Promise((resolve) => {
    let output = '';
    const child = spawn(command, { cwd, shell: true, env: { ...process.env, CI: 'true' } });
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.on('error', (error) => resolve({ ok: false, output: String(error) }));
    child.on('close', (code) => resolve({ ok: code === 0, output }));
  });
}

async function runArea(name) {
  const { dir, steps } = AREAS[name];
  for (const step of steps) {
    const started = Date.now();
    const { ok, output } = await runStep(step, path.join(ROOT, dir));
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(9)} ${step} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
    if (ok) continue;
    console.error(`\n----- ${name}: ${step} -----\n${output.split('\n').slice(-60).join('\n')}`);
    if (/container runtime/i.test(output)) console.error('The backend database tests need a running Docker daemon.');
    return false;
  }
  return true;
}

async function main(args) {
  if (args[0] === '--list-areas') {
    console.log(JSON.stringify(args[1] ? areasFor(changedFiles(args[1])) : Object.keys(AREAS)));
    return;
  }
  let selected = args.length ? args : Object.keys(AREAS);
  if (args[0] === '--changed') {
    const base = execFileSync('git', ['merge-base', 'origin/main', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
    selected = areasFor(changedFiles(base));
  }
  const unknown = selected.filter((name) => !AREAS[name]);
  if (unknown.length) throw new Error(`Unknown area: ${unknown.join(', ')}. Choose from ${Object.keys(AREAS).join(', ')}.`);

  const failed = [];
  await Promise.all(LANES.map(async (lane) => {
    for (const name of lane.filter((area) => selected.includes(area))) if (!(await runArea(name))) failed.push(name);
  }));
  // Last, because it installs into both starters.
  if (selected.includes('fullstack') && !(await runArea('fullstack'))) failed.push('fullstack');
  console.log(failed.length ? `\nFailed: ${failed.join(', ')}` : `\nAll passed: ${selected.join(', ')}`);
  if (failed.length) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2));
