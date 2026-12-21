import { readFileSync } from 'node:fs';
import { select, cost } from './select.mjs';

const args = process.argv.slice(2);
const i = args.indexOf('--changed');
const changed = (i === -1 ? 'payments' : args[i + 1]).split(',');
const suite = JSON.parse(readFileSync('data/suite.json', 'utf8')).tests;
const dependsOn = JSON.parse(readFileSync('data/areas.json', 'utf8')).dependsOn;

const selection = select({ tests: suite, changedAreas: changed, dependsOn, strategy: 'both+risk' });
const c = cost(selection, suite);

console.log(`changed: ${changed.join(', ')}`);
console.log(`reaches: ${selection.reach.join(', ')}`);
console.log('');
for (const test of selection.selected) {
  console.log(`${test.id} ${test.priority} ${test.name} - ${test.reasons.join('; ')}`);
}
console.log('');
console.log(`selected ${c.count} of ${c.fullCount} tests, ${c.minutes} of ${c.fullMinutes} minutes (${c.share}% of a full run)`);
