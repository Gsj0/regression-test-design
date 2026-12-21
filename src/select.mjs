// Pick the regression set for a change.
//
// Three ideas, in order of how much they cost:
//   1. direct  - run the tests whose areas were changed.
//   2. reach   - a change in an area can reach every area that depends on it, so
//                walk the dependency graph and include those tests too.
//   3. risk    - always run the P1 tests, whatever the change touches.

export function dependentsOf(area, dependsOn) {
  // Every area that depends on `area`, directly or through another area.
  const found = new Set();
  const queue = [area];
  while (queue.length) {
    const current = queue.shift();
    for (const [candidate, deps] of Object.entries(dependsOn)) {
      if (deps.includes(current) && !found.has(candidate)) {
        found.add(candidate);
        queue.push(candidate);
      }
    }
  }
  return found;
}

export function dependenciesOf(area, dependsOn) {
  // Every area `area` depends on, directly or through another area.
  const found = new Set();
  const queue = [...(dependsOn[area] || [])];
  while (queue.length) {
    const current = queue.shift();
    if (found.has(current)) continue;
    found.add(current);
    queue.push(...(dependsOn[current] || []));
  }
  return found;
}

// Both directions: what the change can break downstream, and what it sits on
// upstream, because a lower layer changing can move the numbers a higher
// layer's test asserts.
export function relatedOf(changedAreas, dependsOn) {
  const reach = new Set(changedAreas);
  for (const area of changedAreas) {
    for (const a of dependentsOf(area, dependsOn)) reach.add(a);
    for (const a of dependenciesOf(area, dependsOn)) reach.add(a);
  }
  return reach;
}

export function reachOf(changedAreas, dependsOn) {
  const reach = new Set(changedAreas);
  for (const area of changedAreas) {
    for (const dependent of dependentsOf(area, dependsOn)) reach.add(dependent);
  }
  return reach;
}

export function select({ tests, changedAreas, dependsOn, strategy = 'risk' }) {
  const changed = new Set(changedAreas);
  const reach = strategy === 'down' ? reachOf(changedAreas, dependsOn) : relatedOf(changedAreas, dependsOn);
  const chosen = [];

  for (const test of tests) {
    const reasons = [];
    if (test.areas.some((area) => changed.has(area))) reasons.push('direct: touches a changed area');
    if (strategy !== 'direct' && test.areas.some((area) => reach.has(area)) && reasons.length === 0) {
      reasons.push('reach: touches an area the change can reach');
    }
    if (strategy === 'both+risk' && test.priority === 'P1') reasons.push('risk: P1 test, always run');
    if (strategy === 'direct' && test.priority === 'P1' && reasons.length === 0) continue;
    if (reasons.length) chosen.push({ ...test, reasons });
  }

  return {
    strategy,
    changedAreas: [...changed],
    reach: [...reach].sort(),
    selected: chosen.sort((a, b) => a.id.localeCompare(b.id)),
  };
}

export function cost(selection, tests) {
  const minutes = selection.selected.reduce((sum, t) => sum + t.minutes, 0);
  const fullMinutes = tests.reduce((sum, t) => sum + t.minutes, 0);
  return {
    count: selection.selected.length,
    minutes,
    fullCount: tests.length,
    fullMinutes,
    share: Math.round((minutes / fullMinutes) * 100),
  };
}
