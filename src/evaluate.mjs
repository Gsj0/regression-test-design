// Compare the three strategies on the hand-built evaluation set.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { select, cost } from './select.mjs';

const suite = JSON.parse(readFileSync('data/suite.json', 'utf8')).tests;
const dependsOn = JSON.parse(readFileSync('data/areas.json', 'utf8')).dependsOn;
const changes = JSON.parse(readFileSync('data/changes.json', 'utf8')).changes;

const strategies = ['direct', 'down', 'both', 'both+risk'];
const rows = [];
const totals = Object.fromEntries(strategies.map((s) => [s, { caught: 0, missed: 0, minutes: 0, count: 0 }]));
let totalFailures = 0;

for (const change of changes) {
  totalFailures += change.failed.length;
  const row = { id: change.id, changed: change.changedAreas.join('+'), failed: change.failed.length };
  for (const strategy of strategies) {
    const selection = select({ tests: suite, changedAreas: change.changedAreas, dependsOn, strategy });
    const picked = new Set(selection.selected.map((t) => t.id));
    const caught = change.failed.filter((id) => picked.has(id));
    const missed = change.failed.filter((id) => !picked.has(id));
    const c = cost(selection, suite);
    totals[strategy].caught += caught.length;
    totals[strategy].missed += missed.length;
    totals[strategy].minutes += c.minutes;
    totals[strategy].count += c.count;
    row[strategy] = `${caught.length}/${change.failed.length} in ${c.count} tests, ${c.minutes} min`;
    if (missed.length) row[strategy + '_missed'] = missed.join(' ');
  }
  rows.push(row);
}

const fullMinutes = suite.reduce((sum, t) => sum + t.minutes, 0);
const lines = [];
lines.push('# Regression selection, measured');
lines.push('');
lines.push(`${suite.length} tests, ${fullMinutes} minutes if you run everything. ${changes.length} changes in the evaluation set, ${totalFailures} failures between them.`);
lines.push('');
lines.push('| Change | Areas | Failures | direct | down | both | both + P1 |');
lines.push('| --- | --- | --- | --- | --- | --- | --- |');
for (const row of rows) {
  lines.push(`| ${row.id} | ${row.changed} | ${row.failed} | ${row.direct} | ${row.down} | ${row.both} | ${row['both+risk']} |`);
}
lines.push('');
lines.push('| Strategy | Failures caught | Missed | Tests run | Minutes | Share of a full run |');
lines.push('| --- | --- | --- | --- | --- | --- | --- |');
for (const s of strategies) {
  const t = totals[s];
  lines.push(`| ${s} | ${t.caught}/${totalFailures} | ${t.missed} | ${t.count} | ${t.minutes} | ${Math.round((t.minutes / (fullMinutes * changes.length)) * 100)}% |`);
}
lines.push('');
lines.push('A full run over all ' + changes.length + ' changes would be ' + fullMinutes * changes.length + ' minutes.');

mkdirSync('results', { recursive: true });
writeFileSync('results/evaluation.md', lines.join('\n') + '\n');
console.log(lines.join('\n'));
