// Tests the course: node packet-tracer/_source/verify.mjs
//  1. every command exists in the command list that ships with Packet Tracer
//  2. every lab solution gives the promised result in the simulator (engine.js)
//  3. the config checker accepts each solution and notices each missing line
import fs from 'node:fs';
import { labs, snippets } from './build.mjs';
import { G, IFS, NOV, treeMatch, words } from './pt-grammar.mjs';
let bad = 0; const fail = (...a) => { bad++; console.log('  FAIL', ...a); };

// ---------- 1. commands
const modeOf = (l, model) => /^interface range/i.test(l) ? /gigabit/i.test(l) ? 'GigabitEthernet Interface Mode' : 'FastEthernet Interface Mode'
  : /^interface (\w+(-\w+)?)/i.test(l) ? { gigabitethernet: 'GigabitEthernet Interface Mode', fastethernet: 'FastEthernet Interface Mode', serial: 'Serial Interface Mode', vlan: 'Vlan Interface Mode', tunnel: 'Tunnel Interface Mode', loopback: 'Loopback Interface Mode', 'port-channel': 'Port Channel Interface Mode' }[l.match(/^interface ([a-z-]+)/i)[1].toLowerCase()]
  : /^line console/.test(l) ? 'Console Terminal Line Mode' : /^line vty/.test(l) ? 'Virtual Terminal Line Mode' : /^(ipv6 )?router ospf/.test(l) ? 'OSPF Routing Protocol Mode' : /^router eigrp/.test(l) ? 'EIGRP Routing Protocol Mode' : /^router rip/.test(l) ? 'RIP Routing Protocol Mode'
  : /^ip dhcp pool/.test(l) ? 'DHCP Pool Configuration Mode' : /^ip access-list/.test(l) ? 'Access-List Mode' : /^vlan \d/.test(l) ? 'VLAN' : null;
// Two things are documented only in help/default/CLI_routerIOS15.htm, not in the command trees.
const A = '(?:any|host \\S+|\\d[\\d.]+ \\d[\\d.]+)', EXTRA = [/^encapsulation dot1q ([1-9]\d{0,2}|100[0-5])( native)?$/i, new RegExp(`^(permit|deny) (icmp|ip) ${A} ${A}$`), new RegExp(`^(permit|deny) (tcp|udp) ${A} ${A}( eq \\d+)?$`)];
let ncmd = 0;
function lint(model, text, tag) {
  const g = G[model]; let mode = null;
  const has = (m, l) => { const ts = Object.entries(g).filter(([k]) => m === 'VLAN' ? /vlan.*config/i.test(k) && !/database/i.test(k) : k === m || (/(Ethernet) Interface Mode/.test(m) && k === m.replace('Interface', 'Switch Interface'))); return ts.length ? ts.some(([, t]) => (treeMatch(t, words(l), 0) || treeMatch(t, words(l, NOV), 0))) : null; };
  for (const raw of text.split('\n')) {
    const l = raw.trim(); if (!l || l === 'end') continue; ncmd++;
    if (l === 'exit') { mode = null; continue; }
    const w = /^interface range/i.test(l) ? l.replace(/^interface range/i, 'interface') .replace(/-\d+$/, '') : l;
    if (mode && /^ /.test(raw)) { const r = has(mode, l); if (r === null) { if (!/^name /.test(l)) console.log('  note: no list for mode', mode, 'on', model); } else if (!r && !EXTRA.some(x => x.test(l))) fail(tag, model, `[${mode}]`, l); continue; }
    if (!has('Global Configuration Mode', w)) fail(tag, model, '[global]', l);
    mode = modeOf(l, model);
  }
}
for (const s of snippets) {
  if (s.lang === 'ios') lint(s.model, s.code, s.where);
  if (s.lang === 'exec') for (const l of s.code.split('\n')) { ncmd++; const base = l.split(' | ')[0]; if (![IFS, NOV].some(f => treeMatch(G[s.model]['Privileged EXEC Mode'], words(base, f), 0))) fail(s.where, s.model, '[exec]', l); }
}
for (const lab of labs) for (const [d, c] of Object.entries(lab.cfg)) lint(lab.topo.nodes.find(n => n.id === d).type, c, `${lab.id} ${d}`);
console.log(`1. ${ncmd} commands looked up`);

