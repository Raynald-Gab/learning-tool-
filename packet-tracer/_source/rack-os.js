// What runs on the devices of the rack game: settings, VLANs, addresses, routes, spanning tree, DHCP.
// Turns a rack into a network that engine.js can test. Used by the pages and by verify-rack.mjs.
const Os = (() => {
  const CISCO = { switch: 's', core: 'l', router: 'r' };
  const isCisco = d => d.kind in CISCO, isSwitch = d => d.kind === 'switch' || d.kind === 'core';
  const full = p => p.replace(/^Fa(?=\d)/, 'FastEthernet').replace(/^G(?=\d)/, 'GigabitEthernet');
  const label = n => n.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'G');      // as printed on the rack
  const brief = n => n.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gig').replace('Loopback', 'Lo').replace('Vlan', 'Vl'); // as Packet Tracer prints it
  const clone = x => x == null ? x : JSON.parse(JSON.stringify(x)), split = r => Rack.split(r);
  const num = n => { const m = n.match(/(\d+)\/(\d+)$/); return m ? (/^G/.test(n) ? 24 : 0) + +m[2] : 0; };
  function mac(key) { let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h = Math.imul(h ^ h >>> 13, 1540483477) >>> 0; const x = h.toString(16).padStart(8, '0'); return `00${['01', '06', '0a', '10', '60', '90', 'd0', 'e0'][h % 8]}.${x.slice(0, 4)}.${x.slice(4)}`; }

  // ---- settings
  function blank(kind) {
    const c = { host: kind === 'router' ? 'Router' : 'Switch', ifs: {}, routes: [], acls: {}, users: {}, con: {}, vty: {} };
    for (const p of Rack.PORTS[kind]) c.ifs[full(p.id)] = kind === 'router' ? { shut: true } : {};
    c.ifs.Vlan1 = { shut: true };
    return c;
  }
  function boot(d) { d.born = (d.born || 0) + 1; d.vlans ||= {}; d.cfg = d.saved ? clone(d.saved) : blank(d.kind); if (d.wipe) { d.vlans = {}; delete d.wipe; } for (const i of Object.values(d.cfg.ifs)) if (i.how === 'manual') i.how = 'NVRAM'; }
  const dirty = d => text(d.kind, d.cfg).join('\n') + d.cfg.rsa !== (d.saved ? text(d.kind, d.saved).join('\n') + d.saved.rsa : text(d.kind, blank(d.kind)).join('\n') + undefined);
  const save = d => { d.saved = clone(d.cfg); };

  const KEY7 = 'dsfd;kfoA,.iyewrkldJKDHSUBsgvca69834ncxv9873254k;fg87';
  const enc7 = p => '08' + [...p].map((c, i) => (c.charCodeAt(0) ^ KEY7.charCodeAt((8 + i) % 53)).toString(16).toUpperCase().padStart(2, '0')).join('');
  const dec7 = h => { const s = parseInt(h.slice(0, 2), 10); let o = ''; for (let i = 2; i < h.length; i += 2) o += String.fromCharCode(parseInt(h.slice(i, i + 2), 16) ^ KEY7.charCodeAt((s + i / 2 - 1) % 53)); return o; };
  function hash(p) { // looks like the real thing, but is only a stand-in for the game
    const known = { class: '9cTjUIEqNGurQiFU.ZeCi1', cisco: 'hx5rVt7rPNoS4wqbXKX7m0' }; if (known[p]) return '$1$mERr$' + known[p];
    const a = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; let h = 5381, o = ''; for (let i = 0; i < 22; i++) { for (const c of p + i) h = Math.imul(h, 33) + c.charCodeAt(0) >>> 0; o += a[(h >>> 7) % 64]; } return '$1$mERr$' + o;
  }
  const PORT = { 80: 'www', 443: '443', 21: 'ftp', 23: 'telnet', 22: '22', 25: 'smtp', 53: 'domain' };
  const spec = a => a === 'any' ? 'any' : a[1] === 0 ? 'host ' + Net.str(a[0]) : `${Net.str(a[0])} ${Net.str(a[1])}`;
  const ruleText = r => `${r.act} ${r.dst ? `${r.proto} ` : ''}${spec(r.src)}${r.dst ? ' ' + spec(r.dst) : ''}${r.port != null ? ' eq ' + (PORT[r.port] || r.port) : ''}${r.est ? ' established' : ''}`;
  const vlist = a => { const s = [...a].sort((x, y) => x - y), o = []; for (let i = 0; i < s.length; i++) { let j = i; while (s[j + 1] === s[j] + 1) j++; o.push(j > i + 1 ? `${s[i]}-${s[j]}` : j > i ? `${s[i]},${s[j]}` : s[i]); i = j; } return o.join(','); };
  const ifOrder = c => Object.keys(c.ifs).sort((a, b) => { const k = n => /^Gig/.test(n) ? 1 : /^Fast/.test(n) ? 0 : /^Loop/.test(n) ? 2 : 3, v = n => n.match(/[\d.]+$/)[0].split('.').map(Number); return k(a) - k(b) || v(a)[0] - v(b)[0] || (v(a)[1] || 0) - (v(b)[1] || 0); });

  function ifText(kind, n, i) {
    const o = [], phys = /Ethernet\d+\/\d+$/.test(n), l2 = phys && kind !== 'router', M = l => Net.str(Net.mask(l));
    if (i.desc) o.push(` description ${i.desc}`);
    if (l2 && i.routed) o.push(' no switchport');
    if (l2 && !i.routed) {
      if (i.vlan && i.vlan !== 1) o.push(` switchport access vlan ${i.vlan}`);
      if (i.encap) o.push(' switchport trunk encapsulation dot1q');
      if (i.native && i.native !== 1) o.push(` switchport trunk native vlan ${i.native}`);
      if (i.allowed) o.push(` switchport trunk allowed vlan ${i.allowed.length ? vlist(i.allowed) : 'none'}`);
      if (i.mode) o.push(` switchport mode ${i.mode === 'auto' || i.mode === 'desirable' ? 'dynamic ' + i.mode : i.mode}`);
      if (i.noneg) o.push(' switchport nonegotiate');
      if (i.fast) o.push(' spanning-tree portfast');
    }
    if (i.tag) o.push(` encapsulation dot1Q ${i.tag}${i.nat1 ? ' native' : ''}`);
    if (!l2 || i.routed) {
      o.push(i.ip != null ? ` ip address ${Net.str(i.ip)} ${M(i.len)}` : ' no ip address');
      if (i.helper) o.push(` ip helper-address ${Net.str(i.helper)}`);
      if (i.in) o.push(` ip access-group ${i.in} in`); if (i.out) o.push(` ip access-group ${i.out} out`);
      if (i.nat) o.push(` ip nat ${i.nat}`);
    }
    if (kind === 'router' && phys) o.push(' duplex auto', ' speed auto');
    if (i.shut) o.push(' shutdown');
    return o;
  }
  // The running configuration, in the order a Cisco device prints it.
  function text(kind, c) {
    const o = [], add = (...x) => o.push(...x), pw = p => c.enc ? '7 ' + enc7(p) : p, M = l => Net.str(Net.mask(l)), ip = Net.str;
    add(`version ${{ switch: '15.0', core: '12.2(46)SE', router: '15.1' }[kind]}`, 'no service timestamps log datetime msec', 'no service timestamps debug datetime msec', (c.enc ? '' : 'no ') + 'service password-encryption', '!', `hostname ${c.host}`, '!');
    if (c.secret) add(`enable secret 5 ${c.secret}`); if (c.pass) add(`enable password ${pw(c.pass)}`); if (c.secret || c.pass) add('!');
    for (const [a, b] of c.excl || []) add(`ip dhcp excluded-address ${ip(a)}${b !== a ? ' ' + ip(b) : ''}`);
    for (const [n, p] of Object.entries(c.pools || {})) add(`ip dhcp pool ${n}`, ...(p.net != null ? [` network ${ip(p.net)} ${M(p.len)}`] : []), ...(p.gw != null ? [` default-router ${ip(p.gw)}`] : []), ...(p.dns != null ? [` dns-server ${ip(p.dns)}`] : []), '!');
    if (c.routing) add('ip routing', '!');
    for (const [n, u] of Object.entries(c.users)) add(`username ${n} privilege ${u.priv ?? 1} ${u.secret ? 'secret 5 ' + u.secret : 'password ' + (c.enc ? '7 ' + enc7(u.pass) : '0 ' + u.pass)}`);
    if (c.ssh2) add('ip ssh version 2'); if (c.nolookup) add('no ip domain-lookup'); if (c.domain) add(`ip domain-name ${c.domain}`); add('!');
    if (kind !== 'router') { add(`spanning-tree mode ${c.rapid ? 'rapid-pvst' : 'pvst'}`); if (c.stpoff?.length) add(`no spanning-tree vlan ${vlist(c.stpoff)}`); for (const [v, p] of Object.entries(c.prio || {})) add(`spanning-tree vlan ${v} priority ${p}`); add('!'); }
    for (const n of ifOrder(c)) add(`interface ${n}`, ...ifText(kind, n, c.ifs[n]), '!');
    for (const [n, r] of Object.entries(c.ospf || {})) add(`router ospf ${n}`, ...(r.id != null ? [` router-id ${ip(r.id)}`] : []), ' log-adjacency-changes', ...r.passive.map(p => ` passive-interface ${p}`), ...r.nets.map(x => ` network ${ip(x[0])} ${ip(x[1])} area ${x[2]}`), ...(r.def ? [' default-information originate'] : []), '!');
    if (c.gw != null) add(`ip default-gateway ${ip(c.gw)}`, '!');
    if (c.natList) add(`ip nat inside source list ${c.natList.acl} interface ${c.natList.via} overload`);
    for (const [a, b] of c.statics || []) add(`ip nat inside source static ${ip(a)} ${ip(b)}`);
    if (kind !== 'switch') add('ip classless');
    for (const r of c.routes) add(`ip route ${ip(r.net)} ${M(r.len)} ${ip(r.via)}${r.ad && r.ad !== 1 ? ' ' + r.ad : ''}`);
    add('!');
    for (const [n, a] of Object.entries(c.acls)) if (/^\d+$/.test(n)) add(...a.rules.map(r => `access-list ${n} ${r.remark ? 'remark ' + r.remark : ruleText(r)}`)); else add(`ip access-list ${a.type} ${n}`, ...a.rules.map(r => ` ${r.remark ? 'remark ' + r.remark : ruleText(r)}`));
    if (Object.keys(c.acls).length) add('!');
    if (c.banner) add(`banner motd ^C${c.banner}^C`, '!');
    const line = (n, l) => add(`line ${n}`, ...(l.sync ? [' logging synchronous'] : []), ...(l.timeout ? [` exec-timeout ${l.timeout}`] : []), ...(l.pass ? [` password ${pw(l.pass)}`] : []), ...(l.login ? [` login${l.login === 'local' ? ' local' : ''}`] : []), ...(l.input ? [` transport input ${l.input}`] : []));
    line('con 0', c.con); add('!'); const v = c.vty, v2 = c.vty2 || {}; line('vty 0 4', { login: 'yes', ...v }); if (kind !== 'router' || c.vty2) line('vty 5 15', { login: 'yes', ...v2 });
    add('!', 'end');
    return o;
  }

  // ---- cables and lights
  const cfg = (S, r) => { const [id, p] = split(r), d = S.devs[id]; return isCisco(d) ? d.cfg.ifs[full(p)] || {} : {}; };
  function deadEnd(S, r) {
    const [id, p] = split(r), d = S.devs[id];
    if (d.kind === 'panel') return S.rooms[p] ? '' : `Nobody is connected in room ${p}.`;
    if (!d.on) return `${Rack.cap(Rack.the(id))} is off. Press its power button.`;
    if (!cfg(S, r).shut) return '';
    return `${Rack.cap(Rack.refName(r))} is shut down in its settings.${d.kind === 'router' ? ' The ports of a router are off until you type no shutdown.' : ''}`;
  }
  const far = (S, r) => { const c = S.cables[Rack.cableAt(S, r)]; return c && (c.a === r ? c.b : c.a); };
  // Trunk or access? Two Cisco switches can agree on it by themselves (DTP).
  function oper(S, r) {
    const [id] = split(r), d = S.devs[id]; if (!isSwitch(d)) return null;
    const c = cfg(S, r); if (c.routed) return 'routed'; if (c.mode === 'trunk' || c.mode === 'access') return c.mode;
    const f = far(S, r); if (!f || !isSwitch(S.devs[split(f)[0]])) return 'access';
    const o = cfg(S, f), a = c.mode || 'auto', b = o.mode || 'auto'; if (o.routed || o.noneg || c.noneg) return 'access';
    return b === 'trunk' || (b === 'desirable' && (a === 'auto' || a === 'desirable')) || (a === 'desirable' && b === 'auto') ? 'trunk' : 'access';
  }
  const knows = (d, v) => v === 1 || String(v) in (d.vlans || {});
  const vlanOf = (S, r) => cfg(S, r).vlan || 1;
  const carries = (S, r, v) => { const m = oper(S, r), c = cfg(S, r); return m === 'trunk' ? (!c.allowed || c.allowed.includes(v)) && knows(S.devs[split(r)[0]], v) : m === 'access' && vlanOf(S, r) === v; };

  // Spanning tree, one tree per VLAN: which switch is the root and which ports are closed.
  function trees(S, st) {
    const blk = {}, tree = {}, storm = new Set(); let loop = '';
    const block = (r, v) => (blk[r] ||= new Set()).add(v), isNode = d => (isSwitch(d) || d.kind === 'firewall') && d.u && d.on;
    const nodes = Object.keys(S.devs).filter(k => isNode(S.devs[k])), vs = new Set([1]); for (const k of nodes) for (const v of Object.keys(S.devs[k].vlans || {})) vs.add(+v);
    const E = S.cables.map((c, i) => ({ i, ra: c.a, rb: c.b, a: split(c.a)[0], b: split(c.b)[0] })).filter(e => st[e.i].s === 'up' && isNode(S.devs[e.a]) && isNode(S.devs[e.b]));
    const cost = r => /^G/.test(split(r)[1]) ? 4 : 19, on = (k, v) => isSwitch(S.devs[k]) && !S.devs[k].cfg.stpoff?.includes(v);
    const thru = (r, v) => S.devs[split(r)[0]].kind === 'firewall' || carries(S, r, v);
    for (const v of vs) {
      const N = nodes.filter(k => S.devs[k].kind === 'firewall' || knows(S.devs[k], v)), Ev = E.filter(e => thru(e.ra, v) && thru(e.rb, v)), root = {}, get = k => { while ((root[k] ??= k) !== k) k = root[k]; return k; };
      const extra = []; for (const e of Ev) { const x = get(e.a), y = get(e.b); if (x === y) extra.push(e); else root[x] = y; }
      const groups = {}; for (const k of N) (groups[get(k)] ||= []).push(k);
      for (const g of Object.values(groups)) {
        const edges = Ev.filter(e => g.includes(e.a)), id = k => [(S.devs[k].cfg.prio?.[v] ?? 32768) + v, mac(k)], less = (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);
        if (g.every(k => on(k, v))) {
          const top = [...g].sort((a, b) => less(id(a), id(b)))[0], dist = { [top]: 0 }, role = {}, port = {};
          for (let i = 0; i < g.length; i++) for (const e of edges) for (const [x, y, r] of [[e.a, e.b, e.rb], [e.b, e.a, e.ra]]) if (dist[x] != null && (dist[y] ?? Infinity) > dist[x] + cost(r)) dist[y] = dist[x] + cost(r);
          for (const k of g) if (k !== top) {
            const c = edges.filter(e => e.a === k || e.b === k).map(e => { const [me, up, o] = e.a === k ? [e.ra, e.rb, e.b] : [e.rb, e.ra, e.a]; return { me, o, k: [dist[o] + cost(me), ...id(o), num(split(up)[1]), num(split(me)[1])] }; });
            c.sort((a, b) => { for (let i = 0; i < 5; i++) if (a.k[i] !== b.k[i]) return a.k[i] < b.k[i] ? -1 : 1; return 0; }); port[k] = c[0].me; role[c[0].me] = 'Root';
          }
          for (const e of edges) { const aFirst = (dist[e.a] - dist[e.b] || less(id(e.a), id(e.b))) < 0, [d, o] = aFirst ? [e.ra, e.rb] : [e.rb, e.ra]; role[d] = 'Desg'; if (!role[o]) { role[o] = 'Altn'; block(o, v); } }
          for (const k of g) (tree[v] ||= {})[k] = { root: top, prio: id(top)[0], mac: id(top)[1], own: id(k)[0], cost: dist[k], port: port[k], role };
        } else for (const e of extra.filter(e => g.includes(e.a))) {
          const guard = g.find(k => on(k, v));
          if (guard) block(on(e.b, v) ? e.rb : e.ra, v);
          else { g.forEach(k => storm.add(k)); loop = `There is a loop between ${Rack.the(e.a)} and ${Rack.the(e.b)}. The same message goes round and round and fills every cable.`; }
        }
      }
    }
    return { blk, tree, storm, loop };
  }
  function look(S) {
    const st = S.cables.map(c => { const why = deadEnd(S, c.a) || deadEnd(S, c.b) || (c.bad ? `There is no light on the cable from ${Rack.refName(c.a)} to ${Rack.refName(c.b)}, but both ends are on. Test the cable.` : ''); return { s: why ? 'down' : 'up', why }; });
    const T = trees(S, st);
    S.cables.forEach((c, i) => {
      if (st[i].s !== 'up') return; const [a, b] = [split(c.a)[0], split(c.b)[0]];
      if (T.storm.has(a) || T.storm.has(b)) { st[i].s = 'storm'; st[i].why = T.loop; return; }
      for (const r of [c.a, c.b]) if (T.blk[r]) { const all = [1, ...Object.keys(S.devs[split(r)[0]].vlans || {}).map(Number)].filter(v => carries(S, r, v)); if (all.length && all.every(v => T.blk[r].has(v))) { st[i].s = 'blocked'; st[i].at = r; } }
    });
    return { st, ...T };
  }
  // Is an interface up? a = the switch on the port itself, p = does it really work.
  function ifState(S, L, id, n) {
    const d = S.devs[id], i = d.cfg.ifs[n]; if (!i) return null;
    if (i.shut) return { a: 'administratively down', p: 'down' };
    if (/^Loop/.test(n)) return { a: 'up', p: 'up' };
    if (/^Vlan/.test(n)) { const v = +n.slice(4); if (!isSwitch(d) || !knows(d, v)) return { a: 'down', p: 'down' }; return { a: 'up', p: active(S, L, id, v) ? 'up' : 'down' }; }
    const [phys, sub] = n.split('.'); if (sub) return ifState(S, L, id, phys);
    const k = Rack.cableAt(S, `${id}:${label(phys)}`), up = k >= 0 && L.st[k].s !== 'down'; return { a: up ? 'up' : 'down', p: up ? 'up' : 'down' };
  }
  const active = (S, L, id, v) => Rack.PORTS[S.devs[id].kind].some(p => { const r = `${id}:${p.id}`, k = Rack.cableAt(S, r); return k >= 0 && L.st[k].s !== 'down' && carries(S, r, v) && !L.blk[r]?.has(v); });

  // ---- the rack as a network for engine.js
  const node = (S, r) => { const [id, p] = split(r), d = S.devs[id]; return d.kind === 'panel' ? S.rooms[p] ? [S.rooms[p].name, 'Fa0'] : null : [id, isCisco(d) ? full(p) : p]; };
  const roomOf = (S, who) => Object.keys(S.rooms).find(p => S.rooms[p].name === who);
  const hostNet = (S, who) => { const r = roomOf(S, who); return r ? S.rooms[r].net : S.devs[who]?.net; };
  const TYPE = { switch: 'switch', core: 'l3', router: 'router', isp: 'router', firewall: 'fw', server: 'host' };
  const WAN = { ip: '203.0.113.1', len: 29, web: '198.51.100.10' };
  function net(S, L = look(S)) {
    const n = { dev: {}, links: [] };
    const host = (id, h, port, on, serves) => { const D = n.dev[id] = { id, type: 'host', ports: {}, ifs: [], gw: h.gw ? Net.ip(h.gw) : null, allow: p => (serves || []).includes(p) }; if (on) D.ifs.push({ name: 'NIC', port, ip: h.dhcp ? null : Net.ip(h.ip || ''), len: h.len || 24 }); D.wantDhcp = !!h.dhcp; return D; };
    for (const r of Object.values(S.rooms)) host(r.name, r.net, 'Fa0', true, []).ports.Fa0 = { up: false };
    for (const [id, d] of Object.entries(S.devs)) {
      if (!d.u || !TYPE[d.kind]) continue;
      if (d.kind === 'server') {
        const up = p => { const k = Rack.cableAt(S, `${id}:${p}`); return k >= 0 && L.st[k].s !== 'down'; }, D = host(id, d.net, up('NIC1') || !up('NIC2') ? 'NIC1' : 'NIC2', d.on, [80, 443]); // two cards work as a team: one is in use, the other waits
        D.ports = { NIC1: { up: false }, NIC2: { up: false } }; continue;
      }
      const D = n.dev[id] = { id, type: TYPE[d.kind], ports: {}, ifs: [], routes: [], learned: [], acls: {}, nat: { statics: [] }, storm: L.storm.has(id), routing: true };
      for (const p of Rack.PORTS[d.kind]) D.ports[isCisco(d) ? full(p.id) : p.id] = { up: false };
      if (!d.on) { D.routing = false; continue; }
      if (d.kind === 'isp') { D.ifs.push({ name: 'ETH', port: 'ETH', ip: Net.ip(WAN.ip), len: WAN.len }, { name: 'web', loop: true, ip: Net.ip(WAN.web), len: 32 }); D.allow = p => p === 80 || p === 443; continue; }
      if (d.kind === 'firewall') { D.rules = d.rules; continue; }
      const c = d.cfg, sw = isSwitch(d); if (sw) { D.vlans = [1, ...Object.keys(d.vlans || {}).map(Number)]; D.routing = d.kind === 'core' && !!c.routing; if (!D.routing && c.gw != null) D.gw = c.gw; }
      for (const [name, i] of Object.entries(c.ifs)) {
        const [phys, sub] = name.split('.'), r = `${id}:${label(name)}`;
        if (sw && D.ports[name]) { const m = oper(S, r); Object.assign(D.ports[name], { mode: m, vlan: i.vlan || 1, native: i.native || 1, allowed: i.allowed || null, blk: L.blk[r] }); if (m !== 'routed') continue; }
        if (i.ip == null) continue;
        const x = { name, ip: i.ip, len: i.len, port: phys, up: !i.shut && !c.ifs[phys]?.shut, aclIn: i.in, aclOut: i.out, nat: i.nat, helper: i.helper };
        if (sub) { if (!i.tag) continue; x.tag = i.nat1 ? null : i.tag; } else if (/^Loop/.test(name)) x.loop = true; else if (/^Vlan/.test(name)) { if (!sw) continue; x.svi = +name.slice(4); x.up = ifState(S, L, id, name).p === 'up'; }
        D.ifs.push(x);
      }
      if (D.routing) D.routes = c.routes.map(r => ({ ...r }));
      for (const [k, a] of Object.entries(c.acls)) { const rules = a.rules.filter(r => !r.remark); if (rules.length) D.acls[k] = rules; }
      if (c.natList && D.ifs.some(i => i.name === c.natList.via)) Object.assign(D.nat, { list: c.natList.acl, via: c.natList.via });
      for (const s of c.statics || []) { D.nat.statics.push(s); D.ifs.filter(i => i.nat === 'outside').forEach(i => (i.proxy ||= []).push(s[1])); }
      D.pools = Object.values(c.pools || {}).filter(p => p.net != null); D.excl = c.excl || [];
      const o = Object.entries(c.ospf || {})[0]; if (o && D.routing) D.rp = { nets: o[1].nets, passive: o[1].passive, id: o[1].id ?? Math.max(...D.ifs.map(i => i.ip), 0), def: o[1].def };
      D.allow = p => p === 22 ? !!c.rsa && !['telnet', 'none'].includes(c.vty.input) : p === 23 ? !['ssh', 'none'].includes(c.vty.input) : false;
    }
    S.cables.forEach((c, i) => { const a = node(S, c.a), b = node(S, c.b); if (!a || !b || !n.dev[a[0]] || !n.dev[b[0]]) return; n.links.push([...a, ...b]); const up = L.st[i].s !== 'down'; n.dev[a[0]].ports[a[1]].up = up; n.dev[b[0]].ports[b[1]].up = up; });
    learn(n); dhcp(n); return n;
  }
  function learn(n) { // OSPF: who is a neighbour, and what do they know
    const R = Object.values(n.dev).filter(d => d.rp), on = (d, i) => d.rp.nets.find(([a, w]) => Net.wild(i.ip, a, w)), adj = {};
    for (const d of R) { adj[d.id] = []; for (const i of d.ifs) { const a = on(d, i); if (!a || d.rp.passive.includes(i.name) || !Net.ifUp(n, d.id, i)) continue; for (const f of Net.link(n, d.id, i).found) { const o = n.dev[f.dev]; if (!o.rp || o.rp.passive.includes(f.i.name)) continue; const b = on(o, f.i); if (b && b[2] === a[2] && f.i.len === i.len && Net.same(f.i.ip, i.ip, i.len) && d.rp.id !== o.rp.id) adj[d.id].push([o.id, f.i.ip, i.name]); } } d.near = adj[d.id].map(([o, ip, i]) => ({ id: n.dev[o].rp.id, ip, i })); }
    for (const d of R) { const seen = {}, q = adj[d.id].map(([o, ip]) => [o, ip, 1]); while (q.length) { const [o, via, m] = q.shift(); if (o === d.id || seen[o]) continue; seen[o] = 1; const D = n.dev[o]; for (const i of D.ifs) if (on(D, i) && Net.ifUp(n, o, i)) d.learned.push({ net: Net.net(i.ip, i.len), len: i.len, via, ad: 110, metric: m + 1, o: 1 }); if (D.rp.def && D.routes.some(r => r.len === 0)) d.learned.push({ net: 0, len: 0, via, ad: 110, metric: 1, o: 2 }); for (const [x] of adj[o]) q.push([x, via, m + 1]); } }
  }
  function dhcp(n) {
    for (const d of Object.values(n.dev).filter(d => d.wantDhcp && d.ifs.length)) {
      const me = d.ifs[0]; Object.assign(me, { ip: 1, len: 32 }); let got = null;
      if (Net.portUp(n, d.id, me.port)) for (const f of Net.link(n, d.id, me).found) {
        let S = n.dev[f.dev]; if (f.i.helper) { const r = Net.ping(n, S.id, Net.str(f.i.helper)); if (r.ok) S = n.dev[r.go.at]; }
        const p = S.pools?.find(p => p.net === Net.net(f.i.ip, f.i.len) && p.len === f.i.len); if (!p || got) continue;
        const used = new Set(Object.values(n.dev).flatMap(x => x.ifs.map(i => i.ip))), last = p.net + 2 ** (32 - p.len) - 1; let a = p.net + 1; while (a < last && (used.has(a) || S.excl.some(([x, y]) => a >= x && a <= y))) a++;
        if (a < last) { got = [a, p.len, p.gw ?? null]; (S.bind ||= []).push({ ip: a, mac: mac(d.id) }); }
      }
      if (got) { me.ip = got[0]; me.len = got[1]; d.gw = got[2]; d.leased = true; } else { const h = parseInt(mac(d.id).slice(-4), 16); me.ip = Net.ip('169.254.0.0') + 256 * (1 + (h >> 8) % 254) + 1 + h % 254; me.len = 16; d.gw = null; d.apipa = true; }
    }
  }

  // ---- tests
  // The plain reasons why a device cannot talk at all.
  function own(S, L, who) {
    const room = roomOf(S, who), id = room ? Object.keys(S.devs).find(k => S.devs[k].kind === 'panel') : who, d = S.devs[id];
    if (!d) return `There is no way to ${Rack.the(who)} in this rack.`;
    if (!d.u) return `${Rack.cap(Rack.the(id))} is still on the shelf.`;
    if (!room && !d.on) return `${Rack.cap(Rack.the(id))} is off. Press its power button.`;
    const list = (room ? [`${id}:${room}`] : Rack.PORTS[d.kind].map(p => `${id}:${p.id}`)).map(r => Rack.cableAt(S, r)).filter(i => i >= 0);
    if (!list.length) return room ? `Nothing is plugged into port ${room} of the ${id}. That is the wire from ${Rack.the(who)}.` : `No cable is plugged into ${Rack.the(id)}.`;
    return list.every(i => L.st[i].s === 'down' || L.st[i].s === 'storm') ? L.st[list[0]].why : '';
  }
  function hops(S, L, path) {
    const o = [], at = r => node(S, r)?.[0];
    for (let k = 1; k < path.length; k++) { const [x, y] = [path[k - 1], path[k]], i = S.cables.findIndex((c, j) => L.st[j].s === 'up' && (at(c.a) === x && at(c.b) === y || at(c.a) === y && at(c.b) === x)); if (i >= 0) o.push({ i, fwd: at(S.cables[i].a) === x }); }
    return o;
  }
  // The network engine knows devices only by their names. In a sentence, most of them need "the".
  const prose = (n, t) => t.replace(new RegExp(`(\\bthe )?\\b(${Object.keys(n.dev).sort((a, b) => b.length - a.length).join('|')})\\b`, 'g'), (m, a, id) => Rack.the(id)).replace(/(^|[.?!:] )the /g, '$1The ');
  // to = the name of a device or an address. Returns {ok, why, hops, r}
  function ping(S, from, to, proto = 'icmp', port = null, L = look(S), n = net(S, L)) {
    const isIp = Net.ip(to) !== null, why = own(S, L, from) || (!isIp && own(S, L, to)); if (why) return { ok: false, why, hops: [], n };
    const r = Net.ping(n, from, to, proto, port), path = [...r.go.path, ...(r.back?.path || [])], lost = path.some(x => n.dev[x]?.storm);
    if (lost) return { ok: false, why: L.loop, hops: hops(S, L, r.go.path), r, n };
    return { ok: r.ok, why: r.ok ? '' : prose(n, !r.go.ok || !r.back ? r.go.why : `The message arrived, but the answer did not come back. ${r.back.why}`), hops: hops(S, L, r.go.path), r, n };
  }
  return { CISCO, WAN, isCisco, isSwitch, full, label, brief, clone, num, mac, blank, boot, dirty, save, enc7, dec7, hash, PORT, ruleText, vlist, ifOrder, ifText, text, cfg, far, oper, knows, vlanOf, carries, look, ifState, active, node, roomOf, hostNet, net, own, hops, ping };
})();
if (typeof globalThis !== 'undefined') globalThis.Os = Os;
