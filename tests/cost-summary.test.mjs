import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const run = (...args) => spawnSync(process.execPath, ['tools/cost-summary.mjs', ...args], { encoding: 'utf8' });
const fixture = name => `tests/fixtures/costs/${name}.csv`;
const header = 'date,task,mode,workstreams,session_model,subagent_model,elapsed_min,credits,review_min,rework_commits,notes';

test('cost: exact neutral illustrative pair and dollar values', () => {
  const result = run(fixture('valid-pair'));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1\.80/);
  assert.match(result.stdout, /2\.60/);
  assert.ok(result.stdout.includes('Fleet vs single: elapsed 42.0 → 18.0 min (−57%), credits 180.0 → 260.0 (+44%), review 20.0 → 25.0 min (+25%)'));
  assert.ok(!/saved|saving/i.test(result.stdout));
});

test('cost: multiple runs give correct rounded averages', () => {
  const result = run(fixture('averages'), '--json');
  assert.equal(result.status, 0, result.stderr);
  const task = JSON.parse(result.stdout).tasks[0];
  assert.equal(task.modes.single.runs, 2);
  assert.equal(task.modes.single.elapsed_min, 40);
  assert.equal(task.modes.single.credits, 200);
  assert.equal(task.modes.fleet.elapsed_min, 20);
  assert.equal(task.modes.fleet.usd, 3);
});

test('cost: invalid mode on line 3 gives no summary', () => {
  const result = run(fixture('invalid-mode'));
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stdout, /line 3/);
  assert.ok(!result.stdout.includes('Avg elapsed'));
});

test('cost: missing column is invalid input', () => {
  const result = run(fixture('missing-column'));
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stdout, /notes/);
});

test('cost: quoted comma, escaped quotes and CRLF parse', () => {
  const result = run(fixture('quoted-notes'));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /No fleet run logged yet\./);
});

test('cost: single-only and header-only messages', () => {
  assert.match(run(fixture('single-only')).stdout, /No fleet run logged yet\./);
  const result = run(fixture('header-only'));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, 'No runs logged yet.\n');
});

test('cost: every row constraint rejects invalid values; zero baselines stay neutral', () => {
  const directory = mkdtempSync(join(tmpdir(), 'fleet-cost-'));
  try {
    const path = join(directory, 'cost.csv');
    const row = ['2026-12-07', 'Illustrative task', 'single', '1', 'session', '', '0', '0', '0', '0', 'Illustrative'];
    for (const [column, value] of [[0, '2026-02-30'], [2, 'other'], [3, '2'], [3, '0'], [3, '1.5'],
      [6, '-1'], [7, 'Infinity'], [8, ''], [9, '-1'], [9, '0.5']]) {
      const invalid = [...row]; invalid[column] = value;
      writeFileSync(path, `${header}\n${invalid.join(',')}\n`);
      const result = run(path);
      assert.equal(result.status, 1, result.stderr + result.stdout);
      assert.match(result.stdout, /line 2/);
      assert.ok(!result.stdout.includes('Avg elapsed'));
    }
    const fleet = [...row]; fleet[2] = 'fleet'; fleet[3] = '3';
    writeFileSync(path, `${header}\n${fleet.join(',')}\n`);
    assert.match(run(path).stdout, /No single run logged yet\./);
    writeFileSync(path, `${header}\n${row.join(',')}\n${fleet.join(',')}\n`);
    const result = run(path);
    assert.equal(result.status, 0);
    assert.ok(!/NaN|Infinity/.test(result.stdout));
    assert.match(result.stdout, /n\/a/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('cost: unreadable input and unknown flags exit 2', () => {
  assert.equal(run('does-not-exist.csv').status, 2);
  assert.equal(run(fixture('valid-pair'), '--unknown').status, 2);
});