// ---------- 2. labs in the simulator
const pfull = p => p.replace(/^G(?=\d)/, 'gigabitethernet').replace(/^Fa(?=\d+\/)/, 'fastethernet').replace(/^S(?=\d)/, 'serial');
const PORT = { www: 80, ftp: 21, domain: 53, telnet: 23, bootps: 67 };
function addrSpec(t, i) { if (t[i] === 'any') return ['any', i + 1]; if (t[i] === 'host') return [[Net.ip(t[i + 1]), 0], i + 2]; return Net.ip(t[i + 1] || '') !== null ? [[Net.ip(t[i]), Net.ip(t[i + 1])], i + 2] : [[Net.ip(t[i]), 0], i + 1]; }
function rule(l, std) {
  const t = l.split(' '), r = { act: t[0] }; let i = 1; if (t[0] === 'remark') return null;
  if (std) { [r.src] = addrSpec(t, 1); return r; }
  r.proto = t[i++]; [r.src, i] = addrSpec(t, i); [r.dst, i] = addrSpec(t, i); if (t[i] === 'eq') r.port = PORT[t[i + 1]] || +t[i + 1]; if (t[i] === 'established') r.est = true; return r;
}
export function toNet(lab) {
  const n = { dev: {}, links: lab.topo.links.map(([a, p, b, q]) => [a, pfull(p), b, pfull(q)]) };
  for (const x of lab.topo.nodes) {
    const D = n.dev[x.id] = { id: x.id, type: /^2960$/.test(x.type) ? 'switch' : x.type === '3560' ? 'l3' : /^\d+$/.test(x.type) ? 'router' : 'host', ports: {}, ifs: [], routes: [], learned: [], acls: {}, nat: { statics: [] }, dhcp: {}, ospf: null };
    for (const l of n.links) { if (l[0] === x.id) D.ports[l[1]] = { up: D.type !== 'router' }; if (l[2] === x.id) D.ports[l[3]] = { up: D.type !== 'router' }; }
    const h = lab.hosts[x.id];
    if (h) { if (h.dhcp) D.wantDhcp = true; D.ifs.push({ name: 'Fa0', port: 'Fa0', ip: h.ip ? Net.ip(h.ip) : null, len: h.len }); D.gw = h.gw ? Net.ip(h.gw) : null; }
    if (!lab.cfg[x.id]) continue;
    const st = Ios.apply(lab.cfg[x.id]); D.st = st;
    if (D.type !== 'router') D.vlans = Object.keys(st.sec).filter(s => /^vlan /.test(s)).map(s => +s.slice(5));
    D.routing = D.type === 'l3' ? st.global.includes('ip routing') : D.type === 'router';
    const pc = st.sec['interface port-channel1'];
    for (const [s, ls] of Object.entries(st.sec)) {
      const m = s.match(/^interface (.+)$/);
      if (m) {
        const name = m[1], [phys, sub] = name.split('.'), all = pc && ls.some(l => /^channel-group 1 /.test(l)) ? [...ls, ...pc] : ls, get = re => { for (const l of all) { const k = l.match(re); if (k) return k; } };
        const P = D.ports[name];
        if (P) {
          if (ls.up) P.up = true; if (all.includes('shutdown')) P.up = false;
          if (D.type !== 'router') { P.mode = all.includes('no switchport') ? 'routed' : get(/^switchport mode trunk/) ? 'trunk' : 'access'; P.vlan = +(get(/^switchport access vlan (\d+)/)?.[1] || 1); P.native = +(get(/trunk native vlan (\d+)/)?.[1] || 1); const a = get(/trunk allowed vlan ([\d,]+)/); P.allowed = a ? a[1].split(',').map(Number) : null; }
        }
        const a = get(/^ip address (\S+) (\S+)/); if (!a) continue;
        const i = { name, ip: Net.ip(a[1]), len: Net.len(a[2]), port: phys, aclIn: get(/^ip access-group (\S+) in/)?.[1], aclOut: get(/^ip access-group (\S+) out/)?.[1], nat: get(/^ip nat (inside|outside)/)?.[1], vip: Net.ip(get(/^standby \d+ ip (\S+)/)?.[1] || ''), prio: +(get(/^standby \d+ priority (\d+)/)?.[1] || 100), helper: get(/^ip helper-address (\S+)/)?.[1] };
        if (sub) { const e = get(/^encapsulation dot1q (\d+)( native)?/); i.tag = e[2] ? null : +e[1]; }
        else if (/^vlan/.test(name)) { i.svi = +name.slice(4); i.up = !!ls.up; }
        else if (/^tunnel/.test(name)) i.tun = { src: get(/^tunnel source (\S+)/)[1], dst: Net.ip(get(/^tunnel destination (\S+)/)[1]) };
        D.ifs.push(i);
      }
      if (/^ip access-list/.test(s)) { const [, , k, nm] = s.split(' '); D.acls[nm] = ls.map(l => rule(l, k === 'standard')).filter(Boolean); }
      if (/^ip dhcp pool/.test(s)) { const N = ls.map(l => l.match(/^network (\S+) (\S+)/)).find(Boolean), g = ls.map(l => l.match(/^default-router (\S+)/)).find(Boolean); D.dhcp[s] = { net: Net.ip(N[1]), len: Net.len(N[2]), gw: Net.ip(g[1]) }; }
      if (/^router /.test(s)) { D.rp = { key: s.startsWith('router ospf') ? 'ospf' : s, ad: s.startsWith('router ospf') ? 110 : 90, nets: ls.map(l => l.match(/^network (\S+) (\S+)(?: area (\d+))?/)).filter(Boolean).map(x => [Net.ip(x[1]), Net.ip(x[2]), x[3]]), passive: ls.filter(l => /^passive/.test(l)).map(l => l.slice(18)), id: ls.find(l => /^router-id/.test(l)), def: ls.includes('default-information originate') }; }
      if (/^line vty/.test(s)) D.vty = ls;
    }
    for (const l of st.global) {
      let m; if ((m = l.match(/^ip route (\S+) (\S+) (\S+)(?: (\d+))?/))) D.routes.push({ net: Net.ip(m[1]), len: Net.len(m[2]), via: Net.ip(m[3]), ad: +(m[4] || 1) });
      if ((m = l.match(/^access-list (\d+) (.*)/))) { const r = rule(m[2], +m[1] < 100); if (r) (D.acls[m[1]] = D.acls[m[1]] || []).push(r); }
      if ((m = l.match(/^ip nat inside source static (\S+) (\S+)/))) { D.nat.statics.push([Net.ip(m[1]), Net.ip(m[2])]); D.ifs.filter(i => i.nat === 'outside').forEach(i => (i.proxy = i.proxy || []).push(Net.ip(m[2]))); }
      if ((m = l.match(/^ip nat inside source list (\S+) interface (\S+) overload/))) Object.assign(D.nat, { list: m[1], via: m[2] });
      if ((m = l.match(/^ip default-gateway (\S+)/))) D.gw = Net.ip(m[1]);
      if ((m = l.match(/^ip dhcp excluded-address (\S+) (\S+)/))) (D.excl = D.excl || []).push([Net.ip(m[1]), Net.ip(m[2])]);
    }
    if (lab.cfg[x.id].includes('line vty')) D.allow = p => p === 22 ? D.vty?.includes('transport input ssh') && /crypto key generate/.test(lab.cfg[x.id]) : p === 23 ? !D.vty?.includes('transport input ssh') : false;
  }
  return n;
}
export function learn(n) { // OSPF / EIGRP
  const R = Object.values(n.dev).filter(d => d.rp), on = (d, i) => d.rp.nets.find(([a, w]) => Net.wild(i.ip, a, w)), adj = {};
  for (const d of R) { d.learned = []; adj[d.id] = [];
    for (const x of d.rp.nets) if (!d.ifs.some(i => Net.wild(i.ip, x[0], x[1]))) fail(`${d.id}: network statement matches no interface`);
    for (const p of d.rp.passive) if (!d.ifs.some(i => i.name === p)) fail(`${d.id}: passive interface ${p} has no address`);
    for (const i of d.ifs) { const a = on(d, i); if (!a || d.rp.passive.includes(i.name) || !Net.ifUp(n, d.id, i)) continue;
      for (const f of Net.link(n, d.id, i).found) { const o = n.dev[f.dev]; if (!o.rp || o.rp.key !== d.rp.key || o.rp.passive.includes(f.i.name)) continue; const b = on(o, f.i); if (b && b[2] === a[2] && f.i.len === i.len && Net.same(f.i.ip, i.ip, i.len) && (!d.rp.id || d.rp.id !== o.rp.id)) adj[d.id].push([o.id, f.i.ip]); } } }
  for (const d of R) { const first = {}, q = adj[d.id].map(([o, ip]) => [o, ip, 1]); while (q.length) { const [o, via, m] = q.shift(); if (o === d.id || first[o]) continue; first[o] = 1; const D = n.dev[o];
    for (const i of D.ifs) if (on(D, i) && Net.ifUp(n, o, i)) d.learned.push({ net: Net.net(i.ip, i.len), len: i.len, via, ad: d.rp.ad, metric: m });
    if (D.rp.def && D.routes.some(r => r.len === 0)) d.learned.push({ net: 0, len: 0, via, ad: 110, metric: m }); for (const [x] of adj[o]) q.push([x, via, m + 1]); } }
  return adj;
}
export function dhcp(n, lab) { // DORA for every PC
  for (const d of Object.values(n.dev).filter(d => d.wantDhcp)) {
    const me = d.ifs[0]; Object.assign(me, { ip: 1, len: 32 }); let got = null;
    for (const f of Net.link(n, d.id, me).found) { const R = n.dev[f.dev]; let S = R;
      if (f.i.helper) { const r = Net.ping(n, R.id, f.i.helper); if (!r.ok) { fail(lab.id, 'relay cannot reach', f.i.helper); continue; } S = n.dev[r.go.at]; }
      const p = Object.values(S.dhcp).find(p => p.net === Net.net(f.i.ip, f.i.len) && p.len === f.i.len); if (!p) continue;
      if (p.gw !== f.i.ip) fail(lab.id, 'pool gateway is not the interface', f.dev);
      const used = new Set(Object.values(n.dev).flatMap(x => x.ifs.map(i => i.ip))); let a = p.net + 1; while (used.has(a) || (S.excl || []).some(([x, y]) => a >= x && a <= y)) a++; got = [a, p.len, p.gw]; }
    if (got) { me.ip = got[0]; me.len = got[1]; d.gw = got[2]; } else { me.ip = null; }
  }
}
let nt = 0, simmed = 0;
for (const lab of labs) {
  if (!lab.topo) continue;
  // basic sense: positions, ports used once, known hosts
  const used = new Set(); for (const [a, p, b, q] of lab.topo.links) for (const k of [a + p, b + q]) { if (used.has(k)) fail(lab.id, 'port used twice', k); used.add(k); }
  for (const h of Object.keys(lab.hosts)) if (!lab.topo.nodes.some(x => x.id === h)) fail(lab.id, 'unknown host', h);
  if (!lab.reach.length) continue; simmed++;
  const run = (cut, tests) => {
    const n = toNet(lab); if (cut && !cut[1]) n.links = n.links.filter(l => l[0] !== cut[0] && l[2] !== cut[0]); else if (cut) n.links = n.links.filter(([a, p, b, q]) => !(a === cut[0] && p === pfull(cut[1]) || b === cut[0] && q === pfull(cut[1])));
    learn(n); if (Object.values(n.dev).some(d => d.wantDhcp && /servers/.test(lab.id))) { let i = 100; for (const d of Object.values(n.dev)) if (d.wantDhcp) Object.assign(d.ifs[0], { ip: Net.ip('192.168.1.' + i++), len: 24 }); } else dhcp(n, lab);
    for (const [src, dst, pr, want] of tests) { nt++; const [proto, port] = pr.split('/'), r = Net.ping(n, src, dst, proto, port ? +port : null); if (r.ok !== (want === 'yes')) fail(lab.id, src, '->', dst, pr, 'expected', want, 'got', r.ok, JSON.stringify((r.back || r.go)), process.env.V || ''); else if (want === 'no') console.log(`     ${lab.id} ${src} -> ${dst} ${pr} blocked: ${(r.back?.why) || r.go.why}`); }
  };
  const T = lab.reach.map(l => { const [a, cut] = l.split(' without '); return [a.split(' '), cut?.split(' ')]; });
  run(null, T.filter(t => !t[1]).map(t => t[0])); for (const t of T.filter(t => t[1])) run(t[1], [t[0]]);
}
console.log(`2. ${nt} connections tested in ${simmed} labs`);

