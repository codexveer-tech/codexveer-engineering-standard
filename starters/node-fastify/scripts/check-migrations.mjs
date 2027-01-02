// Fails when the schema has changed but no migration was generated for it.
// Generates into the real folder, compares, then puts the folder back. No database is contacted.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = path.join(root, 'src/db/migrations');

const files = () =>
  fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name));

const before = new Map(files().map((file) => [file, fs.readFileSync(file)]));
let changed = [];
try {
  execFileSync(process.execPath, ['node_modules/drizzle-kit/bin.cjs', 'generate'], {
    cwd: root,
    // The config insists on a URL; generating never connects to it.
    env: { ...process.env, DATABASE_URL: 'postgresql://unused@127.0.0.1:1/unused' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
} finally {
  changed = files().filter((file) => !before.get(file)?.equals(fs.readFileSync(file)));
  for (const file of changed) if (!before.has(file)) fs.rmSync(file);
  for (const [file, content] of before) fs.writeFileSync(file, content);
}

if (changed.length) {
  console.error(
    'The database schema changed but has no migration. Run "pnpm db:generate" and commit the result.',
  );
  process.exit(1);
}
console.log('Migrations match the schema.');
