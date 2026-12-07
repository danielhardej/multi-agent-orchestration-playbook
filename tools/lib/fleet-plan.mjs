import { readFileSync } from 'node:fs';
import { validPath, ownsPath, effectiveOverlap } from './paths.mjs';

const tiers = new Set(['reasoning', 'mid', 'lighter', 'session']);
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = value => typeof value === 'string' && value.trim().length > 0;
const compare = (first, second) => first < second ? -1 : first > second ? 1 : 0;

export const fixes = {
  BAD_INPUT: 'Use readable JSON with the documented fields and types.',
  MISSING_FIELD: 'Fill in the required value and replace descriptive check placeholders.',
  BAD_PATH: 'Use an exact repo-relative file or a folder ending in /**.',
  BAD_TIER: 'Use reasoning, mid, lighter or session.', BAD_AGENT: 'Use an @-prefixed custom agent ID.',
  DUPLICATE_ID: 'Give every workstream a unique ID.', WAVE_ORDER: 'Start at wave 0 and number consecutively.',
  ALONE_WAVE_SIZE: 'Give an alone wave exactly one workstream.', OVERLAP: 'Assign one owner or separate waves.',
  SHARED_FILE: 'Exclude the orchestrator-owned path.', FENCED: 'Exclude the protected file from every owner.',
  FENCED_NOT_EXACT: 'List protected files individually, without wildcards.', OUT_OF_SCOPE: 'Remove or exclude the out-of-scope ownership.',
  COMPOUND_CHECK: 'Choose one repo-root command without shell composition.',
  REPO_CHECK_IN_SUBAGENT: 'Use a scoped check; leave the repo check to the orchestrator.',
  NOTHING_PARALLEL: 'Run this wave alone or reconsider the split.', OVER_CONCURRENCY: 'Reduce the wave size or wait for capacity.',
  NO_SHARED_FILES: 'Assign or fence the manifests and lockfile.'
};

