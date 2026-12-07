import { loadPlan, exitCode, humanResult } from './lib/fleet-plan.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const paths = args.filter(arg => arg !== '--json');
const loaded = paths.length === 1 && !paths[0].startsWith('--') && args.filter(arg => arg === '--json').length <= 1
  ? loadPlan(paths[0])
  : { result: { errors: [{ code: 'BAD_INPUT', where: 'arguments', message: 'Usage: node tools/check-ownership.mjs <plan.json> [--json]' }], warnings: [] } };
process.stdout.write(json ? `${JSON.stringify(loaded.result, null, 2)}\n` : humanResult(loaded.result));
process.exitCode = exitCode(loaded.result);