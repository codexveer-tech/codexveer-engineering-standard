import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { AREAS, areasFor } from './verify.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('root documentation changes run only the docs checks', () => {
  assert.deepEqual(areasFor(['README.md', 'docs/assets/banner.svg']), ['docs']);
});

test('content mirrored by the website also builds the website', () => {
  assert.deepEqual(areasFor(['03-architecture-decisions/README.md']), ['docs', 'website']);
  assert.deepEqual(areasFor(['labs/react-vite/README.md']), ['docs', 'website']);
});

test('each starter runs only its own checks', () => {
  assert.deepEqual(areasFor(['starters/react-vite/src/main.tsx']), ['docs', 'frontend', 'fullstack']);
  assert.deepEqual(areasFor(['starters/node-fastify/src/server.ts']), ['docs', 'backend', 'fullstack']);
});

test('workflow and verifier changes run everything', () => {
  assert.deepEqual(areasFor(['.github/workflows/ci.yml']), Object.keys(AREAS));
  assert.deepEqual(areasFor(['scripts/verify.mjs']), Object.keys(AREAS));
});

test('every area points at a real project', () => {
  for (const { dir } of Object.values(AREAS)) assert.ok(fs.existsSync(path.join(root, dir, 'package.json')), dir);
});
