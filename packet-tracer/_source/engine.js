// A small network simulator. Used by the game, and by verify.mjs to test every lab solution.
// Device: {id, type:'host'|'router'|'switch'|'l3', ports:{name:{up}}, ifs:[...], routes:[...], acls:{}, nat:{}}
//   L3 interface: {name, port, tag, svi, ip, len, up, aclIn, aclOut, nat, vip, prio, tun:{src,dst}}
//   Switch port settings live on the port: {up, mode:'access'|'trunk'|'routed', vlan, native, allowed:null|[..]}
const Net = {
  ip(s) { const p = String(s).trim().split('.'); if (p.length !== 4 || p.some(x => !/^\d{1,3}$/.test(x) || +x > 255)) return null; return p.reduce((a, x) => a * 256 + +x, 0); },
  str(n) { return [24, 16, 8, 0].map(b => Math.floor(n / 2 ** b) % 256).join('.'); },
  mask(len) { return 2 ** 32 - 2 ** (32 - len); },
  len(s) { // "/24", "24" or "255.255.255.0"
    s = String(s).trim().replace(/^\//, ''); if (/^\d{1,2}$/.test(s)) return +s <= 32 ? +s : null;
    const m = Net.ip(s); if (m === null) return null; for (let l = 0; l <= 32; l++) if (Net.mask(l) === m) return l; return null;
  },
  net(ip, len) { const b = 2 ** (32 - len); return Math.floor(ip / b) * b; },
  same(a, b, len) { return Net.net(a, len) === Net.net(b, len); },
  wild(ip, base, w) { for (let b = 0; b < 32; b++) { const p = 2 ** b; if (Math.floor(w / p) % 2 === 0 && Math.floor(ip / p) % 2 !== Math.floor(base / p) % 2) return false; } return true; },

  peer(n, dev, port) { for (const [a, pa, b, pb] of n.links) { if (a === dev && pa === port) return [b, pb]; if (b === dev && pb === port) return [a, pa]; } return null; },
  portUp(n, dev, port) { const p = n.dev[dev].ports[port], q = Net.peer(n, dev, port); return !!(p && p.up !== false && q && n.dev[q[0]].ports[q[1]]?.up !== false); },
  ifUp(n, dev, i) {
    if (i.up === false || i.ip == null) return false;
    if (i.tun || i.loop) return true;
    if (i.svi != null) return Object.keys(n.dev[dev].ports).some(p => Net.portUp(n, dev, p));
    return Net.portUp(n, dev, i.port);
  },
  carries(p, v) { return p.mode === 'trunk' ? !p.allowed || p.allowed.includes(v) : (p.vlan || 1) === v; },
  knows(d, v) { return !d.vlans || v === 1 || d.vlans.includes(v); },

  // Which L3 interfaces can this one reach directly? Follows the frame through switches and VLANs.
  link(n, dev, i) {
    const found = [], drops = [], at = [], seen = new Set(), q = []; // at: which switch heard it, in which VLAN, on which port
    const wire = (d, port, tag, path) => { // frame leaves device d on this port
      if (!Net.portUp(n, d, port)) { const pr = Net.peer(n, d, port); if (pr) drops.push({ dev: d, why: `the link between ${d} and ${pr[0]} is down` }); return; }
      q.push([...Net.peer(n, d, port), tag, path]);
    };
    const inside = (d, v, from, path) => { // frame is inside a switch in VLAN v
      const D = n.dev[d], k = d + '|' + v; if (seen.has(k)) return; seen.add(k); at.push([d, v, from]);
      if (!Net.knows(D, v)) { drops.push({ dev: d, why: `${d} does not know VLAN ${v}` }); return; }
      for (const x of D.ifs || []) if (x.svi === v && Net.ifUp(n, d, x) && x !== i) found.push({ dev: d, i: x, path });
      for (const [name, p] of Object.entries(D.ports)) {
        if (name === from || p.mode === 'routed' || p.blk?.has(v) || !Net.peer(n, d, name)) continue;
        const to = Net.peer(n, d, name)[0];
        if (Net.carries(p, v)) wire(d, name, p.mode === 'trunk' && (p.native || 1) !== v ? v : null, path);
        else if (p.mode === 'trunk' || /switch|l3/.test(n.dev[to].type)) drops.push({ dev: d, why: `${d} does not send VLAN ${v} out of ${name}` });
      }
    };
    if (i.svi != null) inside(dev, i.svi, null, [dev]); else wire(dev, i.port, i.tag ?? null, [dev]);
    while (q.length) {
      const [d, port, tag, path0] = q.shift(), D = n.dev[d], path = [...path0, d], p = D.ports[port]; path.via = path0.via;
      if (D.type === 'fw') { const k = d + '|' + port; if (seen.has(k)) continue; seen.add(k); for (const x of Object.keys(D.ports)) if (x !== port && Net.peer(n, d, x)) { const y = [...path]; y.via = [...(path0.via || []), [d, port, x]]; wire(d, x, tag, y); } continue; }
      if (p.blk?.has(p.mode === 'trunk' ? tag ?? (p.native || 1) : p.vlan || 1)) continue;
      if ((D.type === 'switch' || D.type === 'l3') && p.mode !== 'routed') {
        if (p.mode === 'trunk') {
          const v = tag ?? (p.native || 1);
          if (Net.carries(p, v)) inside(d, v, port, path); else drops.push({ dev: d, why: `${d} does not accept VLAN ${v} on ${port}` });
        } else if (tag != null) drops.push({ dev: d, why: `${d} got a frame tagged VLAN ${tag} on ${port}, which is an access port` });
        else inside(d, p.vlan || 1, port, path);
      } else {
        const k = d + '|' + port + '|' + tag; if (seen.has(k)) continue; seen.add(k);
        const hits = (D.ifs || []).filter(x => x.port === port && (x.tag ?? null) === tag && Net.ifUp(n, d, x));
        hits.forEach(x => found.push({ dev: d, i: x, path }));
        if (!hits.length && tag != null) drops.push({ dev: d, why: `${d} has nothing for VLAN ${tag} on ${port}` });
        else if (!hits.length && D.type === 'router') drops.push({ dev: d, why: `${d} has no working address on ${port} for untagged frames` });
      }
    }
    return { found, drops, at };
  },

  // A firewall between two cables. rules: {'WAN>LAN': 'allow' | 'web' | 'block'}. Answers may always pass.
  wall(D, a, b, k) { const r = D.rules?.[`${a}>${b}`] || 'block'; return k.reply || r === 'allow' || r === 'web' && k.proto === 'tcp' && (k.dport === 80 || k.dport === 443) ? '' : `The firewall stops this kind of message from ${a} to ${b}.`; },
  acl(rules, k) {
    for (const r of rules || []) {
      const m = (s, ip) => !s || s === 'any' || Net.wild(ip, s[0], s[1]);
      if (r.proto && r.proto !== 'ip' && r.proto !== k.proto) continue;
      if (!m(r.src, k.src) || !m(r.dst, k.dst)) continue;
      if (r.port != null && r.port !== k.dport) continue;
      if (r.est && !k.reply) continue;
      return r.act === 'permit';
    }
    return !rules; // an empty or missing list does nothing here; a real list ends with deny
  },
  routes(n, dev) {
    const D = n.dev[dev], out = [];
    for (const i of D.ifs || []) if (Net.ifUp(n, dev, i)) out.push({ net: Net.net(i.ip, i.len), len: i.len, i, ad: 0, metric: 0 });
    if (D.type === 'host') { if (D.gw != null) out.push({ net: 0, len: 0, via: D.gw, ad: 1, metric: 0 }); }
    else if (D.type !== 'switch' && D.routing !== false) for (const r of [...(D.routes || []), ...(D.learned || [])]) {
      if (out.some(c => c.i && Net.same(c.i.ip, r.via, c.i.len))) out.push({ ad: 1, metric: 0, ...r });
    } else if (D.gw != null) out.push({ net: 0, len: 0, via: D.gw, ad: 1, metric: 0 });
    return out;
  },
  best(n, dev, ip) { return Net.routes(n, dev).filter(r => Net.net(ip, r.len) === r.net).sort((a, b) => b.len - a.len || a.ad - b.ad || a.metric - b.metric)[0]; },
  owns(n, dev, ip) { return (n.dev[dev].ifs || []).find(i => (i.ip === ip || i.vip === ip) && Net.ifUp(n, dev, i)); },

  // One way. Returns {ok, path:[device ids], at, why, k}
  send(n, dev, k, st, depth = 0) {
    const path = [dev], l3 = []; let came = null; k = { ...k };
    const S0 = n.dev[dev]; if (S0.type === 'host' && !S0.ifs.some(i => Net.ifUp(n, dev, i))) return { ok: false, path, at: dev, k, why: S0.ifs.some(i => i.ip != null) ? `The link of ${dev} is down. Check the port on the other end.` : `${dev} has no IP address.` };
    const dead = why => ({ ok: false, path, l3, at: path[path.length - 1], why, k });
    for (let ttl = 0; ttl < 32; ttl++) {
      const D = n.dev[dev];
      if (came) {
        if (D.acls && came.aclIn && D.acls[came.aclIn] && !Net.acl(D.acls[came.aclIn], k)) return dead(`An access list on ${dev} refused it on the way in.`);
        if (came.nat === 'outside' && D.nat) {
          const s = (D.nat.statics || []).find(x => x[1] === k.dst), t = st.xl.find(x => x.dev === dev && x.pub === k.dst && x.dst === k.src && x.port === k.dport);
          if (s) k.dst = s[0]; else if (t) { k.dst = t.src; }
        }
      }
      if (Net.owns(n, dev, k.dst)) return { ok: true, path, l3, at: dev, k };
      if (came && (D.type === 'host' || D.type === 'switch' || D.routing === false)) return dead(`${dev} received it, but it is for ${Net.str(k.dst)}. ${dev} does not pass on packets.`);
      const r = Net.best(n, dev, k.dst);
      if (!r) {
        return dead(D.type === 'host' ? `${Net.str(k.dst)} is in another network, and ${dev} has no default gateway.` : `${dev} has no route to ${Net.str(k.dst)}.`);
      }
      const next = r.i ? k.dst : r.via;
      const out = r.i || D.ifs.find(i => Net.ifUp(n, dev, i) && Net.same(i.ip, next, i.len));
      if (!out) return dead(`${dev} has the default gateway ${Net.str(next)}, which is not in its own network.`);
      if (!k.src) k.src = out.ip;
      if (came && came.nat === 'inside' && out.nat === 'outside' && D.nat) {
        const s = (D.nat.statics || []).find(x => x[0] === k.src);
        if (s) k.src = s[1];
        else if (D.nat.list && Net.acl(D.acls?.[D.nat.list], k) && D.acls?.[D.nat.list]) {
          const pub = D.ifs.find(i => i.name === D.nat.via).ip; st.xl.push({ dev, src: k.src, pub, dst: k.dst, port: k.sport }); k.src = pub;
        }
      }
      if (came && out.aclOut && D.acls?.[out.aclOut] && !Net.acl(D.acls[out.aclOut], k)) return dead(`An access list on ${dev} refused it on the way out.`);
      if (out.tun) {
        if (depth > 3) return dead('Tunnel inside a tunnel.');
        const src = D.ifs.find(i => i.name === out.tun.src)?.ip;
        const o = Net.send(n, dev, { src, dst: out.tun.dst, proto: 'gre' }, st, depth + 1);
        path.push(...o.path.slice(1)); if (!o.ok) return dead('The tunnel is broken: ' + o.why);
        const far = n.dev[o.at].ifs.find(i => i.tun && i.tun.dst === src);
        if (!far) return dead(`${o.at} has no tunnel back.`);
        dev = o.at; came = far; continue;
      }
      const L = Net.link(n, dev, out), hit = L.found.filter(f => f.i.ip === next || f.i.vip === next || f.i.proxy?.includes(next)).sort((a, b) => (b.i.prio || 100) - (a.i.prio || 100))[0];
      if (!hit) {
        const near = L.drops[0]; // show where the frame got stuck
        const reach = near && Net.walk(n, dev, near.dev); if (reach) path.push(...reach.slice(1));
        return dead(`${dev} asked "who has ${Net.str(next)}?" and nobody answered.` + (near ? ` Reason: ${near.why}.` : ''));
      }
      if (L.found.filter(f => f.i.ip === next).length > 1 && hit.i.vip !== next) return dead(`Two devices use the address ${Net.str(next)}.`);
      for (const [f, a, b] of hit.path.via || []) { const why = Net.wall(n.dev[f], a, b, k); if (why) { path.push(...hit.path.slice(1, hit.path.indexOf(f) + 1)); return dead(why); } }
      path.push(...hit.path.slice(1)); dev = hit.dev; came = hit.i; l3.push([dev, came.ip]);
    }
    return dead('The packet went in circles until its TTL ran out. Two routers send it to each other.');
  },
  walk(n, a, b) { const q = [[a]], s = new Set([a]); while (q.length) { const p = q.shift(), x = p[p.length - 1]; if (x === b) return p; for (const [c, , d] of n.links) { const y = c === x ? d : d === x ? c : null; if (y && !s.has(y)) { s.add(y); q.push([...p, y]); } } } return null; },

  // There and back again. dst is a device id or an address.
  ping(n, src, dst, proto = 'icmp', dport = null) {
    const st = { xl: [] }, S = n.dev[src];
    let d = Net.ip(dst);
    if (d === null) { const i = (n.dev[dst].ifs || []).filter(i => i.ip != null); const near = i.find(x => S.ifs.some(y => y.ip != null && Net.same(x.ip, y.ip, x.len))); d = (near || i[0])?.ip; if (d == null) return { ok: false, go: { path: [src], ok: false, at: src, why: `${dst} has no IP address.` } }; }
    const sport = dport == null ? 1 : 40000;
    const go = Net.send(n, src, { dst: d, proto, sport, dport }, st);
    if (!go.ok) return { ok: false, go };
    const T = n.dev[go.at];
    if (proto === 'tcp' && T.allow && T.allow(dport, go.k) === false) return { ok: false, go: { ...go, ok: false, why: `${go.at} does not accept port ${dport}.` } };
    const back = Net.send(n, go.at, { src: go.k.dst, dst: go.k.src, proto, sport: dport, dport: sport, reply: true }, st);
    return { ok: back.ok && back.at === src, xl: st.xl, go, back: back.ok && back.at !== src ? { ...back, ok: false, why: `The answer went to ${back.at}, not to ${src}.` } : back };
  },
};
if (typeof globalThis !== 'undefined') globalThis.Net = Net;
