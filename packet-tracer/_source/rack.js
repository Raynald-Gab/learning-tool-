// The rack game: devices, ports, cables, what a player can do with his hands, and the goals of a job. Nothing is drawn here.
// The settings of the devices are in rack-os.js, the terminal is in rack-cli.js and the jobs are in rack-jobs.js.
(function (g) {
const W = 760, U = 66, H = 10; // face width, one rack unit and rack height (units), in drawing units

const KIND = {
  isp: { u: 1, name: 'Line of the provider', power: 1, about: 'The box of the internet company. Its address is 203.0.113.1. You cannot change its settings, only plug a cable into ETH.' },
  router: { u: 1, name: 'Router 2911', power: 1, about: 'Joins networks that have different addresses. Its ports are off until you type no shutdown.' },
  firewall: { u: 1, name: 'Firewall', power: 1, about: 'Checks who may talk to whom. WAN is the outside, LAN is your own network, and DMZ is for servers that strangers may visit. It sits in the cable and needs no address.' },
  core: { u: 1, name: 'Layer 3 switch 3560', power: 1, about: 'A switch that can also route between VLANs. Copper goes into Fa0/1 to Fa0/24, fibre into G0/1 and G0/2.' },
  switch: { u: 1, name: 'Switch 2960', power: 1, about: 'Joins devices into one network. Copper goes into Fa0/1 to Fa0/24, fibre into G0/1 and G0/2.' },
  panel: { u: 1, name: 'Patch panel', about: 'The end of the wires in the walls. Port 5 goes to the wall socket in room 5. It has no power and no settings.' },
  manager: { u: 1, name: 'Cable manager', about: 'Holds cables so that they do not hang in front of other devices. It has no ports.' },
  server: { u: 1, name: 'Server', power: 1, about: 'A computer that serves others. NIC1 and NIC2 are its two network cards. One cable is enough to work, two are safer.' },
  ups: { u: 2, name: 'UPS', power: 1, about: 'A large battery that keeps the rack running in a power cut. It is very heavy, so it belongs at the bottom.' }
};
const P = (id, x, y, row, fibre, tag) => ({ id, x, y, row, fibre: !!fibre, tag: tag || id });
const sw = () => {
  const a = [];
  for (let c = 0; c < 12; c++) for (let r = 0; r < 2; r++) { const n = String(c * 2 + r + 1); a.push(P('Fa0/' + n, 212 + c * 34 + (c > 5 ? 12 : 0), r ? 44 : 22, r, 0, n)); }
  for (let i = 0; i < 2; i++) a.push(P('G0/' + (i + 1), 654, i ? 44 : 22, i, 1));
  return a;
};
const PORTS = {
  isp: [P('ETH', 706, 33, null)],
  router: [0, 1, 2].map(n => P('G0/' + n, 460 + n * 76, 33, null)),
  firewall: ['WAN', 'LAN', 'DMZ'].map((n, i) => P(n, 546 + i * 78, 33, null)),
  core: sw(), switch: sw(),
  panel: Array.from({ length: 24 }, (_, i) => P(String(i + 1), 212 + (i % 12) * 42 + Math.floor((i % 12) / 3) * 8, i > 11 ? 44 : 22, i > 11 ? 1 : 0)),
  server: ['NIC1', 'NIC2'].map((n, i) => P(n, 628 + i * 74, 33, null)),
  manager: [], ups: []
};
const CON = { x: 709, y: 33 }; // the console port of routers and switches

// ---- names
const the = n => n === 'Internet' ? 'the internet' : /^(Switch|Router|Room) /.test(n) ? n : 'the ' + n;
const cap = s => s[0].toUpperCase() + s.slice(1);
const split = r => { const i = r.lastIndexOf(':'); return [r.slice(0, i), r.slice(i + 1)]; };
const portName = p => /^\d/.test(p) ? 'port ' + p : p;
const refName = r => { const [d, p] = split(r); return `${portName(p)} of ${the(d)}`; };

// ---- looking things up
const portOf = (S, r) => { const [d, p] = split(r); return S.devs[d] && PORTS[S.devs[d].kind].find(x => x.id === p); };
const cableAt = (S, r) => S.cables.findIndex(c => c.a === r || c.b === r);
const size = d => KIND[d.kind].u;
const clone = S => JSON.parse(JSON.stringify(S)), roomName = (S, p) => S.rooms[p]?.name;
function fits(S, id, u) {
  const n = size(S.devs[id]);
  if (u < 1 || u + n - 1 > H) return false;
  return Object.entries(S.devs).every(([k, d]) => k === id || !d.u || u >= d.u + size(d) || d.u >= u + n);
}
// The unit to use when the player points at unit u: a tall device may also hang down from it.
const spot = (S, id, u) => { for (let k = 0; k < size(S.devs[id]); k++) if (fits(S, id, u - k)) return u - k; return 0; };

// ---- everything a player can do with his hands and in the windows. Returns '' or the reason why not.
const isAddr = t => { const n = Net.ip(t || ''), a = n / 2 ** 24; return n !== null && a >= 1 && a < 224 && Math.floor(a) !== 127; };
function apply(S, [op, a, b, c]) {
  if (op === 'type') { Cli.type(S, a, b); return ''; }
  if (op === 'pc') { // the address of a computer
    const h = Os.hostNet(S, a); if (!h) return 'There is no such computer.'; if (b.dhcp) { for (const k in h) delete h[k]; h.dhcp = true; return ''; }
    if (!isAddr(b.ip)) return 'That is not a correct IP address. It looks like 192.168.1.101.'; if (!(b.len >= 8 && b.len <= 30)) return 'That is not a correct mask. For most networks it is 255.255.255.0.';
    const i = Net.ip(b.ip), n = Net.net(i, b.len); if (i === n || i === n + 2 ** (32 - b.len) - 1) return `${b.ip} is the first or the last address of its network. A computer cannot use it.`;
    if (b.gw && !isAddr(b.gw)) return 'That is not a correct gateway. It is the address of the router, or empty.';
    for (const k in h) delete h[k]; Object.assign(h, { ip: b.ip, len: b.len }, b.gw ? { gw: b.gw } : {}); return '';
  }
  const id = S.devs[a] ? a : split(a)[0], d = S.devs[id];
  if (!d) return 'There is no such device.';
  if (op === 'mount') {
    if (d.u) return `${cap(the(a))} is already in the rack.`;
    if (!fits(S, a, b)) return size(d) > 1 ? `${cap(the(a))} is ${size(d)} units high. It needs ${size(d)} free units on top of each other.` : 'That unit is taken.';
    d.u = b; return '';
  }
  if (!d.u) return `${cap(the(id))} is still on the shelf.`;
  if (op === 'unmount') { S.cables = S.cables.filter(x => split(x.a)[0] !== a && split(x.b)[0] !== a); d.u = null; d.on = false; return ''; }
  if (op === 'power') { if (!KIND[d.kind].power) return `${cap(the(a))} needs no power.`; d.on = !!b; if (d.on && Os.isCisco(d)) Os.boot(d); return ''; }
  if (op === 'rule') { if (d.kind !== 'firewall' || !(b in d.rules) || !['allow', 'web', 'block'].includes(c)) return 'There is no such rule.'; d.rules[b] = c; return ''; }
  if (op === 'unplug') { const i = cableAt(S, a); if (i < 0) return 'There is no cable in that port.'; S.cables.splice(i, 1); return ''; }
  if (op === 'plug') {
    const pa = portOf(S, a), pb = portOf(S, b), t = c || 'copper';
    if (!pa || !pb) return 'There is no such port.';
    if (!S.devs[split(b)[0]].u) return `${cap(the(split(b)[0]))} is still on the shelf.`;
    if (split(b)[0] === id) return 'Both ends are on the same device. Plug the other end into another device.';
    for (const r of [a, b]) if (cableAt(S, r) >= 0) return `${cap(refName(r))} already has a cable.`;
    for (const [p, r] of [[pa, a], [pb, b]]) if (p.fibre !== (t === 'fibre')) return p.fibre ? `A copper plug does not fit into ${refName(r)}. That is a fibre port, so pick the fibre cable.` : `A fibre plug does not fit into ${refName(r)}. That is a copper port, so pick the copper cable.`;
    S.cables.push({ a, b, t }); return '';
  }
  return 'Unknown action.';
}

// ---- goals
const who = q => q.name || (q.to && the(q.to)), both = l => l.map((x, i) => i ? the(x) : cap(the(x))).join(', ').replace(/, ([^,]*)$/, ' and $1');
const goalText = q => ({
  reach: () => `${cap(the(q.from))} ${q.as === 'web' ? 'can open the website on' : 'reaches'} ${who(q)}`,
  block: () => `${cap(the(q.from))} must not reach ${who(q)}`,
  survive: () => `${cap(the(q.from))} still reaches ${who(q)} when ${the(q.off)} dies`,
  cut: () => 'After a power cut, everything still works',
  ping: () => `Use the command prompt of ${the(q.from)} to ping ${who(q)}`,
  low: () => `${cap(the(q.dev))} is in the two lowest units and turned on`,
  near: () => `${cap(the(q.a))} is right next to ${the(q.b)}`,
  fibre: () => `${cap(the(q.a))} and ${the(q.b)} are joined by fibre`,
  one: () => `Only one cable between ${the(q.a)} and ${the(q.b)}`,
  named: () => `The hostname of ${the(q.dev)} is ${q.host}`,
  lock: () => `${cap(the(q.dev))} asks for a password on the console and after enable`,
  vlan: () => `${both(q.who)} ${q.who.length > 1 ? 'are' : 'is'} in VLAN ${q.id}${q.vname ? `, named ${q.vname}` : ''}`,
  dhcp: () => `${both(q.who)} get${q.who.length > 1 ? '' : 's'} an address by DHCP`,
  free: () => `DHCP gives out no address below .${q.min}`,
  ospf: () => `${cap(the(q.a))} and ${the(q.b)} are OSPF neighbours`,
  root: () => `${cap(the(q.dev))} is the root of the spanning tree`,
  ssh: () => `${cap(the(q.from))} can log in to ${the(q.dev)} with SSH, but not with Telnet`,
  hidden: () => `Nobody can read a password in the settings of ${the(q.dev)}`
})[q.t]();
const between = (S, a, b) => S.cables.map((c, i) => [c, i]).filter(([c]) => { const x = split(c.a)[0], y = split(c.b)[0]; return (x === a && y === b) || (x === b && y === a); });
// The switch port that a computer is plugged into, through the patch panel.
function portFor(S, w) { const r = Os.roomOf(S, w), panel = Object.keys(S.devs).find(k => S.devs[k].kind === 'panel'), i = r ? cableAt(S, `${panel}:${r}`) : S.cables.findIndex(c => split(c.a)[0] === w || split(c.b)[0] === w), c = S.cables[i]; return c && [c.a, c.b].find(x => Os.isSwitch(S.devs[split(x)[0]])); }
const send = (S, q) => { const r = Os.ping(S, q.from, q.to === 'Internet' ? Os.WAN.web : q.to, q.as === 'web' ? 'tcp' : 'icmp', q.as === 'web' ? 80 : null); if (!r.ok && /internet has no route to (10|172|192)\./.test(r.why)) r.why = 'The message arrived, but the internet cannot answer a private address. The router must translate it (NAT).'; return r; };
const off = d => !d.u ? 'is still on the shelf' : 'is off';
function check(S, q, all = []) {
  const no = (why, more) => ({ ok: false, why, ...more }), yes = more => ({ ok: true, why: '', ...more }), d = S.devs[q.dev];
  if (d && (!d.u || !d.on)) return no(`${cap(the(q.dev))} ${off(d)}.`);
  if (q.t === 'reach') { const r = send(S, q); return r.ok ? yes({ hops: r.hops }) : no(r.why, { hops: r.hops }); }
  if (q.t === 'block') { const own = Os.own(S, Os.look(S), q.from); if (own) return no(own); const r = send(S, q); return r.ok ? no(`${cap(the(q.from))} got through to ${who(q)}.`, { hops: r.hops }) : yes({ hops: r.hops, stopped: true }); }
  if (q.t === 'survive') { const T = clone(S); T.devs[q.off].on = false; const r = send(T, q); return r.ok ? yes({ hops: r.hops, states: [T] }) : no(r.why.startsWith(`${cap(the(q.off))} is off`) ? `With ${the(q.off)} dead, there is no other way from ${the(q.from)} to ${who(q)}.` : `With ${the(q.off)} dead: ${r.why}`, { hops: r.hops, states: [T] }); }
  if (q.t === 'cut') {
    const dark = clone(S), T = clone(S), lost = Object.keys(S.devs).filter(k => Os.isCisco(S.devs[k]) && S.devs[k].on && Os.dirty(S.devs[k]));
    for (const x of Object.values(dark.devs)) if (x.kind !== 'ups') x.on = false; for (const x of Object.values(T.devs)) if (Os.isCisco(x) && x.on) Os.boot(x);
    for (const g of all) if (g.t !== 'cut' && g.t !== 'ping') { const r = check(T, g); if (!r.ok) return no(`After the power cut: ${r.why}${lost.length ? ` Not saved: ${lost.map(the).join(', ')}. Type write memory there.` : ''}`, { states: [dark, T] }); }
    return yes({ states: [dark, T] });
  }
  if (q.t === 'ping') return S.did?.[`${q.from}>${q.to}`] ? yes() : no(`Open the command prompt of ${the(q.from)} and ping ${who(q)} yourself.`);
  if (q.t === 'low') return d.u === 1 ? yes() : no(`${cap(the(q.dev))} is too high. Its weight could tip the rack over.`);
  if (q.t === 'near') {
    const a = S.devs[q.a], b = S.devs[q.b];
    if (!a.u || !b.u) return no(`${cap(the(a.u ? q.b : q.a))} is still on the shelf.`);
    const [lo, hi] = a.u < b.u ? [a, b] : [b, a]; let ok = true;
    for (let u = lo.u + size(lo); u < hi.u; u++) ok &&= Object.values(S.devs).some(x => x.kind === 'manager' && x.u === u);
    return ok ? yes() : no(`${cap(the(q.a))} is too far from ${the(q.b)}. Only a cable manager may sit between them.`);
  }
  if (q.t === 'fibre') { const L = Os.look(S); return between(S, q.a, q.b).some(([c, i]) => c.t === 'fibre' && L.st[i].s !== 'down') ? yes() : no(`No working fibre cable joins ${the(q.a)} and ${the(q.b)}.`); }
  if (q.t === 'one') { const n = between(S, q.a, q.b).length; return n === 1 ? yes() : no(n ? `There are ${n} cables between ${the(q.a)} and ${the(q.b)}.` : `No cable joins ${the(q.a)} and ${the(q.b)}.`); }
  if (q.t === 'named') return d.cfg.host === q.host ? yes() : no(`${cap(the(q.dev))} is called ${d.cfg.host} now, not ${q.host}. Capital letters count.`);
  if (q.t === 'lock') { const c = d.cfg; return !c.secret ? no(`${cap(the(q.dev))} has no enable secret.`) : !c.con.login || c.con.login === 'yes' && !c.con.pass || c.con.login === 'local' && !Object.keys(c.users).length ? no(`Everybody with a cable can use the console of ${the(q.dev)}. It needs a password and login under line console 0.`) : yes(); }
  if (q.t === 'vlan') {
    for (const w of q.who) { const r = portFor(S, w); if (!r) return no(`${cap(the(w))} is not plugged into a switch.`); const [id] = split(r), x = S.devs[id]; if (Os.oper(S, r) !== 'access' || Os.vlanOf(S, r) !== q.id) return no(`${cap(refName(r))} is ${Os.oper(S, r) === 'access' ? `in VLAN ${Os.vlanOf(S, r)}` : 'a trunk'}. ${cap(the(w))} belongs in VLAN ${q.id}.`); if (!Os.knows(x, q.id)) return no(`${cap(the(id))} does not know VLAN ${q.id}.`); if (q.vname && x.vlans[q.id] !== q.vname) return no(`VLAN ${q.id} on ${the(id)} is called ${x.vlans[q.id]}, not ${q.vname}.`); }
    return yes();
  }
  if (q.t === 'dhcp' || q.t === 'free') { const n = Os.net(S); for (const w of q.who) { const x = n.dev[w]; if (!Os.hostNet(S, w).dhcp) return no(`${cap(the(w))} has a fixed address. Turn on DHCP in its IP settings.`); if (!x?.leased) return no(`${cap(the(w))} gets no address. No DHCP server answers it.`); if (q.min && x.ifs[0].ip % 256 < q.min) return no(`${cap(the(w))} got ${Net.str(x.ifs[0].ip)}, and that belongs to the servers.`); } return yes(); }
  if (q.t === 'ospf') { const n = Os.net(S), a = n.dev[q.a], b = n.dev[q.b]; return a?.near?.some(x => b?.rp && x.id === b.rp.id) ? yes() : no(`${cap(the(q.a))} and ${the(q.b)} are not OSPF neighbours yet.`); }
  if (q.t === 'root') { const t = Os.look(S).tree[1]?.[q.dev]; return t?.root === q.dev ? yes() : no(`${cap(the(t?.root || 'another switch'))} is the root of the spanning tree now.`); }
  if (q.t === 'ssh') {
    const c = d.cfg, r = Os.ping(S, q.from, q.dev, 'tcp', 22), t = Os.ping(S, q.from, q.dev, 'tcp', 23); if (!r.ok) return no(/does not accept/.test(r.why) ? `${cap(the(q.dev))} does not answer SSH. It needs a domain name and RSA keys, and SSH allowed on line vty 0 15.` : r.why, { hops: r.hops });
    if (c.vty.login !== 'local' || !Object.keys(c.users).length) return no('SSH answers, but nobody can log in. It needs a username, and login local on the vty lines.'); if (c.ssh2 && c.rsa < 768) return no('The RSA key is too short for SSH version 2. Make one with 1024 bits.'); return t.ok ? no(`${cap(the(q.dev))} still accepts Telnet, which sends passwords in plain text.`, { hops: t.hops }) : yes({ hops: r.hops });
  }
  const c = d.cfg, open = c.pass || [c.con, c.vty, c.vty2].some(l => l?.pass) || Object.values(c.users).some(u => u.pass); return open && !c.enc ? no(`A password in the settings of ${the(q.dev)} can still be read.`) : yes();
}

// ---- how a cable runs: out of the port, along a lane between devices, and down the side of the rack if needed
const top = d => H - d.u - size(d) + 1; // screen row of the upper edge, 0 = top of the rack
function pos(S, r) { const [id, p] = split(r), d = S.devs[id], x = PORTS[d.kind].find(q => q.id === p); return { x: x.x, y: top(d) * U + x.y, row: x.row, d }; }
function routes(S) {
  const used = {}, side = { l: 0, r: 0 };
  const lane = (p, dir) => { const t = top(p.d), edge = dir < 0 ? t : t + size(p.d), row = dir < 0 ? t - 1 : edge, m = Object.values(S.devs).some(d => d.kind === 'manager' && d.u && top(d) === row); return m ? row + .5 : edge; };
  return S.cables.map(c => {
    const A = pos(S, c.a), B = pos(S, c.b), dir = (p, o) => p.row === 0 ? -1 : p.row === 1 ? 1 : o.y < p.y ? -1 : 1;
    const la = lane(A, dir(A, B)), lb = lane(B, dir(B, A)), y = l => { const k = used[l] = (used[l] ?? -1) + 1; return l * U + ((k * 2) % 5 - 2) * (l % 1 ? 7 : 3); };
    if (la === lb) { const v = y(la); return [[A.x, A.y], [A.x, v], [B.x, v], [B.x, B.y]]; }
    const s = (A.x + B.x) / 2 > 400 ? 'r' : 'l', n = side[s]++ % 6, gx = s === 'r' ? W + 11 + n * 8 : -11 - n * 8, ya = y(la), yb = y(lb);
    return [[A.x, A.y], [A.x, ya], [gx, ya], [gx, yb], [B.x, yb], [B.x, B.y]];
  });
}
// The same line with round corners, as a list of points.
function bend(path, r = 14) {
  const p = path.filter((a, i) => !i || Math.hypot(a[0] - path[i - 1][0], a[1] - path[i - 1][1]) > .5), o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la / 2, lc / 2);
    const s = [b[0] + (a[0] - b[0]) / la * k, b[1] + (a[1] - b[1]) / la * k], e = [b[0] + (c[0] - b[0]) / lc * k, b[1] + (c[1] - b[1]) / lc * k];
    for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; o.push([0, 1].map(n => u * u * s[n] + 2 * u * t * b[n] + t * t * e[n])); }
  }
  return p.length > 1 ? [...o, p.at(-1)] : o;
}
// What the little light on a port shows.
const LAMP = { up: '#a4ff5c', down: '#ff3b30', blocked: '#ffb020', storm: '#ffb020', free: '#7d2626', off: '#24272d' };
function lamp(S, L, r) { const d = S.devs[split(r)[0]], i = cableAt(S, r), on = KIND[d.kind].power ? d.on : true; return !on ? 'off' : i < 0 ? KIND[d.kind].power ? 'free' : 'off' : L.st[i].s === 'blocked' && L.st[i].at !== r ? 'up' : L.st[i].s; } // amber only on the side that is closed
const COLOR = { fibre: '#35d6dd', net: '#ff453a', server: '#4c8dff', room: '#ffb020', link: '#9be36a', console: '#8fd8ff' };
function color(S, c) {
  const k = [c.a, c.b].map(r => S.devs[split(r)[0]].kind);
  return COLOR[c.t === 'fibre' ? 'fibre' : k.some(x => x === 'router' || x === 'firewall' || x === 'isp') ? 'net' : k.includes('server') ? 'server' : k.includes('panel') ? 'room' : 'link'];
}

