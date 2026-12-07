import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (...args) => spawnSync(process.execPath, ['tools/check-ownership.mjs', ...args], { encoding: 'utf8' });
const fixture = name => `tests/fixtures/plans/${name}.json`;
const cases = [
  ['parallel-overlap', 1, 'OVERLAP'], ['sequential-reuse', 0], ['fenced-file', 1, 'FENCED'],
  ['fenced-folder', 1, 'FENCED_NOT_EXACT'], ['alone-size', 1, 'ALONE_WAVE_SIZE'],
  ['bad-path', 1, 'BAD_PATH'], ['missing-check', 1, 'MISSING_FIELD'], ['bad-tier', 1, 'BAD_TIER'],
  ['bad-agent', 1, 'BAD_AGENT'], ['duplicate-id', 1, 'DUPLICATE_ID'], ['wave-gap', 1, 'WAVE_ORDER'],
  ['out-of-scope', 1, 'OUT_OF_SCOPE'], ['compound-check', 0, 'COMPOUND_CHECK'],
  ['one-parallel', 0, 'NOTHING_PARALLEL'], ['over-concurrency', 0, 'OVER_CONCURRENCY'],
  ['repo-check', 0, 'REPO_CHECK_IN_SUBAGENT'], ['no-shared-files', 0, 'NO_SHARED_FILES'],
  ['not-json', 2, 'BAD_INPUT'], ['top-level-array', 2, 'BAD_INPUT']
];

for (const [name, status, code] of cases) {
  test(`check: ${name}`, () => {
    const result = run(fixture(name));
    assert.equal(result.status, status, result.stderr + result.stdout);
    if (code) assert.ok(result.stdout.includes(code), result.stdout + result.stderr);
    if (status === 0) assert.match(result.stdout, /0 errors/);
  });
}

for (const path of ['examples/money-type/fleet-plan.json', 'examples/fleet-demo.fleet-plan.json']) {
  test(`check: clean ${path}`, () => {
    const result = run(path);
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.match(result.stdout, /0 errors, 0 warnings/);
  });
}

test('check: exercise answer exposes the descriptive docs-check placeholder', () => {
  const result = run('exercises/correlation-id/model-answer.fleet-plan.json', '--json');
  assert.equal(result.status, 1, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.errors.map(item => item.code), ['MISSING_FIELD']);
  assert.match(report.errors[0].where, /doneCheck/);
  assert.deepEqual(report.warnings, []);
});

test('check: exercise red flag reports overlapping shared lockfile owners', () => {
  const result = run('exercises/correlation-id/red-flag.fleet-plan.json');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stdout, /OVERLAP/);
  assert.match(result.stdout, /SHARED_FILE/);
});

test('check: JSON counts match stable human diagnostics', () => {
  const human = run(fixture('parallel-overlap'));
  const json = run(fixture('parallel-overlap'), '--json');
  assert.equal(json.status, 1, json.stderr);
  const report = JSON.parse(json.stdout);
  assert.ok(report.errors.length > 0);
  assert.match(human.stdout, new RegExp(`${report.errors.length} errors?, ${report.warnings.length} warnings?`));
  assert.equal(json.stdout, run(fixture('parallel-overlap'), '--json').stdout);
  for (const item of [...report.errors, ...report.warnings]) {
    assert.equal(typeof item.where, 'string');
    assert.equal(typeof item.message, 'string');
    assert.ok(human.stdout.includes(item.code));
  }
});

test('check: exclusions subtract folders, not prefix siblings; orchestrator obeys fences', () => {
  const directory = mkdtempSync(join(tmpdir(), 'fleet-paths-'));
  try {
    const plan = JSON.parse(readFileSync(fixture('parallel-overlap'), 'utf8'));
    plan.waves[0].workstreams[0].except = ['services/billing/**'];
    const path = join(directory, 'plan.json');
    writeFileSync(path, JSON.stringify(plan));
    assert.equal(run(path).status, 0);
    plan.waves[0].workstreams[0].except = ['services/billing-extra/**'];
    writeFileSync(path, JSON.stringify(plan));
    assert.match(run(path).stdout, /OVERLAP/);
    plan.orchestrator.owns = ['services/billing/src/billingRun.ts'];
    plan.fenced = ['services/billing/src/billingRun.ts'];
    writeFileSync(path, JSON.stringify(plan));
    assert.match(run(path).stdout, /FENCED.*orchestrator/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('check: missing input and unknown arguments are invalid input', () => {
  assert.equal(run().status, 2);
  assert.equal(run('does-not-exist.json').status, 2);
  assert.equal(run(fixture('sequential-reuse'), '--unknown').status, 2);
});