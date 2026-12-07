import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const tool = resolve('tools/kit-lint.mjs');
function withFolder(files, callback) {
  const directory = mkdtempSync(join(tmpdir(), 'fleet-lint-'));
  try {
    for (const [name, content] of Object.entries(files)) {
      const path = join(directory, name);
      mkdirSync(resolve(path, '..'), { recursive: true });
      writeFileSync(path, content);
    }
    callback(directory);
  } finally { rmSync(directory, { recursive: true, force: true }); }
}
const run = (directory, ...args) => spawnSync(process.execPath, [tool, ...args], { cwd: directory, encoding: 'utf8' });

for (const [name, files, pattern] of [
  ['broken relative link', { 'README.md': '[missing](missing.md)' }, /LINK/],
  ['emoji', { 'README.md': '\u{1F600}' }, /EMOJI/],
  ['unlisted external link', { 'README.md': '[invalid](https://invalid.example)' }, /EXTERNAL_LINK/],
  ['malformed JSON', { 'data.json': '{' }, /JSON/],
  ['prompt file', { 'bad.prompt.md': 'Not allowed.' }, /PROMPT_FILE/],
  ['unequal CSV rows', { 'data.csv': 'first,second\none\n' }, /CSV/]
]) {
  test(`lint: ${name}`, () => withFolder(files, directory => {
    const result = run(directory);
    assert.equal(result.status, 1, result.stderr + result.stdout);
    assert.match(result.stdout, pattern);
  }));
}

test('lint: cross-folder broken link is a warning only in scoped mode', () => {
  withFolder({ 'part/README.md': '[later](../other/README.md)' }, directory => {
    const result = run(directory, 'part');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /WARNING.*LINK/);
    assert.match(result.stdout, /0 errors, 1 warning/);
    assert.equal(run(directory).status, 1);
  });
});

test('lint: clean folder, permitted URL, anchor and quoted CSV', () => {
  withFolder({
    'README.md': '[page](docs/page.md#section) [docs](https://docs.github.com/en/copilot/tutorials/optimize-ai-usage)',
    'docs/page.md': 'A clean document.', 'data.json': '{"valid":true}', 'data.csv': 'first,second\r\n"one,two","say ""yes"""\r\n'
  }, directory => {
    const result = run(directory);
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.match(result.stdout, /0 errors, 0 warnings/);
  });
});

test('lint: ignores prescribed paths and approved sample repo; unreadable input exits 2', () => {
  withFolder({
    'README.md': 'Clean.', 'node_modules/bad.json': '{', '.git/bad.json': '{',
    'tests/fixtures/bad.json': '{', 'KIT-BRIEF.md': '\u{1F600}', 'meter-platform/bad.json': '{'
  }, directory => {
    assert.equal(run(directory).status, 0);
    assert.equal(run(directory, 'does-not-exist').status, 2);
  });
});