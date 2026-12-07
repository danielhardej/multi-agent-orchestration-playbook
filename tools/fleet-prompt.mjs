import { writeFileSync } from 'node:fs';
import { loadPlan, exitCode, humanResult } from './lib/fleet-plan.mjs';

const bashQuote = value => `'${value.replaceAll("'", "'\"'\"'")}'`;
const powershellQuote = value => `'${value.replaceAll("'", "''")}'`;

function generate(plan, path, credits) {
  const prompt = [`/fleet Implement the approved plan${plan.plan ? ` in ${plan.plan}` : ''}.`];
  if (plan.orchestrator.before?.length) prompt.push(`Before wave 0, you (the orchestrator): ${plan.orchestrator.before.join(' ')}`);
  const rows = [];
  const checks = [];
  for (const wave of plan.waves) {
    prompt.push(wave.runs === 'alone' ? `Wave ${wave.wave} runs alone:` : `Wave ${wave.wave} runs in parallel, one subagent per workstream${wave.wave ? `, after wave ${wave.wave - 1} passes` : ''}:`);
    for (const stream of wave.workstreams) {
      prompt.push(`- ${stream.id}${stream.agent ? ` (use the ${stream.agent} agent)` : ''}: ${stream.task} Edit only ${stream.owns.join(' and ')}${stream.except?.length ? `, never ${stream.except.join(' or ')}` : ''}. Check: ${stream.doneCheck}`);
      rows.push(`| ${stream.id} | ${wave.wave} | ${stream.modelTier} | ${stream.agent ?? 'none'} |`);
      checks.push(stream.doneCheck);
    }
  }
  prompt.push("Rules for every subagent: run your check from the repo root, exactly as written, with no cd, pipes or extra flags. Don't add or change dependencies. Don't edit files outside your own paths; if you need to, stop and say why. Stop when your check passes.");
  for (const [label, paths] of [['Never edit', plan.fenced], ['Out of scope', plan.outOfScope], ['Only you, the orchestrator, edit', plan.orchestrator.owns]]) {
    if (paths?.length) prompt.push(`${label}: ${paths.join(', ')}.`);
  }
  prompt.push(`When every wave is done: ${plan.orchestrator.after.join(' ')} Summarise what each workstream changed and list any file changed outside its own paths.`);
  const allow = ['write'];
  for (const check of new Set([...checks, plan.repoCheck])) allow.push(`shell(${check})`, `shell(${check}:*)`);
  allow.push('shell(git status)', 'shell(git diff)', 'shell(git diff:*)');
  const deny = ['shell(git push)', 'shell(git push:*)', ...plan.fenced.map(file => `write(${file})`)];
  const permissions = quote => `--allow-tool=${quote(allow.join(', '))} --deny-tool=${quote(deny.join(', '))}`;
  const headless = quote => `copilot --fleet -p ${quote(prompt.join('\n').slice(7))} ${permissions(quote)}${credits === undefined ? '' : ` --max-ai-credits=${credits}`}`;
  const lines = [
    `# Fleet prompt: ${plan.name}`, `<!-- Generated from ${path.replaceAll('\\', '/')}. Do not edit by hand. -->`, '',
    'Use this generated prompt after approving your plan in the target repo.', '', '## Before you start', '',
    `Commit your branch. Switch to plan mode with Shift+Tab and get the plan${plan.plan ? ` in ${plan.plan}` : ''} approved. Choose the session model with /model and keep it for the whole run.`,
    ...(credits === undefined ? [] : ['', `Set /limits set max-ai-credits ${credits}. This cap is your chosen input, not a measured result.`]),
    '', '## The /fleet prompt', '', '```text', ...prompt, '```', '', '## Launch command', '',
    '```bash', `copilot ${permissions(bashQuote)}`, '```', '',
    'Permission rules apply to every subagent equally. Ownership between workstreams lives in the prompt and in review, not in the rules.', '',
    '## Headless form', '', '```bash', headless(bashQuote), '```', '',
    'In PowerShell, use this form instead:', '', '```powershell', headless(powershellQuote), '```', '',
    '## Model tiers', '', '| Workstream | Wave | Tier | Agent |', '| --- | --- | --- | --- |', ...rows,
    `| orchestrator | after all waves | ${plan.orchestrator.modelTier} | none |`, '',
    'Set subagent models with /subagents before you start; keep the session model unchanged.', ''
  ];
  return lines.join('\n');
}

try {
  const args = process.argv.slice(2);
  const path = args.shift();
  if (!path || path.startsWith('--')) throw new Error('Usage: node tools/fleet-prompt.mjs <plan.json> [--credits N] [--out FILE]');
  let credits, out;
  while (args.length) {
    const flag = args.shift(), value = args.shift();
    if (value === undefined || value.startsWith('--')) throw new Error(`Missing value for ${flag}.`);
    if (flag === '--credits' && credits === undefined) {
      credits = Number(value);
      if (!value.trim() || !Number.isFinite(credits) || credits < 30) throw new Error('Credits must be a finite number of at least 30.');
    } else if (flag === '--out' && out === undefined) out = value;
    else throw new Error(`Unknown or repeated option: ${flag}.`);
  }
  const { plan, result } = loadPlan(path);
  if (result.errors.length) { process.stdout.write(humanResult(result)); process.exitCode = exitCode(result); }
  else {
    if (result.warnings.length) process.stderr.write(humanResult(result));
    const markdown = generate(plan, path, credits);
    if (out !== undefined) writeFileSync(out, markdown, 'utf8');
    else process.stdout.write(markdown);
  }
} catch (error) { process.stdout.write(`BAD_INPUT: ${error.message}\n`); process.exitCode = 2; }