import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createProject, resolveAnswers } from './new-project.mjs';

const temp = (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-project-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');

test('uses the first option of every question by default', () => {
  const answers = resolveAnswers({ name: 'demo-app' });
  assert.equal(answers.frontend, 'react-vite');
  assert.equal(answers.auth, 'cookie');
  assert.equal(answers.database, 'postgresql');
});

test('rejects bad names, unknown choices and unknown keys', () => {
  assert.throws(() => resolveAnswers({ name: '../x' }), /project name/);
  assert.throws(() => resolveAnswers({ name: 'demo', auth: 'none' }), /auth must be/);
  assert.throws(() => resolveAnswers({ name: 'demo', csrf: 'off' }), /Unknown answer/);
});

test('creates the default project without private or built files', (t) => {
  const dir = temp(t);
  createProject({ name: 'shop-portal' }, dir);
  for (const file of ['AGENTS.md', 'README.md', 'docs/PROJECT_PLAN.md', '.github/workflows/ci.yml', 'backend/compose.yaml', 'backend/LICENSE', 'frontend/LICENSE', 'render.yaml']) {
    assert.ok(fs.existsSync(path.join(dir, file)), file);
  }
  for (const file of ['backend/.env', 'backend/node_modules', 'frontend/dist']) assert.ok(!fs.existsSync(path.join(dir, file)), file);
  assert.match(read(dir, 'frontend/playwright.fullstack.config.ts'), /cwd: "\.\.\/backend"/);
  assert.match(read(dir, 'render.yaml'), /shop-portal-api/);
  assert.equal(read(dir, '.github/workflows/ci.yml').match(/pnpm format:check/g).length, 2);
  assert.doesNotMatch(read(dir, 'render.yaml'), /starters\/|codexveer-std/);
  assert.doesNotMatch(read(dir, 'frontend/README.md'), /\]\(\.\.\/\.\.\//);
});

test('applies other choices and records what still needs a decision', (t) => {
  const dir = temp(t);
  createProject({ name: 'api-only', frontend: 'nextjs', auth: 'bearer', database: 'mongodb', api: 'other', i18n: 'yes' }, dir);
  assert.match(read(dir, 'backend/.env.example'), /AUTH_MODE=bearer/);
  assert.match(read(dir, 'docs/decisions/0001-database.md'), /Proposed/);
  assert.match(read(dir, 'docs/decisions/0002-api.md'), /Proposed/);
  assert.match(read(dir, 'docs/PROJECT_PLAN.md'), /i18next/);
  assert.doesNotMatch(read(dir, 'render.yaml'), /api-only-web\n/);
  assert.doesNotMatch(read(dir, '.github/workflows/ci.yml'), /sign-in:/);
});

test('never writes into a folder that has files', (t) => {
  const dir = temp(t);
  fs.writeFileSync(path.join(dir, 'keep.txt'), 'mine');
  assert.throws(() => createProject({ name: 'demo' }, dir), /not empty/);
  assert.deepEqual(fs.readdirSync(dir), ['keep.txt']);
});
