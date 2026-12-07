import { readFileSync } from 'node:fs';
import { parseCsv } from './lib/csv.mjs';

const columns = ['date', 'task', 'mode', 'workstreams', 'session_model', 'subagent_model', 'elapsed_min', 'credits', 'review_min', 'rework_commits', 'notes'];
const numeric = ['elapsed_min', 'credits', 'review_min', 'rework_commits', 'workstreams'];

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function summary(rows) {
  const names = [...new Set(rows.map(row => row.task))].sort();
  return { tasks: names.map(task => {
    const modes = {};
    for (const mode of ['single', 'fleet']) {
      const runs = rows.filter(row => row.task === task && row.mode === mode);
      if (!runs.length) continue;
      modes[mode] = { runs: runs.length };
      for (const key of ['elapsed_min', 'credits', 'review_min', 'rework_commits']) modes[mode][key] = runs.reduce((total, row) => total + Number(row[key]), 0) / runs.length;
      modes[mode].usd = modes[mode].credits * 0.01;
    }
    return { task, modes };
  }) };
}

function percentage(before, after) {
  if (before === 0) return 'n/a';
  const change = Math.round((after - before) / before * 100);
  return `${change < 0 ? '−' : change > 0 ? '+' : ''}${Math.abs(change)}%`;
}

function render(report) {
  if (!report.tasks.length) return 'No runs logged yet.\n';
  const lines = [];
  for (const { task, modes } of report.tasks) {
    lines.push(`Task: ${task}`, '| Mode | Runs | Avg elapsed (min) | Avg credits | Avg US$ | Avg review (min) | Avg rework |', '| --- | --- | --- | --- | --- | --- | --- |');
    for (const [mode, values] of Object.entries(modes)) lines.push(`| ${mode} | ${values.runs} | ${values.elapsed_min.toFixed(1)} | ${values.credits.toFixed(1)} | ${values.usd.toFixed(2)} | ${values.review_min.toFixed(1)} | ${values.rework_commits.toFixed(1)} |`);
    if (modes.single && modes.fleet) {
      const comparison = (key, label, unit = '') => `${label} ${modes.single[key].toFixed(1)} → ${modes.fleet[key].toFixed(1)}${unit} (${percentage(modes.single[key], modes.fleet[key])})`;
      lines.push(`Fleet vs single: ${comparison('elapsed_min', 'elapsed', ' min')}, ${comparison('credits', 'credits')}, ${comparison('review_min', 'review', ' min')}`);
    } else lines.push(`No ${modes.single ? 'fleet' : 'single'} run logged yet.`);
    lines.push('');
  }
  return `${lines.join('\n')}\n`;
}

try {
  const args = process.argv.slice(2), json = args.includes('--json');
  const paths = args.filter(arg => arg !== '--json');
  if (paths.length !== 1 || paths[0].startsWith('--') || args.filter(arg => arg === '--json').length > 1) throw new Error('Usage: node tools/cost-summary.mjs <cost-log.csv> [--json]');
  const records = parseCsv(readFileSync(paths[0], 'utf8'));
  const header = records.shift()?.fields ?? [];
  const missing = columns.filter(column => !header.includes(column));
  if (missing.length) throw new Error(`Missing required columns: ${missing.join(', ')}.`);
  if (new Set(header).size !== header.length) throw new Error('Duplicate CSV header columns.');
  const errors = [], rows = [];
  for (const record of records) {
    const fail = message => errors.push({ line: record.line, message });
    if (record.fields.length !== header.length) { fail('Field count does not match the header.'); continue; }
    const row = Object.fromEntries(header.map((column, index) => [column, record.fields[index]]));
    if (!validDate(row.date)) fail('date must be a valid YYYY-MM-DD date.');
    if (!row.task.trim()) fail('task must not be blank.');
    if (!['single', 'fleet'].includes(row.mode)) fail('mode must be single or fleet.');
    for (const column of numeric) {
      const value = Number(row[column]);
      if (!row[column].trim() || !Number.isFinite(value) || value < 0 || (['workstreams', 'rework_commits'].includes(column) && !Number.isInteger(value))) fail(`${column} must be a non-negative ${['workstreams', 'rework_commits'].includes(column) ? 'whole number' : 'number'}.`);
    }
    if (Number(row.workstreams) < 1 || (row.mode === 'single' && Number(row.workstreams) !== 1)) fail('workstreams must be at least 1, and exactly 1 for single mode.');
    rows.push(row);
  }
  if (errors.length) {
    process.stdout.write(json ? `${JSON.stringify({ errors }, null, 2)}\n` : `${errors.map(error => `ERROR line ${error.line}: ${error.message}`).join('\n')}\n`);
    process.exitCode = 1;
  } else {
    const report = summary(rows);
    process.stdout.write(json ? `${JSON.stringify(report, null, 2)}\n` : render(report));
  }
} catch (error) { process.stdout.write(`BAD_INPUT: ${error.message}\n`); process.exitCode = 2; }