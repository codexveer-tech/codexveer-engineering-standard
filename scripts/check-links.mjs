import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORED_DIRECTORIES = new Set(['.git', 'node_modules', 'dist', 'coverage', '.astro', '.turbo', 'playwright-report', 'test-results']);

function isFile(candidate) {
  try { return fs.statSync(candidate).isFile(); } catch { return false; }
}

function candidatesForPath(candidate) {
  return [candidate, candidate + '.md', candidate + '.mdx', path.join(candidate, 'index.md'), path.join(candidate, 'index.mdx'), path.join(candidate, 'README.md')];
}

function safeDecode(value) {
  try { return decodeURIComponent(value); } catch { return value; }
}

function resolveSiteRoute(target, root) {
  const route = safeDecode(target.split(/[?#]/, 1)[0]).replace(/^\/+|\/+$/g, '');
  if (!route) return null;
  const candidates = [];
  if (route.startsWith('source/')) candidates.push(...candidatesForPath(path.join(root, route.slice('source/'.length))));
  candidates.push(...candidatesForPath(path.join(root, 'website/src/content/docs', route)));
  return candidates.find(isFile) ?? null;
}

function resolveMarkdownTarget(sourceFile, target, root) {
  const cleanTarget = target.trim().replace(/^<|>$/g, '');
  if (!cleanTarget || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(cleanTarget)) return null;

  const hashIndex = cleanTarget.indexOf('#');
  const beforeHash = hashIndex >= 0 ? cleanTarget.slice(0, hashIndex) : cleanTarget;
  const fragment = hashIndex >= 0 ? safeDecode(cleanTarget.slice(hashIndex + 1).split('?')[0]) : null;
  const pathname = safeDecode(beforeHash.split('?')[0]);

  let resolvedFile;
  if (!pathname) resolvedFile = sourceFile;
  else if (pathname.startsWith('/')) resolvedFile = resolveSiteRoute(pathname, root);
  else resolvedFile = candidatesForPath(path.resolve(path.dirname(sourceFile), pathname)).find(isFile) ?? null;

  return resolvedFile ? { file: resolvedFile, fragment } : { file: null, fragment };
}

// Repeats until nothing matches, so removing one match cannot leave a new one behind.
function removeAll(text, pattern) {
  let previous;
  do {
    previous = text;
    text = text.replace(pattern, '');
  } while (text !== previous);
  return text;
}

function removeFencedCode(source) {
  const kept = [];
  let fence = null;

  for (const line of source.split(/\r?\n/)) {
    const trimmed = line.trimStart();
    const marker = trimmed.charCodeAt(0);
    const isFenceCharacter = marker === 96 || marker === 126; // backtick or tilde
    let count = 0;
    if (isFenceCharacter) {
      while (trimmed.charCodeAt(count) === marker) count += 1;
    }

    if (!fence && isFenceCharacter && count >= 3) {
      fence = { marker, length: count };
      kept.push('');
      continue;
    }

    if (fence) {
      if (marker === fence.marker && count >= fence.length && trimmed.slice(count).trim() === '') fence = null;
      kept.push('');
      continue;
    }

    kept.push(line);
  }

  return removeAll(kept.join('\n'), /<!--[\s\S]*?-->/g);
}

function removeInlineCode(text) {
  return text.replace(/(\x60+)(.*?)\1/g, '$2');
}

function headingSlug(heading) {
  return removeAll(removeInlineCode(heading)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    , /<[^>]*>/g)
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function collectAnchors(source) {
  const markdown = removeFencedCode(source);
  const lines = markdown.split(/\r?\n/);
  const anchors = new Set();
  const slugCounts = new Map();

  const addHeading = (rawHeading) => {
    const explicit = rawHeading.match(/\s*\{#([^}]+)\}\s*$/);
    if (explicit) {
      anchors.add(explicit[1]);
      rawHeading = rawHeading.slice(0, explicit.index);
    }

    const cleanHeading = rawHeading.replace(/^ {0,3}#{1,6}\s+/, '').replace(/\s+#+\s*$/, '');
    const slug = headingSlug(cleanHeading);
    if (!slug) return;
    const count = slugCounts.get(slug) ?? 0;
    slugCounts.set(slug, count + 1);
    anchors.add(count === 0 ? slug : slug + '-' + count);
  };

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^ {0,3}#{1,6}\s+/.test(line)) {
      addHeading(line);
      continue;
    }
    if (line.trim() && index + 1 < lines.length && /^ {0,3}(=+|-+)\s*$/.test(lines[index + 1])) {
      addHeading(line);
      index += 1;
    }
  }

  for (const match of markdown.matchAll(/\bid\s*=\s*["']([^"']+)["']/g)) anchors.add(match[1]);
  for (const match of markdown.matchAll(/<a\s+[^>]*name\s*=\s*["']([^"']+)["']/gi)) anchors.add(match[1]);
  return anchors;
}

function collectInlineLinks(source) {
  const visibleMarkdown = removeInlineCode(removeFencedCode(source));
  const links = [];
  const pattern = /!?\[([^\]]*)\]\((<[^>]+>|(?:\\.|[^)\s\\])+)(?:\s+(?:"[^"]*"|'[^']*'))?\)/g;
  for (const match of visibleMarkdown.matchAll(pattern)) {
    links.push({ label: match[1], target: match[2].replace(/^<|>$/g, '') });
  }
  return links;
}

function fragmentExists(anchors, fragment) {
  if (!fragment) return true;
  return anchors.has(fragment) || anchors.has(headingSlug(fragment));
}

function walkMarkdown(root, directory, visit) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (IGNORED_DIRECTORIES.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    // Generated by the website sync; its relative links point outside the mirror.
    if (fullPath === path.join(root, 'website/src/content/docs/source')) continue;
    if (entry.isDirectory()) walkMarkdown(root, fullPath, visit);
    else if (entry.isFile() && /\.mdx?$/i.test(entry.name)) visit(fullPath, fs.readFileSync(fullPath, 'utf8'));
  }
}

export function checkRepositoryLinks(root = ROOT) {
  const failures = [];
  const anchorCache = new Map();
  const readAnchors = (file) => {
    if (!anchorCache.has(file)) anchorCache.set(file, collectAnchors(fs.readFileSync(file, 'utf8')));
    return anchorCache.get(file);
  };

  walkMarkdown(root, root, (sourceFile, source) => {
    for (const link of collectInlineLinks(source)) {
      const resolved = resolveMarkdownTarget(sourceFile, link.target, root);
      if (!resolved) continue;
      if (!resolved.file) {
        failures.push({ source: path.relative(root, sourceFile), target: link.target, reason: 'local target does not resolve to a Markdown/MDX file or route' });
        continue;
      }
      if (resolved.fragment && !fragmentExists(readAnchors(resolved.file), resolved.fragment)) {
        failures.push({ source: path.relative(root, sourceFile), target: link.target, reason: 'heading fragment #' + resolved.fragment + ' does not exist in ' + path.relative(root, resolved.file) });
      }
    }
  });
  return failures;
}

function run() {
  const failures = checkRepositoryLinks();
  if (failures.length) {
    console.error('Broken Markdown/MDX links:\n' + failures.map((failure) =>
      '- ' + failure.source + ' -> ' + failure.target + ' (' + failure.reason + ')'
    ).join('\n'));
    process.exitCode = 1;
    return;
  }
  console.log('Markdown/MDX paths and heading fragments passed.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run();
