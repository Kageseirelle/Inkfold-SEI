// Works out family links implied by the saved ones, using the Family Tree's rules. Nothing is written to storage.
export function familyOf(rels) {
  const parents = new Map(), grp = new Map(), has = new Set();
  const find = x => { if (!grp.has(x)) grp.set(x, x); while (grp.get(x) !== x) x = grp.get(x); return x; };
  const unite = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) grp.set(ra, rb); };
  rels.forEach(({ data: { a, b, kind } }) => {
    if (a === b) return;
    has.add(a + '|' + b + '|' + kind); if (kind !== 'parent') has.add(b + '|' + a + '|' + kind);
    if (kind === 'parent') { find(a); find(b); if (!parents.has(b)) parents.set(b, new Set()); parents.get(b).add(a); }
    if (kind === 'sibling') unite(a, b);
  });
  // children with the same parents are siblings
  const seen = new Map();
  parents.forEach((ps, c) => { const k = [...ps].sort().join('|'); if (seen.has(k)) unite(c, seen.get(k)); else seen.set(k, c); });
  const groups = new Map();
  [...grp.keys()].forEach(id => { const r = find(id); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(id); });
  // a sibling with no recorded parents shares the group's parents
  const eff = new Map(parents);
  groups.forEach(list => {
    const src = list.find(x => parents.has(x)); if (!src) return;
    list.forEach(x => { if (!parents.has(x) && !parents.get(src).has(x)) eff.set(x, parents.get(src)); });
  });
  const derived = [];
  const add = (a, b, kind) => { if (!has.has(a + '|' + b + '|' + kind)) derived.push({ id: `auto-${kind}-${a}-${b}`, auto: true, data: { a, b, kind, note: '' } }); };
  eff.forEach((ps, c) => ps.forEach(p => add(p, c, 'parent')));
  groups.forEach(list => list.forEach((a, i) => list.slice(i + 1).forEach(b => {
    const pa = eff.get(a), pb = eff.get(b);
    if (!(pa && pa.has(b)) && !(pb && pb.has(a))) add(a, b, 'sibling');
  })));
  // households: children grouped under the same parents (or a sibling group with none recorded)
  const fams = new Map();
  grp.forEach((_, c) => {
    const ps = [...(eff.get(c) || [])].sort();
    const key = ps.length ? 'p:' + ps.join('|') : 's:' + find(c);
    if (!ps.length && groups.get(find(c)).length < 2) return;
    if (!fams.has(key)) fams.set(key, { parents: ps, kids: [] });
    fams.get(key).kids.push(c);
  });
  return { derived, families: [...fams.values()].filter(f => f.parents.length > 1 || f.kids.length > 1) };
}