export function validatePlan(plan) {
  const result = { errors: [], warnings: [] };
  const error = (code, where, message) => result.errors.push({ code, message, where });
  const warn = (code, where, message) => result.warnings.push({ code, message, where });
  function shape(value, keys, where) {
    if (!object(value)) { error('BAD_INPUT', where, 'Expected an object.'); return false; }
    for (const key of Object.keys(value)) if (!keys.includes(key)) error('BAD_INPUT', `${where}.${key}`, 'Unknown field.');
    return true;
  }
  function string(value, where, required = true) {
    if (value === undefined || value === '') {
      if (required) error('MISSING_FIELD', where, 'Required non-empty value is missing.');
      return false;
    }
    if (typeof value !== 'string') { error('BAD_INPUT', where, 'Expected a string.'); return false; }
    if (!value.trim()) { error('MISSING_FIELD', where, 'Value must not be blank.'); return false; }
    return true;
  }
  function array(value, where, required = true, nonempty = false) {
    if (value === undefined) { if (required) error('MISSING_FIELD', where, 'Required array is missing.'); return false; }
    if (!Array.isArray(value)) { error('BAD_INPUT', where, 'Expected an array.'); return false; }
    if (nonempty && !value.length) error('MISSING_FIELD', where, 'Array must not be empty.');
    return true;
  }
  function paths(value, where, required = true, nonempty = false, fenced = false) {
    if (!array(value, where, required, nonempty)) return;
    value.forEach((path, index) => {
      if (fenced && typeof path === 'string' && path.includes('*')) error('FENCED_NOT_EXACT', `${where}[${index}]`, 'Fence must name an exact file.');
      else if (!validPath(path)) error('BAD_PATH', `${where}[${index}]`, `Invalid path: ${String(path)}.`);
    });
  }
  function tier(value, where) {
    if (string(value, where) && !tiers.has(value)) error('BAD_TIER', where, `Unknown tier: ${value}.`);
  }
  function command(value, where) {
    if (!string(value, where)) return;
    if (/\[[A-Z_]+(?:\s*[:\]])/.test(value)) error('MISSING_FIELD', where, 'Replace the descriptive check placeholder with a working repo-root command.');
    if (/[\r\n\x00]/.test(value)) error('BAD_INPUT', where, 'A check must be a single line.');
  }
  function finish() {
    const sort = (first, second) => compare(`${first.code}\0${first.where}\0${first.message}`, `${second.code}\0${second.where}\0${second.message}`);
    result.errors.sort(sort); result.warnings.sort(sort);
    return result;
  }

  if (!shape(plan, ['name', 'story', 'plan', 'repoCheck', 'fenced', 'outOfScope', 'maxConcurrent', 'orchestrator', 'waves'], 'plan')) return finish();
  if (string(plan.name, 'name') && !kebab.test(plan.name)) error('BAD_INPUT', 'name', 'Name must be kebab-case.');
  string(plan.story, 'story'); command(plan.repoCheck, 'repoCheck');
  if (plan.plan !== undefined && !validPath(plan.plan)) error('BAD_PATH', 'plan', 'Approved plan must be an exact repo-relative file.');
  if (typeof plan.plan === 'string' && plan.plan.endsWith('/**')) error('BAD_PATH', 'plan', 'Approved plan must be an exact file.');
  paths(plan.fenced, 'fenced', true, false, true); paths(plan.outOfScope, 'outOfScope', false);
  if (plan.maxConcurrent !== undefined && (!Number.isInteger(plan.maxConcurrent) || plan.maxConcurrent < 1)) error('BAD_INPUT', 'maxConcurrent', 'Expected a positive integer.');
  if (plan.orchestrator === undefined) error('MISSING_FIELD', 'orchestrator', 'Orchestrator is required.');
  if (shape(plan.orchestrator, ['owns', 'before', 'after', 'modelTier'], 'orchestrator')) {
    paths(plan.orchestrator.owns, 'orchestrator.owns'); tier(plan.orchestrator.modelTier, 'orchestrator.modelTier');
    for (const key of ['before', 'after']) {
      if (array(plan.orchestrator[key], `orchestrator.${key}`, key === 'after', key === 'after')) {
        plan.orchestrator[key].forEach((step, index) => string(step, `orchestrator.${key}[${index}]`));
      }
    }
    if (text(plan.repoCheck) && Array.isArray(plan.orchestrator.after) && !plan.orchestrator.after.some(step => typeof step === 'string' && step.includes(plan.repoCheck))) {
      error('MISSING_FIELD', 'orchestrator.after', 'After steps must include the whole-repo check.');
    }
  }
  const ids = new Set();
  if (array(plan.waves, 'waves', true, true)) plan.waves.forEach((wave, index) => {
    const where = `waves[${index}]`;
    if (!shape(wave, ['wave', 'runs', 'workstreams'], where)) return;
    if (!Number.isInteger(wave.wave) || wave.wave !== index) error('WAVE_ORDER', `${where}.wave`, 'Wave numbers must start at 0 with no gaps.');
    if (!['alone', 'parallel'].includes(wave.runs)) error('BAD_INPUT', `${where}.runs`, 'Use alone or parallel.');
    if (!array(wave.workstreams, `${where}.workstreams`, true, true)) return;
    if (wave.runs === 'alone' && wave.workstreams.length !== 1) error('ALONE_WAVE_SIZE', where, 'An alone wave requires exactly one workstream.');
    if (wave.runs === 'parallel' && wave.workstreams.length === 1) warn('NOTHING_PARALLEL', where, 'This wave has only one workstream.');
    if (wave.runs === 'parallel' && wave.workstreams.length > plan.maxConcurrent) warn('OVER_CONCURRENCY', where, 'Wave exceeds the planned concurrency cap; some requests must wait.');
    wave.workstreams.forEach((stream, streamIndex) => {
      const location = `${where}.workstreams[${streamIndex}]`;
      if (!shape(stream, ['id', 'task', 'owns', 'except', 'doneCheck', 'modelTier', 'agent'], location)) return;
      if (string(stream.id, `${location}.id`)) {
        if (!kebab.test(stream.id)) error('BAD_INPUT', `${location}.id`, 'ID must be kebab-case.');
        if (ids.has(stream.id)) error('DUPLICATE_ID', `${location}.id`, `Repeated ID: ${stream.id}.`);
        ids.add(stream.id);
      }
      string(stream.task, `${location}.task`); paths(stream.owns, `${location}.owns`, true, true);
      paths(stream.except, `${location}.except`, false); command(stream.doneCheck, `${location}.doneCheck`); tier(stream.modelTier, `${location}.modelTier`);
      if (stream.agent !== undefined && (typeof stream.agent !== 'string' || !/^@[a-zA-Z0-9]+(?:[-_][a-zA-Z0-9]+)*$/.test(stream.agent))) error('BAD_AGENT', `${location}.agent`, 'Use an @-prefixed custom agent name.');
      if (text(stream.doneCheck)) {
        if (/(^|[\s;&|])cd(?:\s|$)|&&|[;|<>]/.test(stream.doneCheck)) warn('COMPOUND_CHECK', `${location}.doneCheck`, 'Check contains shell composition or a directory change.');
        if (stream.doneCheck === plan.repoCheck) warn('REPO_CHECK_IN_SUBAGENT', `${location}.doneCheck`, 'Subagent runs the whole-repo check.');
      }
    });
  });
  if (result.errors.some(item => ['BAD_INPUT', 'BAD_PATH'].includes(item.code))) return finish();
  const orchestrator = plan.orchestrator;
  if (!object(orchestrator) || !Array.isArray(orchestrator.owns) || !Array.isArray(plan.fenced) || !Array.isArray(plan.waves)) return finish();
  if (!orchestrator.owns.length && !plan.fenced.length) warn('NO_SHARED_FILES', 'orchestrator.owns', 'Who owns the manifest and lockfile?');
  for (const path of plan.fenced.filter(path => validPath(path) && !path.endsWith('/**'))) {
    if (ownsPath(orchestrator, path)) error('FENCED', 'orchestrator.owns', `Orchestrator owns fenced file ${path}.`);
  }
  plan.waves.forEach((wave, index) => {
    if (!Array.isArray(wave.workstreams)) return;
    const streams = wave.workstreams.filter(stream => object(stream) && Array.isArray(stream.owns) && (stream.except === undefined || Array.isArray(stream.except)));
    streams.forEach((stream, streamIndex) => {
      const where = `waves[${index}].workstreams[${wave.workstreams.indexOf(stream)}].owns`;
      for (const path of orchestrator.owns) if (ownsPath(stream, path)) error('SHARED_FILE', where, `${stream.id} owns orchestrator path ${path}.`);
      for (const path of plan.fenced.filter(path => validPath(path) && !path.endsWith('/**'))) if (ownsPath(stream, path)) error('FENCED', where, `${stream.id} owns fenced file ${path}.`);
      for (const path of plan.outOfScope ?? []) if (ownsPath(stream, path)) error('OUT_OF_SCOPE', where, `${stream.id} owns out-of-scope path ${path}.`);
      if (wave.runs !== 'parallel') return;
      for (const other of streams.slice(streamIndex + 1)) {
        for (const owned of stream.owns) for (const second of other.owns) {
          if (effectiveOverlap(owned, second, stream.except, other.except)) error('OVERLAP', where, `${stream.id} (${owned}) overlaps ${other.id} (${second}).`);
        }
      }
    });
  });
  return finish();
}

export function loadPlan(path) {
  try {
    const plan = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
    return { plan, result: validatePlan(plan) };
  } catch (error) {
    return { result: { errors: [{ code: 'BAD_INPUT', where: String(path ?? 'input'), message: error.message }], warnings: [] } };
  }
}

export function exitCode(result) {
  return result.errors.some(item => item.code === 'BAD_INPUT') ? 2 : result.errors.length ? 1 : 0;
}

export function humanResult(result) {
  const lines = [];
  for (const [severity, items] of [['ERROR', result.errors], ['WARNING', result.warnings]]) {
    for (const item of items) lines.push(`${severity} ${item.code} ${item.where}: ${item.message} Fix: ${fixes[item.code]}`);
  }
  lines.push(`${result.errors.length} errors, ${result.warnings.length} warnings`);
  return `${lines.join('\n')}\n`;
}