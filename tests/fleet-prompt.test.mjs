import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const money = 'examples/money-type/fleet-plan.json';
const run = (...args) => spawnSync(process.execPath, ['tools/fleet-prompt.mjs', ...args], { encoding: 'utf8' });

test('prompt: independent Money golden matches byte for byte', () => {
  const result = run(money);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, readFileSync('examples/money-type/fleet-prompt.md', 'utf8'));
});

test('prompt: demo permissions include exact checks, stems and fences', () => {
  const result = run('examples/fleet-demo.fleet-plan.json');
  assert.equal(result.status, 0, result.stderr);
  for (const rule of ['shell(npx vitest run services/readings)', 'shell(npm run verify:*)',
    'write(services/billing/src/billingRun.ts)', 'write(package.json)', 'write(package-lock.json)']) {
    assert.ok(result.stdout.includes(rule), rule);
  }
  assert.match(result.stdout, /Wave 0 runs in parallel, one subagent per workstream:/);
});

test('prompt: rejects red flag and unresolved docs-check placeholder', () => {
  const red = run('exercises/correlation-id/red-flag.fleet-plan.json');
  assert.equal(red.status, 1, red.stderr);
  assert.match(red.stdout, /OVERLAP/);
  assert.ok(!red.stdout.includes('## Launch command'));
  assert.equal(run('exercises/correlation-id/model-answer.fleet-plan.json').status, 1);
});

test('prompt: caps appear in both launch forms and below-minimum caps fail', () => {
  const result = run(money, '--credits', '120');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\/limits set max-ai-credits 120/);
  assert.match(result.stdout, /--max-ai-credits=120/);
  assert.equal(run(money, '--credits', '10').status, 2);
  assert.equal(run(money, '--credits', 'NaN').status, 2);
});

test('prompt: bash single-quote syntax round-trips independently; PowerShell doubles quotes', () => {
  const result = run('tests/fixtures/plans/quoted-task.json');
  assert.equal(result.status, 0, result.stderr);
  const prompt = result.stdout.match(/```text\n\/fleet ([\s\S]*?)\n```/)[1];
  const headless = result.stdout.match(/```bash\n(copilot --fleet[\s\S]*?)\n```/)[1];
  const encoded = headless.slice(headless.indexOf('-p ') + 3, headless.indexOf(' --allow-tool='));
  assert.ok(encoded.startsWith("'") && encoded.endsWith("'"));
  const fragments = encoded.slice(1, -1).split("'\"'\"'");
  for (const fragment of fragments) assert.ok(!fragment.includes("'"));
  assert.equal(fragments.join("'"), prompt);
  assert.match(result.stdout, /owner''s/);
});

test('prompt: --out writes only requested temp file and is deterministic', () => {
  const directory = mkdtempSync(join(tmpdir(), 'fleet-prompt-'));
  try {
    const path = join(directory, 'prompt.md');
    const result = run(money, '--out', path);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, '');
    assert.deepEqual(readdirSync(directory), ['prompt.md']);
    assert.equal(readFileSync(path, 'utf8'), run(money).stdout);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('prompt: missing input and invalid options fail without writing', () => {
  assert.equal(run().status, 2);
  assert.equal(run(money, '--out').status, 2);
  assert.equal(run(money, '--unknown').status, 2);
});