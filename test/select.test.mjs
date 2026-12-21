import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { select, reachOf, dependentsOf, cost } from '../src/select.mjs';

const suite = JSON.parse(readFileSync('data/suite.json', 'utf8')).tests;
const dependsOn = JSON.parse(readFileSync('data/areas.json', 'utf8')).dependsOn;

test('a dependency walk finds the whole chain', () => {
  const dependents = dependentsOf('catalog', dependsOn);
  assert.ok(dependents.has('cart'));
  assert.ok(dependents.has('checkout'), 'checkout reaches catalog through cart and pricing');
  assert.ok(dependents.has('payments'), 'payments reaches catalog through checkout');
});

test('reach includes the changed area itself', () => {
  const reach = reachOf(['pricing'], dependsOn);
  assert.ok(reach.has('pricing'));
  assert.ok(reach.has('checkout'));
});

test('every changed area is covered by at least one selected test', () => {
  for (const change of JSON.parse(readFileSync('data/changes.json', 'utf8')).changes) {
    const selection = select({ tests: suite, changedAreas: change.changedAreas, dependsOn, strategy: 'both+risk' });
    const covered = new Set(selection.selected.flatMap((t) => t.areas));
    for (const area of change.changedAreas) {
      assert.ok(covered.has(area), `${change.id}: ${area} has no test in the selection`);
    }
  }
});

test('every P1 test is selected whatever changed', () => {
  const selection = select({ tests: suite, changedAreas: ['search'], dependsOn, strategy: 'both+risk' });
  const p1 = suite.filter((t) => t.priority === 'P1').map((t) => t.id);
  const picked = selection.selected.map((t) => t.id);
  for (const id of p1) assert.ok(picked.includes(id), `${id} missing`);
});

test('every selected test carries a reason', () => {
  const selection = select({ tests: suite, changedAreas: ['cart'], dependsOn, strategy: 'both+risk' });
  for (const t of selection.selected) assert.ok(t.reasons.length > 0, `${t.id} has no reason`);
});

test('selection is deterministic', () => {
  const a = select({ tests: suite, changedAreas: ['payments'], dependsOn, strategy: 'both+risk' });
  const b = select({ tests: suite, changedAreas: ['payments'], dependsOn, strategy: 'both+risk' });
  assert.deepEqual(a.selected.map((t) => t.id), b.selected.map((t) => t.id));
});

test('the selection never exceeds the full suite', () => {
  const selection = select({ tests: suite, changedAreas: ['payments', 'auth'], dependsOn, strategy: 'both+risk' });
  const c = cost(selection, suite);
  assert.ok(c.count <= c.fullCount);
  assert.ok(c.minutes <= c.fullMinutes);
});

test('a one-area change is cheaper than a full run', () => {
  const selection = select({ tests: suite, changedAreas: ['search'], dependsOn, strategy: 'both+risk' });
  assert.ok(cost(selection, suite).share < 100);
});
