import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkRepositoryLinks, collectAnchors } from './check-links.mjs';

const temporaryDirectories = [];

function createFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'codexveer-links-'));
  temporaryDirectories.push(root);
  fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
  fs.mkdirSync(path.join(root, 'website/src/content/docs'), { recursive: true });
  return root;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('collectAnchors', () => {
  it('collects explicit IDs, generated slugs, duplicate headings and Setext headings', () => {
    const anchors = collectAnchors([
      '# Main title',
      '## Explicit title {#custom-id}',
      '## Repeat',
      '## Repeat',
      'Setext title',
      '---',
    ].join('\n'));

    expect(anchors).toEqual(new Set(['main-title', 'custom-id', 'repeat', 'repeat-1', 'setext-title']));
  });

  it('does not treat headings inside fenced code as anchors', () => {
    const anchors = collectAnchors('~~~md\n## Fake heading {#fake}\n~~~\n\n# Real heading');
    expect(anchors.has('fake')).toBe(false);
    expect(anchors.has('real-heading')).toBe(true);
  });
});

describe('checkRepositoryLinks', () => {
  it('validates same-file, cross-file and mirrored website-route fragments', () => {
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
    expect(checkRepositoryLinks(root)).toEqual([]);
  });

  it('reports missing files and missing same-file/cross-file fragments', () => {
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
    expect(failures).toHaveLength(3);
    expect(failures.map((failure) => failure.target)).toEqual(['#not-here', './absent.md', './other.md#missing-anchor']);
  });

  it('recognises explicit IDs', () => {
    const root = createFixture();
    fs.writeFileSync(path.join(root, 'docs/index.md'), '[jump](./part.md#part-iii)\n');
    fs.writeFileSync(path.join(root, 'docs/part.md'), '# Part Three {#part-iii}\n');
    expect(checkRepositoryLinks(root)).toEqual([]);
  });
});