// ---------- 3. the checker itself
let nk = 0;
const show = st => 'Building configuration...\n!\n' + [...st.global.map(l => l.startsWith('enable secret') ? 'enable secret 5 $1$mERr$abc' : /^username/.test(l) ? l.replace(/secret .*/, 'secret 5 $1$mERr$abc') : l), ...Object.entries(st.sec).filter(([s]) => !/^vlan /.test(s)).map(([s, ls]) => '!\n' + s + '\n' + ls.map(l => ' ' + (/^password/.test(l) ? 'password 7 0822455D0A16' : l)).join('\n'))].join('\n').replace(/spanning-tree vlan (\d+) root primary/, 'spanning-tree vlan $1 priority 24576').replace(/spanning-tree vlan (\d+) root secondary/, 'spanning-tree vlan $1 priority 28672') + '\n!\nend';
for (const lab of labs) for (const [d, c] of Object.entries(lab.cfg)) {
  const ch = Ios.checks(c), text = show(Ios.apply(c)), full = Ios.test(ch, Ios.read(text)); nk += ch.length;
  if (Ios.read(text).host !== d.toLowerCase()) fail(lab.id, d, 'hostname'); full.forEach((ok, i) => ok || fail(lab.id, d, 'checker rejects its own solution:', ch[i][0], ch[i][2]));
  const lines = text.split('\n'); lines.forEach((l, i) => { if (!/^ ?\w/.test(l) || /^(Building|end|hostname|crypto key)/.test(l)) return; const r = Ios.test(ch, Ios.read(lines.filter((_, j) => j !== i).join('\n'))); if (r.every(Boolean) && !/^ip dhcp pool|^interface|^line|^router|^ip access/.test(l)) fail(lab.id, d, 'a missing line is not noticed:', l); });
  const off = Ios.test(ch, Ios.read(text.replace(/^(interface (?:gig|vlan|serial).*)$/gm, '$1\n shutdown'))); if (ch.some(k => k[1] === '!^shutdown$') && off.every(Boolean)) fail(lab.id, d, 'shutdown not noticed');
}
console.log(`3. ${nk} settings in the config checker`);
console.log(bad ? `${bad} PROBLEMS` : 'All good');
