import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { checkRepositoryLinks, collectAnchors } from './check-links.mjs';

const temporaryDirectories = [];

function createFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'codexveer-links-'));
  temporaryDirectories.push(root);
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(root, 'website/src/content/docs'), { recursive: true });
  return root;
}

test.after(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('collects explicit IDs, generated slugs, duplicate headings and Setext headings', () => {
  const anchors = collectAnchors([
    '# Main title',
    '## Explicit title {#custom-id}',
    '## Repeat',
    '## Repeat',
    'Setext title',
    '---',
  ].join('\n'));
  assert.deepEqual(
    [...anchors].sort(),
    ['custom-id', 'explicit-title', 'main-title', 'repeat', 'repeat-1', 'setext-title'].sort(),
  );
});

test('does not treat headings inside fenced code as anchors', () => {
  const anchors = collectAnchors('~~~md\n## Fake heading {#fake}\n~~~\n\n# Real heading');
  assert.equal(anchors.has('fake'), false);
  assert.equal(anchors.has('real-heading'), true);
});

test('validates same-file, cross-file and mirrored website-route fragments', () => {
  const root = createFixture();
  const source = path.join(root, 'docs/index.md');
  const target = path.join(root, 'docs/guide.md');
  const websiteTarget = path.join(root, 'website/src/content/docs/tutorial/index.md');
  fs.mkdirSync(path.dirname(websiteTarget), { recursive: true });

  fs.writeFileSync(source, [
    '# Entry {#entry}',
    '[same file](#entry)',
    '[cross file](./guide.md#deep-section)',
    '[website source route](/source/website/src/content/docs/tutorial/)',
    '[website route](/tutorial/#tutorial-start)',
    '~~~md',
    '[fake link](./missing.md#nope)',
    '~~~',
  ].join('\n'));
  fs.writeFileSync(target, '## Deep Section\n');
  fs.writeFileSync(websiteTarget, '# Tutorial start {#tutorial-start}\n');
  assert.deepEqual(checkRepositoryLinks(root), []);
});

test('reports missing files and missing same-file/cross-file fragments', () => {
  const root = createFixture();
  const source = path.join(root, 'docs/index.md');
  fs.writeFileSync(source, [
    '# Present',
    '[missing same-file](#not-here)',
    '[missing page](./absent.md)',
    '[missing fragment](./other.md#missing-anchor)',
  ].join('\n'));
  fs.writeFileSync(path.join(root, 'docs/other.md'), '# A real heading\n');

  const failures = checkRepositoryLinks(root);
  assert.equal(failures.length, 3);
  assert.deepEqual(failures.map((failure) => failure.target), [
    '#not-here',
    './absent.md',
    './other.md#missing-anchor',
  ]);
});

test('recognises explicit heading IDs', () => {
  const root = createFixture();
  fs.writeFileSync(path.join(root, 'docs/index.md'), '[jump](./part.md#part-iii)\n');
  fs.writeFileSync(path.join(root, 'docs/part.md'), '# Part Three {#part-iii}\n');
  assert.deepEqual(checkRepositoryLinks(root), []);
});

test('stays fast on a long run of backslashes and drops nested comment markers', () => {
  const root = createFixture();
  fs.writeFileSync(path.join(root, 'docs/a.md'), '[](' + '\\!'.repeat(40) + '\n');
  const started = Date.now();
  assert.deepEqual(checkRepositoryLinks(root), []);
  assert.ok(Date.now() - started < 1000);
  assert.deepEqual([...collectAnchors('<!<!-- -->-- x -->\n# Kept')], ['kept']);
});
