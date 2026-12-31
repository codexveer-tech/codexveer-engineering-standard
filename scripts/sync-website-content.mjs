import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsRoot = path.join(root, 'website', 'src', 'content', 'docs');
const generatedRoot = path.join(docsRoot, 'source');

const sourceDirectories = [
  '00-approved-standards',
  '01-cookbooks',
  '02-project-blueprints',
  '03-architecture-decisions',
  '04-learning-resources',
  '05-templates',
  '06-examples-and-starters',
  '07-reference',
  '08-future-domains',
  'labs',
];

const ignored = new Set(['node_modules', 'dist', 'coverage', 'playwright-report', 'test-results']);

fs.rmSync(generatedRoot, { recursive: true, force: true });
fs.mkdirSync(generatedRoot, { recursive: true });

for (const directory of sourceDirectories) {
  const source = path.join(root, directory);
  if (!fs.existsSync(source)) continue;
  // Local installs and build output must not end up in the published mirror.
  fs.cpSync(source, path.join(generatedRoot, directory), {
    recursive: true,
    filter: (file) => !ignored.has(path.basename(file)),
  });
}

function prettifySlug(value) {
  return value
    .replace(/\.(md|mdx)$/i, '')
    .replace(/(^|[-_])([a-z])/g, (_, boundary, letter) => ` ${letter.toUpperCase()}`)
    .replace(/\b(readme|index)\b/i, 'Overview')
    .trim();
}

function addStarlightFrontmatter(filePath) {
  if (!filePath.endsWith('.md') && !filePath.endsWith('.mdx')) return;
  let content = fs.readFileSync(filePath, 'utf8');
  if (/^---\s*\n[\s\S]*?\ntitle\s*:/m.test(content.slice(0, 1000))) return;

  const firstHeading = content.match(/^#\s+(.+)$/m);
  const title = firstHeading?.[1]?.trim() || prettifySlug(path.basename(filePath));
  const description = `Codexveer Engineering source reference: ${title}.`;
  content = `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n---\n\n${content}`;
  fs.writeFileSync(filePath, content);
}

function addDirectoryIndexes(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      addDirectoryIndexes(full);
      continue;
    }
    if (entry.name.toLowerCase() === 'readme.md') {
      const indexPath = path.join(directory, 'index.md');
      if (!fs.existsSync(indexPath)) fs.copyFileSync(full, indexPath);
    }
  }
}

function addFrontmatterRecursively(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) addFrontmatterRecursively(full);
    else addStarlightFrontmatter(full);
  }
}

addDirectoryIndexes(generatedRoot);
addFrontmatterRecursively(generatedRoot);
console.log(`Synced canonical Codexveer docs into ${path.relative(root, generatedRoot)}.`);
