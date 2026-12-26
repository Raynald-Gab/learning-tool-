// node packet-tracer/_source/verify-game.mjs : each level starts broken and its answer wins
import './engine.js'; import './levels.js'; import fs from 'node:fs'; import './ios.js'; import { labs, snippets } from './build.mjs'; import { toNet, learn } from './verify.mjs';
let bad = 0; const no = (...a) => { bad++; console.log('  FAIL', ...a); }, copy = x => structuredClone(x), why = r => (r.go.ok ? r.back : r.go).why;
LEVELS.forEach((l, i) => {
  const s = copy(l.set), a = l.goals.map(g => Game.try(l, s, g)); if (a.every(r => r.pass)) no(l.t, 'is already solved');
  const f = copy(l.set); l.fix(f); l.goals.forEach(g => { const r = Game.try(l, f, g); if (!r.pass) no(l.t, 'answer does not win', g, why(r)); });
  for (const k of l.lock) if (JSON.stringify(f[k]) !== JSON.stringify(l.set[k])) no(l.t, 'answer needs a locked device', k);
  for (const [a, p, b, q] of l.links) for (const [d, x] of [[a, p], [b, q]]) if (l.set[d].ports ? !l.set[d].ports[x] : x !== 'Fa0') no(l.t, 'no port', d, x);
  (l.faults || []).forEach((_, k) => { const h = copy(l.set); l.faults.forEach((g, j) => j !== k && g(h)); if (l.goals.every(g => Game.try(l, h, g).pass)) no(l.t, 'fault', k + 1, 'does not matter'); });
  const r = a.find(r => !r.pass); console.log(`${i + 1}. ${l.t}: ${why(r) || 'reached, but should be blocked'}`);
});
// the broken lab from lesson "trouble": all five faults must matter
const lab = labs.find(l => l.id === 'trouble.1'), ios = snippets.filter(s => s.where === 'trouble' && s.lang === 'ios').map(s => s.code), run = cfg => { const n = toNet({ ...lab, cfg }); learn(n); return Net.ping(n, 'PC1', 'PC2').ok; };
if (run({ S1: ios[0], R1: ios[1], R2: ios[2] })) no('broken lab works');
const g = lab.cfg, one = [[ 'S1', ' switchport access vlan 10\n', '' ], ['S1', 'allowed vlan 10', 'allowed vlan 20'], ['R1', 'dot1Q 10', 'dot1Q 100'], ['R2', ' no shutdown\n', ''], ['R2', '0.0.0.3 area 0', '0.0.0.3 area 1']];
for (const [d, a, b] of one) { if (!g[d].includes(a)) no('text', a); if (run({ ...g, [d]: g[d].replace(a, b) })) no('broken lab: fault does not matter', d, a); }
console.log(bad ? bad + ' PROBLEMS' : 'Game OK');
