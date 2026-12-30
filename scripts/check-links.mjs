import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.md')) {
      const source = fs.readFileSync(full, 'utf8');
      for (const match of source.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
        const target = match[1].split('#')[0];
        if (!target || /^[a-z]+:\/\//i.test(target) || target.startsWith('#') || target.startsWith('mailto:')) continue;
        const resolved = path.resolve(path.dirname(full), target);
        if (!fs.existsSync(resolved)) failures.push(path.relative(root, full) + ' -> ' + target);
      }
    }
  }
}
walk(root);
if (failures.length) {
  console.error('Broken Markdown links:\n' + failures.join('\n'));
  process.exit(1);
}
console.log('Markdown relative-link check passed.');