// One step of an answer in words.
const RULE = { allow: 'Allow everything', web: 'Allow only web pages', block: 'Block everything' }, maskOf = l => Net.str(Net.mask(l));
const say = ([op, a, b, c]) => ({
  mount: () => `Put ${the(a)} in unit ${b}.`, unmount: () => `Take ${the(a)} out of the rack.`, power: () => `Turn ${b ? 'on' : 'off'} ${the(a)}.`,
  plug: () => `Run a ${c} cable from ${refName(a)} to ${refName(b)}.`, unplug: () => `Unplug the cable in ${refName(a)}.`,
  pc: () => b.dhcp ? `Set ${the(a)} to DHCP.` : `Give ${the(a)} the address ${b.ip}, mask ${maskOf(b.len)}${b.gw ? `, gateway ${b.gw}` : ''}.`,
  rule: () => `On the firewall, from ${b.replace('>', ' to ')}: ${RULE[c].toLowerCase()}.`,
  type: () => S0(a) ? `Open the command prompt of ${the(a)} and type:` : `Open the terminal of ${the(a)} and type:`
})[op]();
const S0 = a => /PC|server|Database|recorder|camera/i.test(a);

g.Rack = { W, U, H, KIND, PORTS, CON, COLOR, RULE, JOBS: [], the, cap, split, portName, refName, portOf, cableAt, roomName, size, clone, fits, spot, apply, check, portFor, goalText, top, pos, routes, bend, color, LAMP, lamp, say, look: S => Os.look(S) };
})(globalThis);
