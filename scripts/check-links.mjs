import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const websiteDocs = path.join(root, 'website', 'src', 'content', 'docs');
const failures = [];
const ignoredDirectories = new Set(['.git', 'node_modules', 'dist', 'coverage', '.astro']);

function isFile(candidate) {
  try {
    return fs.statSync(candidate).isFile();
  } catch {
    return false;
  }
}

function candidatesForPath(candidate) {
  const result = [candidate, candidate + '.md', candidate + '.mdx'];
  result.push(
    path.join(candidate, 'index.md'),
    path.join(candidate, 'index.mdx'),
    path.join(candidate, 'README.md'),
  );
  return result;
}

function resolveSiteRoute(target) {
  const route = decodeURIComponent(target.split(/[?#]/, 1)[0]).replace(/^\/+|\/+$/g, '');
  if (!route) return null;

  const candidates = [];
  if (route.startsWith('source/')) {
    // Starlight mirrors canonical root folders under /source/.
    const sourcePath = path.join(root, route.slice('source/'.length));
    candidates.push(...candidatesForPath(sourcePath));
  }

  const pagePath = path.join(websiteDocs, route);
  candidates.push(...candidatesForPath(pagePath));
  return candidates.find(isFile) ?? null;
}

function resolveMarkdownLink(sourceFile, rawTarget) {
  const target = rawTarget.trim().replace(/^<|>$/g, '');
  if (!target || target.startsWith('#')) return null;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return null;

  if (target.startsWith('/')) {
    return resolveSiteRoute(target);
  }

  const pathPart = decodeURIComponent(target.split(/[?#]/, 1)[0]);
  if (!pathPart) return null;
  const resolved = path.resolve(path.dirname(sourceFile), pathPart);
  return candidatesForPath(resolved).find(isFile) ?? null;
}

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignoredDirectories.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    if (!entry.isFile() || !/\.mdx?$/i.test(entry.name)) continue;
    const source = fs.readFileSync(fullPath, 'utf8');

    for (const match of source.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
      const rawTarget = match[1].split(/\s+["']/)[0];
      const target = rawTarget.split('#')[0].split('?')[0];
      if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
      const resolved = resolveMarkdownLink(fullPath, rawTarget);
      if (!resolved) failures.push(`${path.relative(root, fullPath)} -> ${rawTarget}`);
    }
  }
}

walk(root);

if (failures.length) {
  console.error('Broken Markdown links:\n' + failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log('Markdown and MDX links passed (including website routes and canonical source mirrors).');
