import { readFileSync, readdirSync, lstatSync, existsSync } from 'node:fs';
import { resolve, relative, dirname, extname, sep } from 'node:path';
import { parseCsv } from './lib/csv.mjs';

const allowed = new Set(JSON.parse(readFileSync(new URL('./allowed-links.json', import.meta.url), 'utf8')));
const root = process.cwd(), args = process.argv.slice(2), scoped = args.length > 0;
const selections = (scoped ? args : ['.']).map(path => resolve(path));
const issues = [], files = new Set();
const inside = (path, base) => path === base || path.startsWith(`${base}${sep}`);
const normal = path => relative(root, path).replaceAll('\\', '/');

function issue(code, path, message, warning = false) { issues.push({ code, path: normal(path), message, warning }); }
function ignored(path) {
  const parts = normal(path).split('/');
  return parts.includes('node_modules') || parts.includes('.git') || parts[0] === 'meter-platform'
    || normal(path) === 'KIT-BRIEF.md' || inside(path, resolve(root, 'tests/fixtures'));
}
function walk(path) {
  if (ignored(path)) return;
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) return;
  if (stat.isDirectory()) for (const entry of readdirSync(path).sort()) walk(resolve(path, entry));
  else if (['.md', '.json', '.csv'].includes(extname(path).toLowerCase())) files.add(path);
}

function link(path, target) {
  if (/^https?:\/\//i.test(target)) {
    if (!allowed.has(target)) issue('EXTERNAL_LINK', path, `External link is not permitted: ${target}`);
    return;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) { issue('EXTERNAL_LINK', path, `Unsupported external link: ${target}`); return; }
  const destination = target.split('#')[0];
  if (!destination) return;
  let decoded;
  try { decoded = decodeURIComponent(destination); } catch { issue('LINK', path, `Invalid encoded link: ${target}`); return; }
  const resolved = resolve(dirname(path), decoded);
  if (!existsSync(resolved)) issue('LINK', path, `Broken relative link: ${target}`, scoped && !selections.some(selection => inside(resolved, selection)));
}

function lint(path) {
  const content = readFileSync(path, 'utf8');
  if (/\p{Extended_Pictographic}|\p{Regional_Indicator}|[0-9#*]\uFE0F?\u20E3/u.test(content)) issue('EMOJI', path, 'Remove emoji.');
  if (path.toLowerCase().endsWith('.prompt.md')) issue('PROMPT_FILE', path, 'Use plain Markdown, not a .prompt.md file.');
  if (extname(path) === '.json') {
    try { JSON.parse(content); } catch (error) { issue('JSON', path, error.message); }
  }
  if (extname(path) === '.csv') {
    try {
      const records = parseCsv(content);
      for (const record of records) if (record.fields.length !== records[0].fields.length) issue('CSV', path, `Field count differs on line ${record.line}.`);
    } catch (error) { issue('CSV', path, error.message); }
  }
  if (extname(path) === '.md') {
    for (const match of content.matchAll(/!?\[[^\]\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))(?:\s+["'][^\n]*?["'])?\s*\)/g)) link(path, match[1] ?? match[2]);
    for (const match of content.matchAll(/^\s*\[[^\]]+\]:\s*<?([^\s>]+)>?/gm)) link(path, match[1]);
  }
  for (const match of content.matchAll(/https?:\/\/[^\s<>"'`\])]+/g)) {
    const url = match[0].replace(/[.,;]+$/, '');
    if (!allowed.has(url)) issue('EXTERNAL_LINK', path, `External link is not permitted: ${url}`);
  }
}

try {
  for (const selection of selections) walk(selection);
  for (const path of [...files].sort()) lint(path);
  const unique = [...new Map(issues.map(item => [JSON.stringify(item), item])).values()];
  unique.sort((first, second) => `${first.path}:${first.code}:${first.message}`.localeCompare(`${second.path}:${second.code}:${second.message}`));
  for (const item of unique) process.stdout.write(`${item.warning ? 'WARNING' : 'ERROR'} ${item.code} ${item.path}: ${item.message}\n`);
  const errors = unique.filter(item => !item.warning).length, warnings = unique.length - errors;
  process.stdout.write(`${errors} errors, ${warnings} warnings\n`);
  process.exitCode = errors ? 1 : 0;
} catch (error) { process.stdout.write(`BAD_INPUT: ${error.message}\n`); process.exitCode = 2; }