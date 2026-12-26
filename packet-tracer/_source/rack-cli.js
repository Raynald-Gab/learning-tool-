// The terminal of the rack game: what a Cisco device or a PC answers when you type.
// Every command here also exists in Packet Tracer. verify-rack.mjs checks that.
const Cli = (() => {
  const { full, label, brief, mac, num, isSwitch, isCisco } = Os, K = Os.CISCO, ip = Net.str, M = l => ip(Net.mask(l)), pad = (s, n) => String(s).padEnd(n), lp = (s, n) => String(s).padStart(n);
  const TYPES = { s: ['FastEthernet', 'GigabitEthernet', 'Vlan'], l: ['FastEthernet', 'GigabitEthernet', 'Loopback', 'Vlan'], r: ['GigabitEthernet', 'Loopback', 'Vlan'] };
  const MODEL = { s: 'WS-C2960-24TT-L', l: 'WS-C3560-24PS', r: 'CISCO2911/K9' }, SHORT = { s: '2960', l: '3560', r: 'C2900' };

  // ---------- grammar: [modes, models, pattern, what it does]. {type|label} is a value, [x] may be left out, a|b is a choice.
  const T = {}, on = (modes, models, pattern, fn) => modes.split(' ').forEach(m => { const k = [...models].filter(x => !(m in HAS) || HAS[m].includes(x)).join(''); if (k) (T[m] ||= []).push([k, pattern, fn]); });
  const HAS = { ifl2: 'sl', ifl3: 'lr', ifsvi: 'slr', ifsub: 'r', iflo: 'lr', vlan: 'sl', line: 'slr', ospf: 'lr', dhcp: 'lr', std: 'slr', ext: 'slr' }; // which model has which mode
  const H = { // help texts for the ? key
    'enable': 'Go to privileged mode', 'disable': 'Leave privileged mode', 'exit': 'Go back one level', 'logout': 'Leave this device', 'end': 'Go back to privileged mode', 'configure': 'Change the settings', 'terminal': 'From this terminal',
    'show': 'Show information about the device', 'ping': 'Test whether an address answers', 'traceroute': 'Show every router on the way', 'ssh': 'Open a secure connection to a device', 'telnet': 'Open an unprotected connection to a device', '-l': 'Log in with this user name',
    'copy': 'Copy a configuration', 'running-config': 'The settings in use now', 'startup-config': 'The settings used after a restart', 'write': 'Save the running configuration', 'memory': 'Save to the startup configuration', 'erase': 'Erase the saved settings', 'reload': 'Restart the device', 'delete': 'Delete a file', 'clear': 'Forget learned information',
    'version': 'Software and hardware', 'vlan': 'VLANs', 'brief': 'Short list', 'interfaces': 'State of the interfaces', 'status': 'One line per port', 'trunk': 'Ports that carry many VLANs', 'switchport': 'Switch settings of a port', 'ip': 'Internet Protocol', 'interface': 'An interface', 'route': 'Routes', 'mac': 'MAC addresses', 'address-table': 'Which MAC address is on which port', 'mac-address-table': 'Which MAC address is on which port', 'arp': 'Which IP address has which MAC address', 'cdp': 'Cisco devices at the other end of a cable', 'neighbors': 'The devices next door', 'detail': 'With IP address and software', 'spanning-tree': 'Loop protection', 'access-lists': 'Rules about who may pass', 'nat': 'Address translation', 'translations': 'Translations in use', 'translation': 'Translations in use', 'dhcp': 'Give addresses to computers', 'binding': 'Addresses given out', 'ospf': 'The OSPF routing protocol', 'neighbor': 'Routers that OSPF talks to', 'history': 'The commands you typed',
    'hostname': 'Name of this device', 'secret': 'A password that is stored scrambled', 'password': 'A password', 'service': 'Turn a service on', 'password-encryption': 'Scramble the passwords in the configuration', 'username': 'An account', 'privilege': 'What this account may do', 'banner': 'Text before the login', 'motd': 'Message of the day', 'crypto': 'Encryption', 'key': 'Keys', 'generate': 'Make new keys', 'zeroize': 'Remove keys', 'rsa': 'RSA keys', 'general-keys': 'One pair for everything', 'modulus': 'Size of the key',
    'domain-lookup': 'Look up names with DNS', 'domain-name': 'Domain of this device', 'default-gateway': 'Router for the switch itself', 'routing': 'Route between networks', 'excluded-address': 'Addresses that DHCP must not give out', 'pool': 'A group of addresses', 'inside': 'The side of your own network', 'outside': 'The side of the internet', 'source': 'Translate the sender', 'list': 'Everybody in this access list', 'static': 'Always the same translation', 'overload': 'Many computers share one address', 'access-list': 'A list of rules', 'standard': 'Looks only at the sender', 'extended': 'Looks at sender, receiver and service', 'permit': 'Let it pass', 'deny': 'Stop it', 'remark': 'A comment', 'any': 'Every address', 'host': 'One single address', 'eq': 'Only this port number', 'established': 'Only answers', 'icmp': 'Ping', 'tcp': 'TCP, for example web pages', 'udp': 'UDP, for example DNS',
    'line': 'A way to log in', 'console': 'The console port', 'vty': 'Telnet and SSH', 'login': 'Ask for the password', 'local': 'Use the accounts of this device', 'logging': 'Messages', 'synchronous': 'Messages do not break your typing', 'exec-timeout': 'Log out after some minutes', 'transport': 'Which protocols may connect', 'input': 'For incoming connections', 'all': 'Everything', 'none': 'Nothing',
    'router': 'A routing protocol', 'range': 'Several interfaces at once', 'mode': 'Which kind', 'pvst': 'One tree per VLAN', 'rapid-pvst': 'One fast tree per VLAN', 'root': 'Make this switch the center', 'primary': 'First choice', 'secondary': 'Second choice', 'priority': 'The lowest number becomes the root', 'portfast': 'Turn on at once, for ports with a computer',
    'description': 'A note about this interface', 'shutdown': 'Turn the interface off', 'no': 'Undo a command', 'do': 'Run a command from outside configuration mode', 'address': 'IP address and mask', 'access': 'For one computer, one VLAN', 'dynamic': 'Agree with the other side', 'auto': 'Trunk if the other side asks', 'desirable': 'Ask the other side for a trunk', 'encapsulation': 'How VLANs are marked', 'dot1q': 'The standard way, 802.1Q', 'native': 'The VLAN without a mark', 'allowed': 'VLANs that may pass', 'add': 'Also these', 'remove': 'No longer these', 'except': 'All but these', 'nonegotiate': 'Do not talk about trunks', 'access-group': 'Use an access list here', 'in': 'For traffic that comes in', 'out': 'For traffic that goes out', 'helper-address': 'Pass DHCP requests to this server', 'name': 'Name of the VLAN',
    'network': 'Addresses this belongs to', 'default-router': 'Gateway for the computers', 'dns-server': 'DNS server for the computers', 'router-id': 'Number of this router', 'area': 'OSPF area', 'passive-interface': 'No OSPF messages out of here', 'default-information': 'The default route', 'originate': 'Tell the others about it', 'log-adjacency-changes': 'Report neighbours that come and go', '*': 'All of them', 'flash:vlan.dat': 'The file with the VLANs', 'vlan.dat': 'The file with the VLANs', 'arp-cache': 'The ARP table', 'connected': 'Networks on its own interfaces'
  };
  const alt = t => t[0] === '{' ? [t] : t.split('|');
  function expand(pattern) { let o = [[]]; for (const t of pattern.split(' ')) { const m = t.match(/^\[(.*)\]$/), add = alt(m ? m[1] : t); o = [...(m ? o : []), ...o.flatMap(r => add.map(x => [...r, x]))]; } return o; }
  const cache = {}, node = () => ({ kw: {}, ps: [], fn: null });
  function tree(k, mode) {
    return cache[k + mode] ||= (T[mode] || []).filter(x => x[0].includes(k)).reduce((root, [, pattern, fn]) => {
      for (const ts of expand(pattern)) { let n = root; for (const t of ts) if (t[0] === '{') { let p = n.ps.find(p => p.t === t); if (!p) n.ps.push(p = { t, n: node() }); n = p.n; } else n = n.kw[t] ||= node(); n.fn = fn; } return root;
    }, node());
  }
  const vlans = t => { const o = []; for (const x of t.split(',')) { const m = x.match(/^(\d+)(?:-(\d+))?$/); if (!m || +m[1] < 1 || +(m[2] || m[1]) > 4094 || +(m[2] || m[1]) < +m[1]) return null; for (let v = +m[1]; v <= +(m[2] || m[1]); v++) o.push(v); } return [...new Set(o)].sort((a, b) => a - b); };
  function ifName(k, w, i) { // fa0/1, f 0/1, g0/0.10, vlan 10
    const m = w[i].t.match(/^([a-z]+)([\d/.]*)$/i), ts = m && TYPES[k].filter(t => t.toLowerCase().startsWith(m[1].toLowerCase())); if (!ts || ts.length !== 1) return null;
    if (m[2]) return { v: ts[0] + m[2], used: 1 }; if (!w[i + 1]) return 'short'; return /^[\d/.]+$/.test(w[i + 1].t) ? { v: ts[0] + w[i + 1].t, used: 2 } : null;
  }
  function take(k, t, w, i, text) {
    const x = w[i].t, [ty] = t.slice(1, -1).split('|'), r = ty.match(/^n(\d+)-(\d+)$/), one = v => v == null ? null : { v, used: 1 };
    if (r) return /^\d+$/.test(x) && +x >= +r[1] && +x <= +r[2] ? one(+x) : null;
    if (ty === 'ip') return one(Net.ip(x)); if (ty === 'word') return one(x); if (ty === 'line') return { v: text.slice(w[i].at).trim(), used: w.length - i };
    if (ty === 'vlans') return one(vlans(x)); if (ty === 'if') return ifName(k, w, i);
    const o = []; for (const p of text.slice(w[i].at).replace(/\s+/g, '').split(',')) { // a range: fa0/1-4,g0/1
      const m = p.match(/^([a-z]+)(\d+\/)(\d+)(?:-(?:[a-z]*\d+\/)?(\d+))?$/i), q = m && TYPES[k].filter(t => t.toLowerCase().startsWith(m[1].toLowerCase())); if (!q || q.length !== 1) return null; for (let n = +m[3]; n <= +(m[4] || m[3]); n++) o.push(q[0] + m[2] + n);
    } return o.length ? { v: o, used: w.length - i } : null;
  }
  const words = text => [...text.matchAll(/\S+/g)].map(m => ({ t: m[0], at: m.index })), same = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
  function walk(k, root, text, w = words(text)) {
    let n = root, i = 0; const a = [], path = [], seq = []; // seq: words and {v: value} in the order they were typed
    while (i < w.length) {
      const t = w[i].t.toLowerCase(), ks = Object.keys(n.kw), hit = n.kw[t] ? [t] : ks.filter(x => x.startsWith(t));
      if (hit.length === 1) { n = n.kw[hit[0]]; path.push(hit[0]); seq.push(hit[0]); i++; continue; }
      if (hit.length > 1) return { err: 'ambiguous', at: w[i].at, i };
      let got = null; for (const p of n.ps) { const r = take(k, p.t, w, i, text); if (r === 'short') return { err: 'incomplete', at: text.length, i, n: null }; if (r) { got = r; n = p.n; break; } }
      if (!got) return { err: 'invalid', at: w[i].at + (n.ps.length ? 0 : Math.max(0, ...ks.map(x => same(x, t)))), i };
      a.push(got.v); seq.push({ v: got.v }); i += got.used;
    }
    return n.fn ? { fn: n.fn, a, path, seq, n } : { err: 'incomplete', at: text.length, i, n, path };
  }

  // ---------- one open terminal
  const dev = s => s.S.devs[s.id], g = s => dev(s).cfg, deep = r => { while (r.kid) r = r.kid; return r; };
  const say = (s, ...l) => s.root.out.push(...l), note = (s, t) => s.root.out.push({ note: t });
  function open(S, id, via = 'con') {
    const s = { S, id, via, mode: 'user', ctx: null, hist: [], ask: null, kid: null, out: [], fx: null, pc: !S.devs[id] || S.devs[id].kind === 'server' }; s.root = s;
    if (s.pc) { say(s, `Command Prompt of ${Rack.the(id)}`, ''); return s; }
    s.mode = 'off'; poke(s, true); return s;
  }
  const states = s => { const L = Os.look(s.S), o = {}; for (const n of Os.ifOrder(g(s))) { const x = Os.ifState(s.S, L, s.id, n); o[n] = [x.a, x.p]; } return o; };
  // Call this after anything that happened outside the terminal, such as a cable that was plugged in.
  function poke(r, first) {
    if (!first) { r.out = []; r.fx = null; } const d = r.pc ? null : dev(r);
    if (d) {
      if (!d.on || !d.u) { if (r.mode !== 'off' || first) { Object.assign(r, { mode: 'off', ask: null, kid: null, seen: null }); note(r, first ? `The screen stays empty. ${Rack.cap(Rack.the(r.id))} has no power.` : `The screen goes dark. ${Rack.cap(Rack.the(r.id))} has no power.`); } return r.out; }
      if (r.mode === 'off' || r.born !== d.born) { const old = r.mode === 'off' && first; Object.assign(r, { born: d.born, ask: null, kid: null, ctx: null }); if (!old) boot(r); ready(r); r.seen = states(r); return r.out; }
      log(r);
    }
    alive(r); return r.out;
  }
  function boot(s) { const k = K[dev(s).kind]; say(s, '', k === 'r' ? 'System Bootstrap, Version 15.1(4)M4, RELEASE SOFTWARE (fc1)' : `C${SHORT[k]} Boot Loader, RELEASE SOFTWARE (fc1)`, k === 'r' ? 'Loading the software from flash...' : 'Loading the software from flash:...', '#'.repeat(56) + ' [OK]', ''); }
  function ready(s) {
    const d = dev(s); s.mode = 'wait';
    if (d.kind === 'router' && !d.saved && !Object.values(d.cfg.ifs).some(i => i.ip != null) && d.cfg.host === 'Router') { // a new router asks this first
      say(s, '         --- System Configuration Dialog ---', '');
      const q = () => s.ask = { text: 'Would you like to enter the initial configuration dialog? [yes/no]: ', fn: x => { if (/^n(o)?$/i.test(x.trim())) { say(s, '', '', 'Press RETURN to get started!', ''); return; } if (/^y(es)?$/i.test(x.trim())) note(s, 'The dialog asks many questions, and engineers skip it. Type no.'); else say(s, "% Please answer 'yes' or 'no'."); q(); } }; q(); return;
    }
    say(s, 'Press RETURN to get started!', '');
  }
  function log(r) { // messages on the console about interfaces that changed
    const now = states(r), was = r.seen || now; for (const n in now) { const [a, p] = now[n], [b, q] = was[n] || ['', 'down'];
      if (a !== b && !(b === '' && a !== 'up')) say(r, '', `%LINK-5-CHANGED: Interface ${n}, changed state to ${a}`); if (p !== q) say(r, '', `%LINEPROTO-5-UPDOWN: Line protocol on Interface ${n}, changed state to ${p}`); }
    r.seen = now;
  }
  // A remote session ends when the way to the device is gone.
  function alive(r) { for (let s = r; s.kid; s = s.kid) if (!link(s.S, s.id, s.kid.addr, s.kid.port).ok || dev(s.kid).born !== s.kid.born) { say(r, '', `[Connection to ${ip(s.kid.addr)} closed by foreign host]`); note(r, 'You cut the way to the device that you were working on.'); s.kid = null; return; } }
  const link = (S, from, to, port) => Os.ping(S, from, ip(to), 'tcp', port);

  function greet(s) {
    const c = g(s), l = s.via === 'con' ? c.con : c.vty; s.mode = 'user'; if (c.banner) say(s, '', ...c.banner.split('\n'));
    const go = u => { if (u?.priv === 15) s.mode = 'priv'; say(s, ''); }, bad = () => { if (s.via === 'con') { note(s, 'Forgot it? If the password was not saved, turn the device off and on again. If it was saved, use Start over.'); return greet(s); } s.up.kid = null; say(s.up, '', `[Connection to ${ip(s.addr)} closed by foreign host]`); };
    if (l.login === 'local') { say(s, '', 'User Access Verification', ''); const ask = n => s.ask = { text: 'Username: ', fn: u => s.ask = { text: 'Password: ', hide: true, fn: p => { const x = c.users[u.trim()]; if (check(x, p)) return go(x); say(s, '% Login invalid', ''); n > 1 ? ask(n - 1) : bad(); } } }; ask(3); return; }
    if (l.login === 'yes' && l.pass) { say(s, '', 'User Access Verification', ''); return tries(s, 3, p => p === l.pass, () => go(), bad); }
    if (s.via === 'vty' && l.login !== 'no') { say(s, '', 'Password required, but none set'); return bad(); }
    say(s, '');
  }
  const check = (u, p) => !!u && (u.secret ? Os.hash(p) === u.secret : u.pass === p);
  function tries(s, n, ok, yes, no) { s.ask = { text: 'Password: ', hide: true, fn: x => ok(x) ? yes() : n > 1 ? tries(s, n - 1, ok, yes, no) : no() }; }

  const SUB = { if: 'config-if', vlan: 'config-vlan', line: 'config-line', ospf: 'config-router', dhcp: 'dhcp-config', std: 'config-std-nacl', ext: 'config-ext-nacl', config: 'config' };
  const tail = s => s.mode === 'user' ? '>' : s.mode === 'priv' ? '#' : `(${s.mode === 'if' ? s.many ? 'config-if-range' : /\./.test(s.ctx[0]) ? 'config-subif' : 'config-if' : SUB[s.mode]})#`;
  const prompt = r => { const s = deep(r); return s.ask ? s.ask.text : s.pc ? 'C:\\>' : s.mode === 'wait' || s.mode === 'off' ? '' : g(s).host + tail(s); };
  const conf = s => !s.pc && s.mode in SUB, kind = s => K[dev(s).kind];
  function where(s, mode = s.mode) { if (mode !== 'if') return mode; const n = s.ctx[0], d = dev(s); return /\./.test(n) ? 'ifsub' : /^Vlan/.test(n) ? 'ifsvi' : /^Loop/.test(n) ? 'iflo' : isSwitch(d) && !d.cfg.ifs[n].routed ? 'ifl2' : 'ifl3'; }

  function run(r, line) {
    r.out = []; r.fx = null; const s = deep(r); s.root = r; line = line.replace(/\t/g, ' ').replace(/\s+$/, '');
    if (s.ask) { const a = s.ask; s.ask = null; a.fn(line); }
    else if (s.mode === 'wait') greet(s);
    else if (s.mode !== 'off' && line.trim() && line.trim()[0] !== '!') { if (s.hist.at(-1) !== line.trim()) s.hist.push(line.trim()); s.pc ? pc(s, line.trim()) : exec(s, line); }
    if (!r.pc && r.mode !== 'off' && r.mode !== 'wait') log(r); if (!r.pc && r.born !== dev(r).born) return [...r.out, ...poke(r)]; alive(r);
    return r.out;
  }
  function look(s, text) { // finds the command, also when it belongs to global configuration mode or stands behind "do"
    const k = kind(s), m = conf(s) && text.match(/^\s*do\s+/i); if (m) { const r = walk(k, tree(k, 'priv'), text.slice(m[0].length)); r.at += m[0].length; return r; }
    const r = walk(k, tree(k, where(s)), text), far = x => !x.err ? 1e9 : x.err === 'incomplete' ? 1e6 : x.at; if (!r.err || !conf(s) || s.mode === 'config') return r;
    const q = walk(k, tree(k, 'config'), text); return far(q) > far(r) ? { ...q, up: true } : r;
  }
  function exec(s, line) {
    const m = /^\s*(do\s+)?sh/i.test(line) && line.match(/^(.*?\S)\s+\|\s*(.*)$/), text = m ? m[1] : line, r = look(s, text), pre = prompt(s).length, k = kind(s);
    if (r.err) {
      if (r.err === 'invalid' && r.i === 0 && !conf(s) && words(text).length === 1 && /^[a-z][\w.-]*$/i.test(text.trim())) { if (!g(s).nolookup) say(s, `Translating "${text.trim()}"...domain server (255.255.255.255)`); say(s, '% Unknown command or computer name, or unable to find computer address'); }
      else if (r.err === 'invalid') say(s, ' '.repeat(pre + r.at) + '^', "% Invalid input detected at '^' marker.", ''); else say(s, r.err === 'incomplete' ? '% Incomplete command.' : `% Ambiguous command:  "${text.trim()}"`);
      const t = r.err === 'invalid' && coach(s, text.trim()); if (t) note(s, t); return;
    }
    const start = s.root.out.length, d = dev(s), c = { s, S: s.S, d, id: s.id, g: d.cfg, k, a: r.a, w: r.path, seq: r.seq, no: r.path[0] === 'no', p: (...l) => say(s, ...l) };
    if (r.up) { s.mode = 'config'; s.ctx = null; s.many = false; } r.fn(c);
    if (m) { const f = m[2].match(/^(i\w*|e\w*|b\w*|s\w*)\s+(.+)$/), all = s.root.out.splice(start); if (!f || !['include', 'exclude', 'begin', 'section'].some(x => x.startsWith(f[1].toLowerCase()))) return say(s, ' '.repeat(pre + line.length - m[2].length) + '^', "% Invalid input detected at '^' marker.", ''); say(s, ...filter(all, f[1][0].toLowerCase(), f[2])); }
  }
  function filter(l, how, x) {
    let re; try { re = new RegExp(x); } catch { re = { test: t => t.includes(x) }; }
    if (how === 'i') return l.filter(t => re.test(t)); if (how === 'e') return l.filter(t => !re.test(t)); if (how === 'b') { const i = l.findIndex(t => re.test(t)); return i < 0 ? [] : l.slice(i); }
    const o = []; let on = false; for (const t of l) { if (!/^ /.test(t)) on = re.test(t); if (on) o.push(t); } return o;
  }
  // A short tip when a correct command is typed in the wrong place.
  const REAL = /^(no )?(vtp|channel-group|channel-protocol|standby|ipv6|router (eigrp|rip|bgp)|key chain|speed|duplex|switchport port-security|switchport voice|debug|undebug|logging host|snmp-server|ntp|clock|tunnel|aaa|show (clock|etherchannel|vtp|port-security|flash|users|protocols|standby|ipv6|logging|ntp|privilege|inventory|controllers|boot|debug))\b/i;
  function coach(s, text) {
    if (REAL.test(text)) return 'This is a real Cisco command, but this game does not have it.';
    const k = kind(s), first = text.split(/\s+/)[0], fits = m => { const r = walk(k, tree(k, m), text); return !r.err || (r.err === 'incomplete' && r.i > 0); };
    if (s.mode === 'user' && (fits('priv') || fits('config'))) return 'That command needs more rights. Type enable first.';
    if (conf(s) && fits('priv')) return `That command does not work in configuration mode. Type end first, or put do in front of it: do ${text}`;
    if (!conf(s) && fits('config')) return 'That is a configuration command. Type configure terminal first.';
    if (['ifl2', 'ifl3', 'ifsvi'].some(fits)) return conf(s) ? s.mode === 'if' ? `This kind of interface has no command "${first}".` : 'That command belongs to an interface. Choose one first, for example interface ' + (k === 'r' ? 'g0/0' : 'fa0/1') : 'That is a configuration command. Type configure terminal first, and then choose an interface.';
    if (fits('line')) return 'That command belongs to a line. Type line console 0 or line vty 0 4 first.'; if (fits('vlan')) return 'That command belongs to a VLAN. Type vlan and its number first.'; if (fits('dhcp')) return 'That command belongs to a DHCP pool. Type ip dhcp pool and a name first.'; if (fits('ospf')) return 'That command belongs to OSPF. Type router ospf 1 first.'; if (fits('ext')) return 'That command belongs to an access list. Type ip access-list extended and a name first.'; return '';
  }

  // ---------- the ? key and the Tab key
  const LABEL = { ip: 'A.B.C.D', word: 'WORD', line: 'LINE', vlans: 'WORD', ifs: 'WORD' };
  function split2(s, text) { const k = kind(s), m = conf(s) && text.match(/^\s*do(\s+)/i), t = m ? text.slice(m[0].length) : text, i = t.search(/\S*$/), root = tree(k, m ? 'priv' : where(s)); return { k, root, part: t.slice(i).toLowerCase(), before: t.slice(0, i), head: text.slice(0, text.length - t.slice(i).length), isDo: !!m }; }
  function at(k, root, text) { const w = words(text); if (!w.length) return { n: root }; const r = walk(k, root, text); return r.err && r.err !== 'incomplete' ? r : r.n ? { n: r.n, fn: r.fn } : { type: true }; }
  function help(r, text) {
    const s = deep(r); s.root = r; r.out = []; if (s.pc) { say(s, ...PCHELP); return r.out; } if (s.mode === 'wait' || s.mode === 'off' || s.ask) return r.out;
    const { k, root, part, before, isDo } = split2(s, text); let q = at(k, root, before); if (q.err && conf(s) && s.mode !== 'config' && !isDo) { const x = at(k, tree(k, 'config'), before); if (!x.err) q = x; }
    if (q.err) { say(s, ...(q.err === 'ambiguous' ? [`% Ambiguous command:  "${before.trim()}"`] : ["% Invalid input detected at the '?'."])); return r.out; }
    if (q.type) { say(s, '  <0-9>  Number of the interface'); return r.out; }
    if (part) { const l = Object.keys(q.n.kw).filter(x => x.startsWith(part)); if (conf(s) && !before.trim() && 'do'.startsWith(part)) l.push('do'); const i = q.n.ps.some(p => p.t === '{if}' || p.t[1] === 'i' && p.t.startsWith('{ifs')) ? TYPES[k].filter(t => t.toLowerCase().startsWith(part)) : []; say(s, l.length + i.length ? [...l.sort(), ...i].join('  ') : q.n.ps.length ? '  <cr>' : '% Unrecognized command'); return r.out; }
    const l = Object.keys(q.n.kw).map(x => [x, H[x] || '']); if (conf(s) && !before.trim()) l.push(['do', H.do]);
    for (const p of q.n.ps) { const [ty, t] = p.t.slice(1, -1).split('|'); if (ty === 'if' || ty === 'ifs') for (const x of TYPES[k]) l.push([x, { FastEthernet: 'Ports with 100 Mbit/s', GigabitEthernet: 'Ports with 1 Gbit/s', Vlan: 'The address of the device in a VLAN', Loopback: 'An interface that is never down' }[x]]); else l.push([LABEL[ty] || `<${ty.slice(1)}>`, (t || '').replace(/_/g, ' ')]); }
    l.sort((a, b) => a[0] < b[0] ? -1 : 1); if (q.fn || q.n.fn) l.push(['<cr>', '']); const w = Math.max(...l.map(x => x[0].length)) + 2; say(s, ...l.map(([a, b]) => ('  ' + pad(a, w) + b).trimEnd())); return r.out;
  }
  function complete(r, text) {
    const s = deep(r); if (s.pc || s.ask || s.mode === 'wait' || s.mode === 'off') return text; const { k, root, part, before, head, isDo } = split2(s, text); if (!part) return text;
    for (const t of [root, ...(conf(s) && !isDo ? [tree(k, 'config')] : [])]) { const q = at(k, t, before); if (q.err || !q.n) continue; const l = Object.keys(q.n.kw).filter(x => x.startsWith(part)); if (q.n.ps.some(p => /^\{ifs?[|}]/.test(p.t))) l.push(...TYPES[k].filter(x => x.toLowerCase().startsWith(part)).map(x => x[0].toLowerCase() + x.slice(1))); if (l.length === 1) return head + l[0] + ' '; if (l.length) return text; } return text;
  }

  // ---------- EXEC mode
  const EX = 'user priv', ALL = 'slr', SW = 'sl', L3 = 'lr';
  on('user', ALL, 'enable', c => { if (!c.g.secret && !c.g.pass) { if (c.s.via === 'con') c.s.mode = 'priv'; else c.p('% No password set'); return; } tries(c.s, 3, x => c.g.secret ? Os.hash(x) === c.g.secret : x === c.g.pass, () => c.s.mode = 'priv', () => c.p(c.g.secret ? '% Bad secrets' : '% Bad passwords')); });
  on('priv', ALL, 'enable', () => { }); on('priv', ALL, 'disable', c => c.s.mode = 'user');
  on(EX, ALL, 'exit|logout', c => { if (c.s.via === 'vty') { const u = c.s.up; u.kid = null; say(u, '', `[Connection to ${ip(c.s.addr)} closed by foreign host]`); return; } c.s.mode = 'wait'; c.p('', '', `${c.g.host} con0 is now available`, '', '', 'Press RETURN to get started.', ''); });
  on('priv', ALL, 'configure terminal', c => { c.s.mode = 'config'; c.p('Enter configuration commands, one per line.  End with CNTL/Z.'); });
  const saved = c => { Os.save(c.d); c.p('Building configuration...', '[OK]'); };
  on('priv', ALL, 'copy running-config startup-config', c => c.s.ask = { text: 'Destination filename [startup-config]? ', fn: x => /^(startup-config)?$/.test(x.trim()) ? saved(c) : c.p(`%Error opening ${x.trim()} (Undefined error)`) });
  on('priv', ALL, 'write [memory]', saved);
  const wipe = c => c.s.ask = { text: 'Erasing the nvram filesystem will remove all configuration files! Continue? [confirm]', fn: x => { if (/^n/i.test(x.trim())) return; delete c.d.saved; c.p('[OK]', 'Erase of nvram: complete', '%SYS-7-NV_BLOCK_INIT: Initialized the geometry of nvram'); } };
  on('priv', ALL, 'erase startup-config', wipe); on('priv', ALL, 'write erase', wipe);
  on('priv', SW, 'delete flash:vlan.dat|vlan.dat', c => c.s.ask = { text: 'Delete filename [vlan.dat]?', fn: () => c.s.ask = { text: 'Delete flash:/vlan.dat? [confirm]', fn: x => { if (/^n/i.test(x.trim())) return; c.d.wipe = true; note(c.s, 'The VLANs are gone after the next restart.'); } } });
  on('priv', ALL, 'reload', c => { const go = () => c.s.ask = { text: 'Proceed with reload? [confirm]', fn: x => { if (/^n/i.test(x.trim())) return; Os.boot(c.d); } }; if (!Os.dirty(c.d)) return go(); const q = () => c.s.ask = { text: 'System configuration has been modified. Save? [yes/no]: ', fn: x => { if (/^y(es)?$/i.test(x.trim())) saved(c); else if (!/^no?$/i.test(x.trim())) { c.p("% Please answer 'yes' or 'no'."); return q(); } go(); } }; q(); });
  on('priv', SW, 'clear mac address-table', () => { }); on('priv', ALL, 'clear arp-cache', c => { for (const k in c.S.arp || {}) if (k.startsWith(c.id + '>')) delete c.S.arp[k]; }); on('priv', 'r', 'clear ip nat translation *', c => { c.d.xl = []; });

  const res = c => { const L = Os.look(c.S); return { L, n: Os.net(c.S, L) }; };
  function test(s, dst) { // a ping that everybody can see
    const S = s.S, L = Os.look(S), n = Os.net(S, L), r = Os.ping(S, s.id, ip(dst), 'icmp', null, L, n), key = s.id + '>' + dst; s.root.fx = { hops: r.hops, ok: r.ok };
    if (r.ok) { const end = r.r.go.at; (S.did ||= {})[`${s.id}>${end}`] = true; for (const x of r.r.xl || []) { const d = S.devs[x.dev], t = { pub: x.pub, src: x.src, dst: x.dst, n: 1 + (d.xl?.length || 0) % 60 }; if (d) d.xl = [...(d.xl || []).filter(y => y.src !== t.src || y.dst !== t.dst), t].slice(-20); } }
    const first = !(S.arp ||= {})[key]; if (r.ok) S.arp[key] = 1; return { ...r, first, n };
  }
  on(EX, ALL, 'ping {ip|Address_to_test}', c => { const a = c.a[0], r = test(c.s, a), far = r.r && !r.ok && r.r.go.at !== c.id && /no route|access list/.test(r.r.go.why || ''); c.p('', 'Type escape sequence to abort.', `Sending 5, 100-byte ICMP Echos to ${ip(a)}, timeout is 2 seconds:`, r.ok ? r.first && !own(r.n, c.id, a) ? '.!!!!' : '!!!!!' : far ? 'U.U.U' : '.....', r.ok ? `Success rate is ${r.first && !own(r.n, c.id, a) ? '80 percent (4/5)' : '100 percent (5/5)'}, round-trip min/avg/max = 0/0/1 ms` : 'Success rate is 0 percent (0/5)', ''); if (r.ok && r.first && !own(r.n, c.id, a) && !c.S.toldArp) { c.S.toldArp = 1; note(c.s, 'The first dot is normal. The device had to ask for the MAC address first.'); } });
  const own = (n, id, a) => !!n.dev[id] && !!Net.owns(n, id, a);
  const NAMES = /^(?=.*[a-z])[\w.-]+$/i;
  on(EX, ALL, 'ping {word|Address_to_test}', c => { if (!NAMES.test(c.a[0])) return c.p('% Unrecognized host or address, or protocol not running.'); if (!c.g.nolookup) c.p(`Translating "${c.a[0]}"...domain server (255.255.255.255)`); c.p('% Unrecognized host or address, or protocol not running.'); });
  function hops(s, dst, max = 4) { const r = Os.ping(s.S, s.id, ip(dst)), go = r.r?.go, l = (go?.l3 || []).map(x => ip(x[1])); s.root.fx = { hops: r.hops, ok: r.ok }; if (r.ok) l[l.length - 1] = ip(dst); return { ok: r.ok, l: l.length || !r.ok ? l : [ip(dst)], lost: r.ok ? 0 : max }; }
  on(EX, ALL, 'traceroute {ip|Address_to_find}', c => { const r = hops(c.s, c.a[0]); c.p('', 'Type escape sequence to abort.', `Tracing the route to ${ip(c.a[0])}`, '', ...r.l.map((x, i) => `${lp(i + 1, 3)}   ${pad(x, 15)} 0 msec    0 msec    0 msec`), ...Array.from({ length: r.lost }, (_, i) => `${lp(r.l.length + i + 1, 3)}   *  *  *`)); if (r.lost) note(c.s, 'Stopped here. It would go on like this up to step 30.'); });
  function remote(s, user, dst, port) {
    const r = link(s.S, s.id, dst, port), at = r.r?.go.at, d = s.S.devs[at]; s.root.fx = { hops: r.hops, ok: r.ok };
    const no = /does not accept/.test(r.why || '') ? '% Connection refused by remote host' : '% Connection timed out; remote host not responding';
    if (port === 23) say(s, `Trying ${ip(dst)} ...${r.ok && d && isCisco(d) ? 'Open' : ''}`); if (!r.ok || !d || !isCisco(d)) return say(s, no);
    const x = { S: s.S, id: at, via: 'vty', addr: dst, port, up: s, born: d.born, mode: 'user', ctx: null, hist: [], ask: null, kid: null, root: s.root }; s.kid = x;
    if (port === 23) return greet(x);
    const c = d.cfg, end = () => { s.kid = null; say(s, '', `[Connection to ${ip(dst)} closed by foreign host]`); };
    say(s, ''); tries(x, 3, p => c.vty.login === 'local' && check(c.users[user], p), () => { if (c.banner) say(x, '', ...c.banner.split('\n')); say(x, ''); x.mode = c.users[user].priv === 15 ? 'priv' : 'user'; }, () => { say(x, '% Login invalid'); end(); });
  }
  on(EX, ALL, 'ssh -l {word|User_name} {ip|Address_of_the_device}', c => remote(c.s, c.a[0], c.a[1], 22)); on(EX, ALL, 'telnet {ip|Address_of_the_device}', c => remote(c.s, '', c.a[0], 23));

  // ---------- show
  const SH = 'user priv';
  on('priv', ALL, 'show running-config', c => { const t = Os.text(c.d.kind, c.g); c.p('Building configuration...', '', `Current configuration : ${t.join('\n').length + 1} bytes`, '!', ...t); });
  on('priv', ALL, 'show startup-config', c => { if (!c.d.saved) return c.p('startup-config is not present'); const t = Os.text(c.d.kind, c.d.saved); c.p(`Using ${t.join('\n').length + 1} bytes`, '!', ...t); });
  on(SH, ALL, 'show history', c => c.p(...c.s.hist.slice(-10).map(x => '  ' + x)));
  on(SH, ALL, 'show version', c => { const k = c.k; c.p(`Cisco IOS Software, ${{ s: 'C2960 Software (C2960-LANBASEK9-M), Version 15.0(2)SE4', l: 'C3560 Software (C3560-ADVIPSERVICESK9-M), Version 12.2(37)SE1', r: 'C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M4' }[k]}, RELEASE SOFTWARE (fc1)`, '', `${c.g.host} uptime is 12 minutes`, `System returned to ROM by power-on`, '', `cisco ${MODEL[k]} processor with ${{ s: '65536K', l: '131072K', r: '491520K' }[k]} bytes of memory.`, ...(k === 'r' ? ['3 Gigabit Ethernet interfaces', '255K bytes of non-volatile configuration memory.'] : ['24 FastEthernet interfaces', '2 Gigabit Ethernet interfaces', '64K bytes of flash-simulated non-volatile configuration memory.', `Base ethernet MAC Address       : ${mac(c.id).toUpperCase()}`, `Model number                    : ${MODEL[k]}`]), '', `Configuration register is ${k === 'r' ? '0x2102' : '0xF'}`); });
  const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
  function vtable(c) {
    const L = Os.look(c.S), ports = v => Rack.PORTS[c.d.kind].map(p => `${c.id}:${p.id}`).filter(r => { const o = Os.oper(c.S, r); return o !== 'routed' && (o === 'access' || Os.ifState(c.S, L, c.id, full(Rack.split(r)[1])).p === 'down') && Os.vlanOf(c.S, r) === v; }).map(r => brief(full(Rack.split(r)[1])));
    const row = (v, name) => { const p = chunk(ports(v), 4); return [`${pad(v, 5)}${pad(name, 33)}active    ${(p[0] || []).join(', ')}`, ...p.slice(1).map(x => ' '.repeat(48) + x.join(', '))]; };
    c.p('', 'VLAN Name                             Status    Ports', '---- -------------------------------- --------- -------------------------------', ...row(1, 'default'), ...Object.entries(c.d.vlans).flatMap(([v, n]) => row(+v, n)), ...[['1002', 'fddi-default'], ['1003', 'token-ring-default'], ['1004', 'fddinet-default'], ['1005', 'trnet-default']].map(([v, n]) => `${pad(v, 5)}${pad(n, 33)}active`));
  }
  on(SH, SW, 'show vlan brief', vtable);
  on(SH, SW, 'show vlan', c => { vtable(c); c.p('', 'VLAN Type  SAID       MTU   Parent RingNo BridgeNo Stp  BrdgMode Trans1 Trans2', '---- ----- ---------- ----- ------ ------ -------- ---- -------- ------ ------', ...[1, ...Object.keys(c.d.vlans)].map(v => `${pad(v, 5)}enet  ${100000 + +v}     1500  -      -      -        -    -        0      0`)); });
  const status = (c, L, n) => { const i = c.g.ifs[n], x = Os.ifState(c.S, L, c.id, n); return i.shut ? 'disabled' : x.p === 'up' ? 'connected' : 'notconnect'; };
  const phys = c => Rack.PORTS[c.d.kind].map(p => full(p.id));
  const both = (pattern, fn) => { on(SH, 'l', pattern, fn); on('priv', 's', pattern, fn); }; // the 2960 shows some things only after enable
  both('show interfaces status', c => { const L = Os.look(c.S); c.p('Port      Name               Status       Vlan       Duplex  Speed Type', ...phys(c).map(n => { const o = Os.oper(c.S, `${c.id}:${label(n)}`), i = c.g.ifs[n]; return `${pad(brief(n), 10)}${pad((i.desc || '').slice(0, 18), 19)}${pad(status(c, L, n), 13)}${pad(o === 'trunk' ? 'trunk' : o === 'routed' ? 'routed' : i.vlan || 1, 11)}auto    auto  ${/^G/.test(n) ? '10/100/1000BaseTX' : '10/100BaseTX'}`; })); });
  on(SH, SW, 'show interfaces trunk', c => {
    const L = Os.look(c.S), t = phys(c).filter(n => Os.oper(c.S, `${c.id}:${label(n)}`) === 'trunk' && Os.ifState(c.S, L, c.id, n).p === 'up'); if (!t.length) return; const all = [1, ...Object.keys(c.d.vlans).map(Number)], ref = n => `${c.id}:${label(n)}`, list = (n, f) => `${pad(brief(n), 12)}${f.length ? Os.vlist(f) : 'none'}`, head = x => ['', `Port        ${x}`];
    c.p('Port        Mode         Encapsulation  Status        Native vlan', ...t.map(n => { const i = c.g.ifs[n]; return `${pad(brief(n), 12)}${pad(i.mode === 'trunk' ? 'on' : i.mode === 'desirable' ? 'desirable' : 'auto', 13)}${pad(c.k === 'l' && !i.encap ? 'n-802.1q' : '802.1q', 15)}${pad('trunking', 14)}${i.native || 1}`; }), ...head('Vlans allowed on trunk'), ...t.map(n => list(n, c.g.ifs[n].allowed || vlans('1-1005'))), ...head('Vlans allowed and active in management domain'), ...t.map(n => list(n, all.filter(v => Os.carries(c.S, ref(n), v)))), ...head('Vlans in spanning tree forwarding state and not pruned'), ...t.map(n => list(n, all.filter(v => Os.carries(c.S, ref(n), v) && !L.blk[ref(n)]?.has(v)))));
  });
  const real = (c, n) => { if (c.g.ifs[n]) return true; c.p('%Invalid interface type and number'); return false; };
  both('show interfaces {if} switchport', c => {
    const n = c.a[0]; if (!real(c, n)) return; const i = c.g.ifs[n], L = Os.look(c.S), up = Os.ifState(c.S, L, c.id, n).p === 'up', o = Os.oper(c.S, `${c.id}:${label(n)}`), name = v => v === 1 ? 'default' : c.d.vlans[v] || 'Inactive'; if (/^Vlan|^Loop/.test(n) || o === 'routed') return c.p(`Name: ${brief(n)}`, 'Switchport: Disabled');
    c.p(`Name: ${brief(n)}`, 'Switchport: Enabled', `Administrative Mode: ${{ access: 'static access', trunk: 'trunk', desirable: 'dynamic desirable' }[i.mode] || 'dynamic auto'}`, `Operational Mode: ${!up ? 'down' : o === 'trunk' ? 'trunk' : 'static access'}`, `Administrative Trunking Encapsulation: ${c.k === 'l' && !i.encap ? 'negotiate' : 'dot1q'}`, `Operational Trunking Encapsulation: ${o === 'trunk' ? 'dot1q' : 'native'}`, `Negotiation of Trunking: ${i.noneg || i.mode === 'access' ? 'Off' : 'On'}`, `Access Mode VLAN: ${i.vlan || 1} (${name(i.vlan || 1)})`, `Trunking Native Mode VLAN: ${i.native || 1} (${name(i.native || 1)})`, `Trunking VLANs Enabled: ${i.allowed ? i.allowed.length ? Os.vlist(i.allowed) : 'NONE' : 'ALL'}`);
  });
  function face(c, n) {
    const L = Os.look(c.S), i = c.g.ifs[n], x = Os.ifState(c.S, L, c.id, n), p = /Ethernet\d+\/\d+$/.test(n), m = mac(c.id + (p ? n : '')), sw = p && c.k !== 'r', giga = /^G/.test(n);
    return [`${n} is ${x.a}, line protocol is ${x.p}${sw ? ` (${status(c, L, n)})` : ''}`, `  Hardware is ${/^Vlan/.test(n) ? 'CPU Interface' : /^Loop/.test(n) ? 'Loopback' : c.k === 'r' ? 'CN Gigabit Ethernet' : giga ? 'Gigabit Ethernet' : 'Fast Ethernet'}${/^Loop/.test(n) ? '' : `, address is ${m} (bia ${m})`}`, ...(i.desc ? [`  Description: ${i.desc}`] : []), ...(i.ip != null ? [`  Internet address is ${ip(i.ip)}/${i.len}`] : []), `  MTU 1500 bytes, BW ${giga ? 1000000 : 100000} Kbit, DLY ${giga ? 10 : 100} usec,`, '     reliability 255/255, txload 1/255, rxload 1/255', `  Encapsulation ${i.tag ? `802.1Q Virtual LAN, Vlan ID ${i.tag}` : 'ARPA'}, loopback not set`];
  }
  on(SH, ALL, 'show interfaces', c => { for (const n of Os.ifOrder(c.g)) c.p(...face(c, n)); }); on(SH, ALL, 'show interfaces {if}', c => { if (real(c, c.a[0])) c.p(...face(c, c.a[0])); });
  on(SH, ALL, 'show ip interface brief', c => { const L = Os.look(c.S); c.p('Interface              IP-Address      OK? Method Status                Protocol', ...Os.ifOrder(c.g).map(n => { const i = c.g.ifs[n], x = Os.ifState(c.S, L, c.id, n); return `${pad(n, 22)} ${pad(i.ip != null ? ip(i.ip) : 'unassigned', 15)} YES ${pad(i.how || 'unset', 6)} ${pad(x.a, 21)} ${x.p}`; })); });
  function routes(c, only) {
    const { n } = res(c), D = n.dev[c.id]; if (c.k === 'l' && !c.g.routing) return c.p('Default gateway is ' + (c.g.gw != null ? ip(c.g.gw) : 'not set'), '', 'Host               Gateway           Last Use    Total Uses  Interface', 'ICMP redirect cache is empty');
    const best = {}; for (const r of Net.routes(n, c.id)) { const k = r.net + '/' + r.len, o = best[k]; if (!o || r.ad < o.ad || r.ad === o.ad && r.metric < o.metric) best[k] = r; }
    const list = Object.values(best).map(r => ({ ...r, c: r.i ? 'C' : r.o ? 'O' : 'S' })); if (c.k === 'r') for (const r of Object.values(best)) if (r.i && r.i.len < 32) list.push({ net: r.i.ip, len: 32, i: r.i, c: 'L' });
    const def = best['0/0'], major = r => { const a = Math.floor(r.net / 2 ** 24), l = a < 128 ? 8 : a < 192 ? 16 : 24; return [Net.net(r.net, l), l]; }, by = {}; for (const r of list) if (r.len) (by[major(r).join('/')] ||= []).push(r);
    const out = i => D.ifs.find(x => Net.ifUp(n, c.id, x) && Net.same(x.ip, i, x.len))?.name, tell = r => r.i ? `is directly connected, ${r.i.name}` : `[${r.ad}/${r.o === 2 ? 1 : r.o ? r.metric : 0}] via ${ip(r.via)}${r.o ? `, 00:04:12, ${out(r.via)}` : ''}`;
    const show = r => !only || r.c === only || only === 'C' && r.c === 'L';
    if (!only) c.p('Codes: L - local, C - connected, S - static, R - RIP, M - mobile, B - BGP', '       D - EIGRP, EX - EIGRP external, O - OSPF, IA - OSPF inter area', '       E1 - OSPF external type 1, E2 - OSPF external type 2', '       * - candidate default', '', def ? `Gateway of last resort is ${ip(def.via)} to network 0.0.0.0` : 'Gateway of last resort is not set', '');
    for (const [k, rs] of Object.entries(by).sort((a, b) => a[1][0].net - b[1][0].net)) {
      const [net, len] = k.split('/').map(Number), masks = new Set(rs.map(r => r.len)), l = rs.filter(show).sort((a, b) => a.net - b.net || a.len - b.len); if (!l.length) continue;
      if (rs.length === 1 && rs[0].len === len) { c.p(`${pad(l[0].c, 5)}${ip(l[0].net)}/${l[0].len} ${tell(l[0])}`); continue; }
      if (!only) c.p(masks.size > 1 ? `     ${ip(net)}/${len} is variably subnetted, ${rs.length} subnets, ${masks.size} masks` : `     ${ip(net)}/${rs[0].len} is subnetted, ${rs.length} subnets`); c.p(...l.map(r => `${pad(r.c, only ? 5 : 8)}${ip(r.net)}/${r.len} ${tell(r)}`));
    }
    if (def && show({ c: def.o ? 'O' : 'S' })) c.p(`${pad(def.o ? 'O*E2' : 'S*', 5)}0.0.0.0/0 ${tell(def)}`);
  }
  on(SH, L3, 'show ip route', c => routes(c)); on(SH, L3, 'show ip route connected|static|ospf', c => routes(c, { connected: 'C', static: 'S', ospf: 'O' }[c.w.at(-1)]));
  function heard(c) { // who is on which port, as if everybody had talked a moment ago
    const { L, n } = res(c), o = {}; for (const [id, D] of Object.entries(n.dev)) { if (id === c.id || D.type === 'fw') continue; for (const i of D.ifs) { if (i.loop || !Net.ifUp(n, id, i)) continue; for (const [d, v, port] of Net.link(n, id, i).at) if (d === c.id && port && !L.blk[`${id}:${port}`]?.has(v)) o[`${v}|${mac(S0(c, id, i))}`] = port; } }
    return Object.entries(o).map(([k, p]) => [+k.split('|')[0], k.split('|')[1], p]).sort((a, b) => a[0] - b[0] || num(a[2]) - num(b[2]) || (a[1] < b[1] ? -1 : 1));
  }
  const S0 = (c, id, i) => { const d = c.S.devs[id]; return d && isCisco(d) ? i.svi != null ? id : id + i.port : id; }; // one MAC address per device or port
  const macs = c => c.p('          Mac Address Table', '-------------------------------------------', '', 'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----', '', ...heard(c).map(([v, m, p]) => `${lp(v, 4)}    ${m}    DYNAMIC     ${brief(p)}`));
  on(SH, SW, 'show mac address-table', macs); on(SH, 's', 'show mac-address-table', macs);
  const arps = c => { const { n } = res(c), D = n.dev[c.id], o = []; for (const i of D.ifs) { if (i.loop || !Net.ifUp(n, c.id, i)) continue; o.push([ip(i.ip), '-', mac(S0(c, c.id, i)), i.name]); for (const f of Net.link(n, c.id, i).found) if (Net.same(f.i.ip, i.ip, i.len) && c.S.arp?.[`${c.id}>${f.i.ip}`]) o.push([ip(f.i.ip), '1', mac(S0(c, f.dev, f.i)), i.name]); } c.p('Protocol  Address          Age (min)  Hardware Addr   Type   Interface', ...o.map(([a, t, m, i]) => `Internet  ${pad(a, 17)}${lp(t, 6)}      ${m.toUpperCase()}  ARPA   ${i}`)); };
  on(SH, ALL, 'show arp', arps); on(SH, ALL, 'show ip arp', arps);
  const cdp = c => { const L = Os.look(c.S); return Rack.PORTS[c.d.kind].flatMap(p => { const r = `${c.id}:${p.id}`, f = Os.far(c.S, r), k = Rack.cableAt(c.S, r); if (!f || L.st[k].s === 'down') return []; const [id, q] = Rack.split(f), d = c.S.devs[id]; return isCisco(d) ? [{ id, d, mine: full(p.id), his: full(q) }] : []; }); };
  on(SH, ALL, 'show cdp neighbors', c => c.p('Capability Codes: R - Router, T - Trans Bridge, B - Source Route Bridge', '                  S - Switch, H - Host, I - IGMP, r - Repeater, P - Phone', 'Device ID    Local Intrfce   Holdtme    Capability   Platform    Port ID', ...cdp(c).map(x => `${pad(x.d.cfg.host.slice(0, 12), 13)}${pad(brief(x.mine), 17)}${pad(151, 15)}${pad({ router: 'R', switch: 'S', core: 'S R' }[x.d.kind], 8)}${pad(SHORT[K[x.d.kind]], 12)}${brief(x.his)}`)));
  on(SH, ALL, 'show cdp neighbors detail', c => { const L = Os.look(c.S); for (const x of cdp(c)) { const i = x.d.cfg.ifs[x.his], a = i.ip ?? Object.entries(x.d.cfg.ifs).find(([n, q]) => /^Vlan/.test(n) && q.ip != null && Os.ifState(c.S, L, x.id, n).p === 'up')?.[1].ip; c.p('', `Device ID: ${x.d.cfg.host}`, 'Entry address(es): ', ...(a != null ? [`  IP address : ${ip(a)}`] : []), `Platform: cisco ${SHORT[K[x.d.kind]]}, Capabilities: ${{ router: 'Router', switch: 'Switch', core: 'Switch Router' }[x.d.kind]}`, `Interface: ${x.mine}, Port ID (outgoing port): ${x.his}`, 'Holdtime: 151', '', '---------------------------'); } });
  function stp(c, only) {
    const L = Os.look(c.S); let shown = 0;
    for (const v of [1, ...Object.keys(c.d.vlans).map(Number)]) {
      if (only && !only.includes(v)) continue; const t = L.tree[v]?.[c.id], ps = Rack.PORTS[c.d.kind].filter(p => { const r = `${c.id}:${p.id}`, k = Rack.cableAt(c.S, r); return k >= 0 && L.st[k].s !== 'down' && Os.carries(c.S, r, v); }); if (!ps.length || c.g.stpoff?.includes(v)) continue; shown++;
      const pri = t ? t.own : (c.g.prio?.[v] ?? 32768) + v, me = mac(c.id).toUpperCase(), root = t ? t.root : c.id, isRoot = root === c.id, times = '             Hello Time  2 sec  Max Age 20 sec  Forward Delay 15 sec', cost = p => /^G/.test(p.id) ? 4 : 19, nr = p => num(full(p.id));
      c.p(`VLAN${String(v).padStart(4, '0')}`, `  Spanning tree enabled protocol ${c.g.rapid ? 'rstp' : 'ieee'}`, `  Root ID    Priority    ${t ? t.prio : pri}`, `             Address     ${t ? t.mac.toUpperCase() : me}`, ...(isRoot ? ['             This bridge is the root'] : [`             Cost        ${t.cost}`, `             Port        ${num(full(Rack.split(t.port)[1]))}(${full(Rack.split(t.port)[1])})`]), times, '', `  Bridge ID  Priority    ${pri}  (priority ${pri - v} sys-id-ext ${v})`, `             Address     ${me}`, times, '             Aging Time  20', '', 'Interface        Role Sts Cost      Prio.Nbr Type', '---------------- ---- --- --------- -------- --------------------------------', ...ps.map(p => { const r = `${c.id}:${p.id}`, blk = L.blk[r]?.has(v), role = t?.role[r] || 'Desg'; return `${pad(brief(full(p.id)), 17)}${role} ${blk ? 'BLK' : 'FWD'} ${pad(cost(p), 10)}128.${pad(nr(p), 5)}P2p${c.g.ifs[full(p.id)].fast ? ' Edge' : ''}`; }), '');
    }
    if (!shown) c.p('No spanning tree instance exists.');
  }
  on('priv', SW, 'show spanning-tree', c => stp(c)); on('priv', SW, 'show spanning-tree vlan {vlans|VLAN_number}', c => stp(c, c.a[0]));
  on('priv', ALL, 'show access-lists', c => { for (const [n, a] of Object.entries(c.g.acls)) c.p(`${Rack.cap(a.type)} IP access list ${n}`, ...a.rules.filter(r => !r.remark).map(r => `    ${r.n} ${Os.ruleText(r)}`)); });
  on('priv', 'r', 'show ip nat translations', c => c.p('Pro  Inside global     Inside local       Outside local      Outside global', ...(c.d.xl || []).map(x => `${pad('icmp', 5)}${pad(`${ip(x.pub)}:${x.n}`, 18)}${pad(`${ip(x.src)}:${x.n}`, 19)}${pad(`${ip(x.dst)}:${x.n}`, 19)}${ip(x.dst)}:${x.n}`), ...(c.g.statics || []).map(([a, b]) => `${pad('---', 5)}${pad(ip(b), 18)}${pad(ip(a), 19)}${pad('---', 19)}---`)));
  on(SH, L3, 'show ip dhcp binding', c => { const { n } = res(c); c.p('IP address       Client-ID/              Lease expiration        Type', '                 Hardware address', ...(n.dev[c.id].bind || []).map(b => `${pad(ip(b.ip), 17)}${pad(b.mac.toUpperCase(), 25)}--                      Automatic`)); });
  on(SH, L3, 'show ip ospf neighbor', c => { const { n } = res(c); c.p('', '', 'Neighbor ID     Pri   State           Dead Time   Address         Interface', ...(n.dev[c.id].near || []).map(x => `${pad(ip(x.id), 16)}  1   ${pad(x.id > n.dev[c.id].rp.id ? 'FULL/DR' : 'FULL/BDR', 16)}00:00:35    ${pad(ip(x.ip), 16)}${x.i}`)); });
  on('priv', ALL, 'show ip ssh', c => c.g.rsa && !(c.g.ssh2 && c.g.rsa < 768) ? c.p(`SSH Enabled - version ${c.g.ssh2 ? '2.0' : c.g.rsa < 768 ? '1.5' : '1.99'}`, 'Authentication timeout: 120 secs; Authentication retries: 3') : c.p(`SSH Disabled - version ${c.g.ssh2 ? '2.0' : '1.99'}`, '%Please create RSA keys (of atleast 768 bits size) to enable SSH v2.', 'Authentication timeout: 120 secs; Authentication retries: 3'));

  // ---------- global configuration
  const leave = c => { c.s.mode = 'priv'; c.s.ctx = null; c.s.many = false; if (c.s.via === 'con') c.p('%SYS-5-CONFIG_I: Configured from console by console'); };
  on('config', ALL, 'exit|end', leave); const out = c => { c.s.mode = 'config'; c.s.ctx = null; c.s.many = false; };
  for (const m in HAS) { on(m, HAS[m], 'end', leave); on(m, HAS[m], 'exit', out); }
  const go = (c, mode, ctx, many) => { c.s.mode = mode; c.s.ctx = ctx; c.s.many = !!many; };
  on('config', ALL, 'hostname {word|Name_of_this_device}', c => { if (!/^[a-z][a-z0-9_-]{0,62}$/i.test(c.a[0])) return c.p('% Hostname contains one or more illegal characters.'); c.g.host = c.a[0]; }); on('config', ALL, 'no hostname', c => c.g.host = Os.blank(c.d.kind).host);
  on('config', ALL, 'enable secret {line|The_password}', c => c.g.secret = Os.hash(c.a[0])); on('config', ALL, 'no enable secret', c => delete c.g.secret); on('config', ALL, 'enable password {line|The_password}', c => c.g.pass = c.a[0]); on('config', ALL, 'no enable password', c => delete c.g.pass);
  on('config', ALL, 'service password-encryption', c => c.g.enc = true); on('config', ALL, 'no service password-encryption', c => delete c.g.enc);
  const user = (c, n, o) => { c.g.users[n] = { priv: c.g.users[n]?.priv ?? 1, ...o }; };
  on('config', ALL, 'username {word|User_name} secret {line|The_password}', c => user(c, c.a[0], { secret: Os.hash(c.a[1]) })); on('config', ALL, 'username {word|User_name} password {line|The_password}', c => user(c, c.a[0], { pass: c.a[1] }));
  on('config', ALL, 'username {word|User_name} privilege {n0-15|15_may_do_everything} secret {line|The_password}', c => user(c, c.a[0], { priv: c.a[1], secret: Os.hash(c.a[2]) })); on('config', ALL, 'username {word|User_name} privilege {n0-15|15_may_do_everything} password {line|The_password}', c => user(c, c.a[0], { priv: c.a[1], pass: c.a[2] })); on('config', ALL, 'no username {word|User_name}', c => delete c.g.users[c.a[0]]);
  on('config', ALL, 'banner motd {line|c_text_c,_where_c_is_any_character}', c => { const t = c.a[0], e = t[0], i = t.indexOf(e, 1), l = []; if (i > 0) { c.g.banner = t.slice(1, i); return; } if (t.length > 1) l.push(t.slice(1)); c.p(`Enter TEXT message.  End with the character '${e}'.`); const more = () => c.s.ask = { text: '', fn: x => { const j = x.indexOf(e); if (j < 0) { l.push(x); return more(); } if (j) l.push(x.slice(0, j)); c.g.banner = l.join('\n'); } }; more(); }); on('config', ALL, 'no banner motd', c => delete c.g.banner);
  on('config', ALL, 'ip domain-lookup', c => delete c.g.nolookup); on('config', ALL, 'no ip domain-lookup', c => c.g.nolookup = true); on('config', ALL, 'ip domain-name {word|Domain}', c => c.g.domain = c.a[0]); on('config', ALL, 'no ip domain-name', c => delete c.g.domain);
  function rsa(c, bits) { if (bits < 360 || bits > 4096 || !Number.isInteger(bits)) return c.p('% A decimal number between 360 and 4096.'), false; const had = c.g.rsa; c.g.rsa = bits; c.p(`% Generating ${bits} bit RSA keys, keys will be non-exportable...[OK]`); if (!had) c.p(`*Mar 1 0:12:41.7: %SSH-5-ENABLED: SSH ${bits < 768 ? '1.5' : '1.99'} has been enabled`); if (bits < 768) note(c.s, 'A key of less than 768 bits is too short for SSH version 2.'); return true; }
  const keys = c => { if (c.g.host === Os.blank(c.d.kind).host) { c.p(`% Please define a hostname other than ${c.g.host}.`); return false; } if (!c.g.domain) { c.p('% Please define a domain-name first.'); return false; } return true; };
  on('config', ALL, 'crypto key generate rsa', c => { if (!keys(c)) return; const ask = () => { c.p(`The name for the keys will be: ${c.g.host}.${c.g.domain}`, 'Choose the size of the key modulus in the range of 360 to 4096 for your', '  General Purpose Keys. Choosing a key modulus greater than 512 may take', '  a few minutes.', ''); const q = () => c.s.ask = { text: 'How many bits in the modulus [512]: ', fn: x => { if (!rsa(c, x.trim() ? Number(x) : 512)) q(); } }; q(); }; if (!c.g.rsa) return ask(); c.p(`% You already have RSA keys defined named ${c.g.host}.${c.g.domain} .`); c.s.ask = { text: '% Do you really want to replace them? [yes/no]: ', fn: x => { if (/^y/i.test(x.trim())) ask(); } }; });
  on('config', ALL, 'crypto key generate rsa general-keys modulus {n360-4096|Size_in_bits}', c => { if (keys(c)) { c.p(`The name for the keys will be: ${c.g.host}.${c.g.domain}`, ''); rsa(c, c.a[0]); } }); on('config', ALL, 'crypto key zeroize rsa', c => { if (!c.g.rsa) return c.p('% No Signature RSA Keys found in configuration.'); delete c.g.rsa; });
  on('config', ALL, 'ip ssh version {n1-2|Version}', c => { if (c.a[0] === 2 && !(c.g.rsa >= 768)) c.p('Please create RSA keys (of at least 768 bits size) to enable SSH v2.'); if (c.a[0] === 2) c.g.ssh2 = true; else delete c.g.ssh2; }); on('config', ALL, 'no ip ssh version', c => delete c.g.ssh2);
  on('config', SW, 'ip default-gateway {ip|Address_of_the_router}', c => c.g.gw = c.a[0]); on('config', SW, 'no ip default-gateway', c => delete c.g.gw);
  on('config', 'l', 'ip routing', c => c.g.routing = true); on('config', 'l', 'no ip routing', c => delete c.g.routing);
  const mask = (c, a, m) => { const l = Net.len(ip(m)); if (l == null) { c.p('%Inconsistent address and mask'); return null; } if (Net.net(a, l) !== a) { c.p('%Inconsistent address and mask'); return null; } return l; };
  const R3 = '{ip|Network} {ip|Mask}'; const route = c => { const [a, m, via, ad] = c.a, l = mask(c, a, m); if (l == null) return; if (Object.values(c.g.ifs).some(i => i.ip === via)) return c.p('%Invalid next hop address (it\'s this router)'); c.g.routes = c.g.routes.filter(r => !(r.net === a && r.len === l && r.via === via)); c.g.routes.push({ net: a, len: l, via, ad: ad || 1 }); };
  on('config', L3, `ip route ${R3} {ip|Address_of_the_next_router} [{n1-255|Distance}]`, route); on('config', L3, `ip route ${R3} {if}`, c => note(c.s, 'In this game a route needs the address of the next router, for example 203.0.113.1.'));
  const noroute = c => { const [a, m, via] = c.a, l = mask(c, a, m), n = c.g.routes.length; if (l == null) return; c.g.routes = c.g.routes.filter(r => !(r.net === a && r.len === l && (via == null || r.via === via))); if (n === c.g.routes.length) c.p('%No matching route to delete'); }; on('config', L3, `no ip route ${R3} [{ip|Address_of_the_next_router}]`, noroute);
  on('config', L3, 'ip dhcp excluded-address {ip|First_address} [{ip|Last_address}]', c => { const [a, b = a] = c.a; if (b < a) return c.p('% Invalid address range'); (c.g.excl ||= []).push([a, b]); }); on('config', L3, 'no ip dhcp excluded-address {ip|First_address} [{ip|Last_address}]', c => { const [a, b = a] = c.a; c.g.excl = (c.g.excl || []).filter(x => x[0] !== a || x[1] !== b); });
  on('config', L3, 'ip dhcp pool {word|Name_of_the_pool}', c => { (c.g.pools ||= {})[c.a[0]] ||= {}; go(c, 'dhcp', c.a[0]); }); on('config', L3, 'no ip dhcp pool {word|Name_of_the_pool}', c => { if (c.g.pools) delete c.g.pools[c.a[0]]; });
  on('config', 'r', 'ip nat inside source list {word|Access_list} interface {if} overload', c => { if (real(c, c.a[1])) c.g.natList = { acl: c.a[0], via: c.a[1] }; }); on('config', 'r', 'no ip nat inside source list {word|Access_list}', c => delete c.g.natList); on('config', 'r', 'no ip nat inside source list {word|Access_list} interface {if} overload', c => delete c.g.natList);
  on('config', 'r', 'ip nat inside source static {ip|Address_inside} {ip|Address_on_the_internet}', c => { const [a, b] = c.a; if ((c.g.statics || []).some(x => x[0] === a || x[1] === b)) return c.p(`% similar static entry (${ip(a)} -> ${ip(b)}) already exists`); (c.g.statics ||= []).push([a, b]); }); on('config', 'r', 'no ip nat inside source static {ip|Address_inside} {ip|Address_on_the_internet}', c => c.g.statics = (c.g.statics || []).filter(x => x[0] !== c.a[0] || x[1] !== c.a[1]));

  // access lists: the same rules in three places
  const SVC = { www: 80, ftp: 21, telnet: 23, smtp: 25, domain: 53 }, AD = 'any|host {ip|Address}|{ip|Address} {ip|Wildcard_mask}'.split(/\|(?=\{ip\|Address\} \{)|\|(?=host)/);
  const acl = (c, n, type) => c.g.acls[n] ||= { type, rules: [] }, put = (a, r, seq) => { const n = seq || Math.floor((a.rules.at(-1)?.n || 0) / 10) * 10 + 10; a.rules = [...a.rules.filter(x => x.n !== n), { ...r, n }].sort((x, y) => x.n - y.n); };
  // Reads a rule word by word: act, protocol, sender, receiver, service.
  function rule(q, std) {
    q = [...q]; const r = { act: q.shift() }, one = () => { const x = q.shift(); return x === 'any' ? x : x === 'host' ? [q.shift().v, 0] : [x.v, q[0]?.v != null ? q.shift().v : 0]; }; if (!std) r.proto = q.shift(); r.src = one(); if (std) return r;
    r.dst = one(); if (q[0] === 'eq') { q.shift(); const x = q.shift(); r.port = x.v ?? SVC[x]; } if (q[0] === 'established') r.est = true; return r;
  }
  const wildTip = (c, r) => { for (const x of [r.src, r.dst]) if (Array.isArray(x) && x[1] >= 2 ** 31) return note(c.s, `${ip(x[1])} looks like a subnet mask. Here you need the wildcard mask, which is the reverse: ${ip(2 ** 32 - 1 - x[1])}.`); };
  const add = (c, list, q, std, seq) => { const r = rule(q, std); put(list, r, seq); wildTip(c, r); };
  for (const act of ['permit', 'deny']) for (const s of [...AD, '{ip|Address}']) {
    on('config', ALL, `access-list {n1-99|Standard_list} ${act} ${s}`, c => add(c, acl(c, c.a[0], 'standard'), c.seq.slice(2), true)); on('std', ALL, `${act} ${s}`, c => add(c, c.g.acls[c.s.ctx], c.seq, true)); on('std', ALL, `{n1-2147483647|Number_of_the_rule} ${act} ${s}`, c => add(c, c.g.acls[c.s.ctx], c.seq.slice(1), true, c.a[0]));
    if (s !== '{ip|Address}') for (const d of AD) for (const [pr, more] of [['ip', ['']], ['icmp', ['']], ['tcp', ['', ' eq {n0-65535|Port}', ' eq www|ftp|telnet|smtp|domain', ' established']], ['udp', ['', ' eq {n0-65535|Port}', ' eq domain']]]) for (const m of more) {
      const t = `${act} ${pr} ${s} ${d}${m}`; on('config', ALL, `access-list {n100-199|Extended_list} ${t}`, c => add(c, acl(c, c.a[0], 'extended'), c.seq.slice(2))); on('ext', ALL, t, c => add(c, c.g.acls[c.s.ctx], c.seq)); on('ext', ALL, `{n1-2147483647|Number_of_the_rule} ${t}`, c => add(c, c.g.acls[c.s.ctx], c.seq.slice(1), false, c.a[0]));
    }
  }
  on('config', ALL, 'access-list {n1-99|Standard_list} remark {line|Comment}', c => put(acl(c, c.a[0], 'standard'), { remark: c.a[1] })); on('config', ALL, 'access-list {n100-199|Extended_list} remark {line|Comment}', c => put(acl(c, c.a[0], 'extended'), { remark: c.a[1] })); on('config', ALL, 'no access-list {n1-199|List}', c => delete c.g.acls[c.a[0]]);
  on('std ext', ALL, 'remark {line|Comment}', c => put(c.g.acls[c.s.ctx], { remark: c.a[0] })); on('std ext', ALL, 'no {n1-2147483647|Number_of_the_rule}', c => { const a = c.g.acls[c.s.ctx]; a.rules = a.rules.filter(r => r.n !== c.a[0]); });
  const named = type => c => { const n = String(c.a[0]), o = c.g.acls[n]; if (o && o.type !== type) return c.p(`Access rule can't be configured at higher sequence num as it is part of the existing ${o.type} list`); if (/^\d+$/.test(n) && (type === 'standard' ? !(+n >= 1 && +n <= 99) : !(+n >= 100 && +n <= 199))) return c.p('% Invalid access list name.'); acl(c, n, type); go(c, type === 'standard' ? 'std' : 'ext', n); };
  on('config', ALL, 'ip access-list standard {word|Name_or_number}', named('standard')); on('config', ALL, 'ip access-list extended {word|Name_or_number}', named('extended')); on('config', ALL, 'no ip access-list standard|extended {word|Name_or_number}', c => delete c.g.acls[c.a[0]]);

  // VLANs, spanning tree
  const vname = v => 'VLAN' + String(v).padStart(4, '0');
  on('config', SW, 'vlan {n1-4094|VLAN_number}', c => { const v = c.a[0]; if (v > 1005) return c.p(`% Failed to create VLANs ${v}`, 'Extended VLAN(s) not allowed in current VTP mode.'); if (v > 1 && v < 1002) c.d.vlans[v] ||= vname(v); go(c, 'vlan', v); });
  on('config', SW, 'no vlan {n1-4094|VLAN_number}', c => { const v = c.a[0]; if (v === 1 || v > 1001 && v < 1006) return c.p(`%Default VLAN ${v} may not be deleted.`); delete c.d.vlans[v]; });
  on('vlan', SW, 'name {word|Name_of_the_VLAN}', c => { const v = c.s.ctx; if (v === 1 || v > 1001) return c.p(`%Default VLAN ${v} may not have its name changed.`); const o = Object.entries(c.d.vlans).find(([k, n]) => n === c.a[0] && +k !== v); if (o) return c.p('%The VLAN name is already used by VLAN ' + o[0]); c.d.vlans[v] = c.a[0].slice(0, 32); }); on('vlan', SW, 'no name', c => { if (c.d.vlans[c.s.ctx]) c.d.vlans[c.s.ctx] = vname(c.s.ctx); });
  on('config', SW, 'spanning-tree mode pvst|rapid-pvst', c => { if (c.w.at(-1) === 'rapid-pvst') c.g.rapid = true; else delete c.g.rapid; });
  const V = 'spanning-tree vlan {vlans|VLAN_numbers}'; on('config', SW, V, c => c.g.stpoff = (c.g.stpoff || []).filter(v => !c.a[0].includes(v))); on('config', SW, 'no ' + V, c => c.g.stpoff = [...new Set([...(c.g.stpoff || []), ...c.a[0]])]);
  on('config', SW, V + ' priority {n0-61440|In_steps_of_4096}', c => { if (c.a[1] % 4096) return c.p('% Bridge Priority must be in increments of 4096.', '% Allowed values are:', '  0     4096  8192  12288 16384 20480 24576 28672', '  32768 36864 40960 45056 49152 53248 57344 61440'); c.g.prio ||= {}; for (const v of c.a[0]) c.g.prio[v] = c.a[1]; }); on('config', SW, `no ${V} priority`, c => { for (const v of c.a[0]) delete c.g.prio?.[v]; });
  on('config', SW, V + ' root primary|secondary', c => { const L = Os.look(c.S); c.g.prio ||= {}; for (const v of c.a[0]) { if (c.w.at(-1) === 'secondary') { c.g.prio[v] = 28672; continue; } const t = L.tree[v]?.[c.id], low = t && t.root !== c.id ? t.prio - v : 32768; c.g.prio[v] = low > 24576 ? 24576 : Math.max(0, low - 4096); } }); on('config', SW, `no ${V} root`, c => { for (const v of c.a[0]) delete c.g.prio?.[v]; });

  // lines, OSPF, DHCP
  const lines = c => c.s.ctx.map(k => c.g[k] ||= {});
  on('config', ALL, 'line console {n0-0|Number}', c => go(c, 'line', ['con'])); on('config', ALL, 'line vty {n0-15|First_line} [{n1-15|Last_line}]', c => { const [a, b = a] = c.a; if (b < a) return c.p('% Bad line number range'); go(c, 'line', [...(a <= 4 ? ['vty'] : []), ...(b > 4 ? ['vty2'] : [])]); });
  on('line', ALL, 'password {line|The_password}', c => lines(c).forEach(l => l.pass = c.a[0])); on('line', ALL, 'no password', c => lines(c).forEach(l => delete l.pass)); on('line', ALL, 'login', c => { lines(c).forEach(l => l.login = 'yes'); if (lines(c).some(l => !l.pass)) c.p(`% Login disabled on line ${c.s.ctx[0] === 'con' ? 0 : 1}, until 'password' is set`); }); on('line', ALL, 'login local', c => lines(c).forEach(l => l.login = 'local')); on('line', ALL, 'no login', c => lines(c).forEach((l, i) => { if (c.s.ctx[i] === 'con') delete l.login; else l.login = 'no'; }));
  on('line', ALL, 'logging synchronous', c => lines(c).forEach(l => l.sync = true)); on('line', ALL, 'no logging synchronous', c => lines(c).forEach(l => delete l.sync)); on('line', ALL, 'exec-timeout {n0-35791|Minutes} [{n0-2147483|Seconds}]', c => lines(c).forEach(l => l.timeout = `${c.a[0]} ${c.a[1] ?? 0}`)); on('line', ALL, 'no exec-timeout', c => lines(c).forEach(l => delete l.timeout));
  on('line', ALL, 'transport input all|none|ssh|telnet', c => { if (c.s.ctx[0] !== 'con') lines(c).forEach(l => { const x = c.w.at(-1); if (x === 'all') delete l.input; else l.input = x; }); });
  on('config', L3, 'router ospf {n1-65535|Process_number}', c => { if (c.k === 'l' && !c.g.routing) { c.p('IP routing not enabled'); return; } const o = c.g.ospf ||= {}; if (!o[c.a[0]] && Object.keys(o).length) return note(c.s, `In this game a device runs one OSPF process. Use router ospf ${Object.keys(o)[0]}.`); o[c.a[0]] ||= { nets: [], passive: [] }; go(c, 'ospf', c.a[0]); }); on('config', L3, 'no router ospf {n1-65535|Process_number}', c => { if (c.g.ospf) delete c.g.ospf[c.a[0]]; });
  const O = c => c.g.ospf[c.s.ctx]; on('ospf', L3, 'router-id {ip|Number_that_looks_like_an_address}', c => O(c).id = c.a[0]); on('ospf', L3, 'no router-id', c => delete O(c).id); on('ospf', L3, 'network {ip|Network} {ip|Wildcard_mask} area {n0-4294967295|Area_number}', c => { const o = O(c), [a, w, r] = c.a, base = Net.net(a, 0) + [...Array(32).keys()].reduce((s, b) => { const p = 2 ** b; return s + (Math.floor(w / p) % 2 ? 0 : Math.floor(a / p) % 2 * p); }, 0); o.nets = [...o.nets.filter(x => x[0] !== base || x[1] !== w), [base, w, r]]; wildTip(c, { src: [a, w] }); });
  on('ospf', L3, 'no network {ip|Network} {ip|Wildcard_mask} area {n0-4294967295|Area_number}', c => { O(c).nets = O(c).nets.filter(x => x[0] !== c.a[0] || x[1] !== c.a[1]); }); on('ospf', L3, 'passive-interface {if}', c => { if (real(c, c.a[0]) && !O(c).passive.includes(c.a[0])) O(c).passive.push(c.a[0]); }); on('ospf', L3, 'no passive-interface {if}', c => O(c).passive = O(c).passive.filter(x => x !== c.a[0])); on('ospf', L3, 'default-information originate', c => O(c).def = true); on('ospf', L3, 'no default-information originate', c => delete O(c).def); on('ospf', L3, 'log-adjacency-changes', () => { });
  const D = c => c.g.pools[c.s.ctx]; on('dhcp', L3, 'network {ip|Network} {ip|Mask}', c => { const l = Net.len(ip(c.a[1])); if (l == null || l > 30) return c.p(`% Invalid mask ${ip(c.a[1])}`); Object.assign(D(c), { net: Net.net(c.a[0], l), len: l }); }); on('dhcp', L3, 'no network {ip|Network}', c => { delete D(c).net; delete D(c).len; }); on('dhcp', L3, 'default-router {ip|Address_of_the_gateway}', c => D(c).gw = c.a[0]); on('dhcp', L3, 'no default-router', c => delete D(c).gw); on('dhcp', L3, 'dns-server {ip|Address_of_the_DNS_server}', c => D(c).dns = c.a[0]); on('dhcp', L3, 'no dns-server', c => delete D(c).dns);

  // ---------- interfaces
  on('config', ALL, 'interface {if}', c => {
    const n = c.a[0], [b, sub] = n.split('.'), v = +n.match(/[\d.]+$/)[0]; if (c.g.ifs[n]) return go(c, 'if', [n]);
    if (/^Vlan/.test(n) && v >= 1 && v <= 4094 && c.k !== 'r') c.g.ifs[n] = {}; else if (/^Loop/.test(n) && Number.isInteger(v)) c.g.ifs[n] = {}; else if (sub && c.k === 'r' && c.g.ifs[b] && /^G/.test(b) && +sub > 0) c.g.ifs[n] = {}; else return c.p('%Invalid interface type and number'); go(c, 'if', [n]);
  });
  on('config', ALL, 'interface range {ifs|For_example_fa0/1-4}', c => { if (c.a[0].some(n => !c.g.ifs[n])) return c.p('%Invalid interface type and number'); go(c, 'if', c.a[0], true); }); on('config', ALL, 'no interface {if}', c => { const n = c.a[0]; if (!c.g.ifs[n]) return c.p('%Invalid interface type and number'); if (/^Loop|\./.test(n) || /^Vlan/.test(n) && n !== 'Vlan1') delete c.g.ifs[n]; else c.p(`% Removal of ${n === 'Vlan1' ? 'Vlan1' : 'physical interfaces'} is not permitted`); });
  const I = c => c.s.ctx.map(n => c.g.ifs[n]), each = f => c => I(c).forEach((i, k) => f(i, c, c.s.ctx[k])), ANY = 'ifl2 ifl3 ifsvi ifsub iflo', IPS = 'ifl3 ifsvi ifsub iflo';
  on(ANY, ALL, 'description {line|A_note_for_you_and_your_team}', each((i, c) => i.desc = c.a[0])); on(ANY, ALL, 'no description', each(i => delete i.desc)); on(ANY, ALL, 'shutdown', each(i => i.shut = true)); on(ANY, ALL, 'no shutdown', each(i => delete i.shut));
  on(IPS, ALL, 'ip address {ip|IP_address} {ip|Subnet_mask}', c => {
    const [a, m] = c.a, l = Net.len(ip(m)), n = c.s.ctx[0], i = I(c)[0], top = a / 2 ** 24; if (c.s.many) return c.p('% Command failed on one or more interfaces: every interface needs its own address'); if (l == null || l === 0) return c.p(`Bad mask ${ip(m)} for address ${ip(a)}`); if (top >= 224 || top < 1 || Math.floor(top) === 127) return c.p('Not a valid host address - ' + ip(a)); if (l < 31 && (a === Net.net(a, l) || a === Net.net(a, l) + 2 ** (32 - l) - 1)) return c.p(`Bad mask /${l} for address ${ip(a)}`);
    if (/\./.test(n) && !i.tag) return c.p('% Configuring IP routing on a LAN subinterface is only allowed if that', 'subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,', 'or ISL vLAN.'); const o = Object.entries(c.g.ifs).find(([k, x]) => k !== n && x.ip != null && Net.same(x.ip, a, Math.min(l, x.len))); if (o) return c.p(`% ${ip(Net.net(a, l))} overlaps with ${o[0]}`); Object.assign(i, { ip: a, len: l, how: 'manual' });
  });
  on(IPS, ALL, 'no ip address', each(i => { delete i.ip; delete i.len; delete i.how; })); on('ifl3 ifsvi ifsub', L3, 'ip access-group {word|Access_list} in|out', each((i, c) => i[c.w.at(-1)] = c.a[0])); on('ifl3 ifsvi ifsub', L3, 'no ip access-group {word|Access_list} in|out', each((i, c) => delete i[c.w.at(-1)])); on('ifl3 ifsvi ifsub', L3, 'ip helper-address {ip|Address_of_the_DHCP_server}', each((i, c) => i.helper = c.a[0])); on('ifl3 ifsvi ifsub', L3, 'no ip helper-address {ip|Address_of_the_DHCP_server}', each(i => delete i.helper));
  on('ifl3 ifsub', 'r', 'ip nat inside|outside', each((i, c) => i.nat = c.w.at(-1))); on('ifl3 ifsub', 'r', 'no ip nat inside|outside', each(i => delete i.nat));
  on('ifsub', 'r', 'encapsulation dot1q {n1-1005|VLAN_number} [native]', c => { const v = c.a[0], n = c.s.ctx[0], i = I(c)[0], o = Object.entries(c.g.ifs).find(([k, x]) => k !== n && k.split('.')[0] === n.split('.')[0] && x.tag === v); if (o) return c.p(`%Configuration of multiple subinterfaces of the same main`, `interface with the same VID (${v}) is not permitted.`, `This VID is already configured on ${o[0]}.`); i.tag = v; if (c.w.at(-1) === 'native') i.nat1 = true; else delete i.nat1; });
  const sw = (p, f, k = SW) => on('ifl2', k, p, each(f));
  on('ifl2', SW, 'switchport mode access|trunk', each((i, c, n) => { const m = c.w.at(-1); if (m === 'trunk' && c.k === 'l' && !i.encap) return c.p('Command rejected: An interface whose trunk encapsulation is "Auto" can not be configured to "trunk" mode.'); i.mode = m; })); sw('switchport mode dynamic auto|desirable', (i, c) => { i.mode = c.w.at(-1); delete i.noneg; }); sw('no switchport mode', i => { delete i.mode; delete i.noneg; });
  on('ifl2', SW, 'switchport access vlan {n1-1005|VLAN_number}', c => { const v = c.a[0]; if (v > 1 && v < 1002 && !Os.knows(c.d, v)) { c.p(`% Access VLAN does not exist. Creating vlan ${v}`); c.d.vlans[v] = vname(v); } I(c).forEach(i => i.vlan = v); }); sw('no switchport access vlan', i => delete i.vlan);
  sw('switchport trunk encapsulation dot1q', i => i.encap = true, 'l'); on('ifl2', 'l', 'no switchport trunk encapsulation', each((i, c) => { if (i.mode === 'trunk') return c.p('Command rejected: An interface whose trunk encapsulation is "Auto" can not be configured to "trunk" mode.'); delete i.encap; })); sw('switchport trunk native vlan {n1-1005|VLAN_number}', (i, c) => i.native = c.a[0]); sw('no switchport trunk native vlan', i => delete i.native);
  sw('switchport trunk allowed vlan {vlans|VLAN_numbers}', (i, c) => i.allowed = [...c.a[0]]); sw('switchport trunk allowed vlan add {vlans|VLAN_numbers}', (i, c) => { if (i.allowed) i.allowed = [...new Set([...i.allowed, ...c.a[0]])].sort((a, b) => a - b); }); sw('switchport trunk allowed vlan remove {vlans|VLAN_numbers}', (i, c) => i.allowed = (i.allowed || vlans('1-1005')).filter(v => !c.a[0].includes(v))); sw('switchport trunk allowed vlan except {vlans|VLAN_numbers}', (i, c) => i.allowed = vlans('1-1005').filter(v => !c.a[0].includes(v))); sw('switchport trunk allowed vlan all', i => delete i.allowed); sw('switchport trunk allowed vlan none', i => i.allowed = []); sw('no switchport trunk allowed vlan', i => delete i.allowed);
  on('ifl2', SW, 'switchport nonegotiate', each((i, c) => { if (i.mode !== 'trunk' && i.mode !== 'access') return c.p("Command rejected: Conflict between 'nonegotiate' and 'dynamic' status."); i.noneg = true; })); sw('no switchport nonegotiate', i => delete i.noneg);
  on('ifl2', 'l', 'no switchport', each(i => i.routed = true)); on('ifl3', 'l', 'switchport', each(i => { for (const k of ['routed', 'ip', 'len', 'how', 'in', 'out', 'helper']) delete i[k]; })); on('ifl3', 'l', 'no switchport', () => { });
  sw('spanning-tree portfast', (i, c, n) => { if (n === c.s.ctx[0]) c.p('%Warning: portfast should only be enabled on ports connected to a single', 'host. Use with CAUTION.'); i.fast = true; }); sw('no spanning-tree portfast', i => delete i.fast);

  // ---------- the command prompt of a PC or server
  const PCHELP = ['Available Commands:', '  ?              Show this list', '  arp            Show which address has which MAC address (arp -a)', '  ipconfig       Show the address of this computer (also /all, /renew)', '  ping           Test whether an address answers', '  ssh            Open a secure connection to a device (ssh -l user address)', '  telnet         Open an unprotected connection to a device', '  tracert        Show every router on the way', '  cls            Clear the screen'];
  function pc(s, text) {
    const w = text.split(/\s+/), cmd = w[0].toLowerCase().replace(/\.exe$/, ''), S = s.S, room = Os.roomOf(S, s.id), h = Os.hostNet(S, s.id), n = Os.net(S), D = n.dev[s.id], me = D?.ifs[0], a = w[1] != null ? Net.ip(w[1]) : null, mask = () => me?.ip != null ? M(me.len) : '0.0.0.0', addr = x => x == null ? '0.0.0.0' : ip(x), row = (t, v) => `   ${t.padEnd(32, '.')}: ${v}`;
    if (!room && !S.devs[s.id].on) return note(s, `The screen is dark. ${Rack.cap(Rack.the(s.id))} has no power.`);
    if (cmd === '?' || cmd === 'help') return say(s, ...PCHELP); if (cmd === 'cls') { s.root.clear = true; return; }
    if (cmd === 'ipconfig') {
      const f = (w[1] || '').toLowerCase(), top = ['', 'FastEthernet0 Connection:(default port)', '']; if (f && !['/all', '/renew', '/release', '/?'].includes(f)) return say(s, 'Invalid Command.'); if (f === '/?') return say(s, 'ipconfig           Show the address', 'ipconfig /all      Show everything', 'ipconfig /renew    Ask the DHCP server again'); if ((f === '/renew' || f === '/release') && !h.dhcp) { note(s, 'This computer has a fixed address. DHCP is off in its IP settings.'); return; }
      if (f === '/renew' && D.apipa) say(s, 'DHCP request failed.'); if (f === '/release') return note(s, 'In this game a computer asks for an address by itself.');
      return say(s, ...top, ...(f === '/all' ? [row('Physical Address', mac(s.id).toUpperCase())] : []), row(D.apipa ? 'Autoconfiguration IPv4 Address' : 'IPv4 Address', addr(me?.ip)), row('Subnet Mask', mask()), row('Default Gateway', addr(D.gw)), ...(f === '/all' ? [row('DHCP Enabled', h.dhcp ? 'Yes' : 'No')] : []), '');
    }
    if (cmd === 'arp') { if ((w[1] || '').toLowerCase() !== '-a') return say(s, 'arp -a             Show the table'); const o = me ? Net.link(n, s.id, me).found.filter(f => Net.same(f.i.ip, me.ip, me.len) && S.arp?.[`${s.id}>${f.i.ip}`]) : []; return say(s, ...(o.length ? ['  Internet Address      Physical Address      Type', ...o.map(f => `  ${pad(ip(f.i.ip), 22)}${pad(mac(S0({ S }, f.dev, f.i)), 22)}dynamic`)] : ['No ARP Entries Found'])); }
    if (cmd === 'ping' || cmd === 'tracert') {
      if (!w[1]) return say(s, `Usage: ${cmd} address, for example ${cmd} 192.168.1.10`); if (a == null) return say(s, `Ping request could not find host ${w[1]}. Please check the name and try again.`);
      if (cmd === 'tracert') { const r = hops(s, a); say(s, '', `Tracing route to ${w[1]} over a maximum of 30 hops: `, '', ...r.l.map((x, i) => `${lp(i + 1, 3)}   0 ms      0 ms      0 ms      ${x}`), ...Array.from({ length: r.lost }, (_, i) => `${lp(r.l.length + i + 1, 3)}   *         *         *         Request timed out.`), '', ...(r.ok ? ['Trace complete.', ''] : [])); if (r.lost) note(s, 'Stopped here. It would go on like this up to step 30.'); return; }
      const r = test(s, a), g = r.r?.go, router = !r.ok && g && g.at !== s.id && /no route|access list/.test(g.why || '') && g.l3?.length ? ip(g.l3.at(-1)[1]) : '', far = (g?.l3 || []).length - 1, slow = r.ok && r.first && far > 0, ttl = (n.dev[g?.at]?.type === 'host' ? 128 : 255) - Math.max(0, far), ok = r.ok ? slow ? 3 : 4 : 0;
      const reply = `Reply from ${ip(a)}: bytes=32 time<1ms TTL=${ttl}`, no = router ? `Reply from ${router}: Destination host unreachable.` : 'Request timed out.';
      say(s, '', `Pinging ${ip(a)} with 32 bytes of data:`, '', ...Array.from({ length: 4 }, (_, i) => r.ok ? i === 0 && slow ? 'Request timed out.' : reply : no), '', `Ping statistics for ${ip(a)}:`, `    Packets: Sent = 4, Received = ${ok}, Lost = ${4 - ok} (${(4 - ok) * 25}% loss),`, ...(ok ? ['Approximate round trip times in milli-seconds:', '    Minimum = 0ms, Maximum = 0ms, Average = 0ms'] : []), '');
      if (slow && !S.toldArp) { S.toldArp = 1; note(s, 'The first one is often lost. The router had to ask for the MAC address first.'); } return;
    }
    if (cmd === 'telnet') { if (a == null) return say(s, 'Usage: telnet address, for example telnet 192.168.1.2'); return remote(s, '', a, 23); }
    if (cmd === 'ssh') { const t = w[3] != null ? Net.ip(w[3]) : null; if ((w[1] || '').toLowerCase() !== '-l' || !w[2] || t == null) return say(s, 'Usage: ssh -l username address, for example ssh -l admin 192.168.1.2'); return remote(s, w[2], t, 22); }
    say(s, 'Invalid Command.', ''); const other = /^(show|enable|configure|conf|en|sh|interface|int)$/.test(cmd); if (other) note(s, 'That is a command for a switch or router. This is the command prompt of a computer.');
  }

  // Ctrl+Z and Ctrl+C
  function stop(r, z) { const s = deep(r); s.root = r; r.out = []; r.fx = null; if (s.ask) { if (s.ask.hide || /^Username|RETURN|yes\/no\]: $/.test(s.ask.text)) return r.out; s.ask = null; return r.out; } if (conf(s)) { leave({ s, p: (...l) => say(s, ...l) }); log(r); } return r.out; }
  // Types many lines, as the player would. Used for the start of a job, for answers and for tests.
  function type(S, id, text, via) { const s = open(S, id, via), all = [...s.out]; const go = l => { all.push(prompt(s) + l); all.push(...run(s, l)); }; if (!s.pc) { if (s.ask) go('no'); if (deep(s).mode === 'wait') go(''); } for (const l of text.split('\n')) go(l); return { s, all, text: all.map(x => x.note ? '» ' + x.note : x).join('\n') }; }
  const patterns = () => Object.entries(T).flatMap(([mode, l]) => l.map(([models, pattern]) => ({ mode, models, pattern })));
  return { open, run, poke, prompt, help, complete, stop, type, patterns, expand, hidden: r => !!deep(r).ask?.hide, asks: r => !!deep(r).ask, hist: r => deep(r).hist, deep, H };
})();
if (typeof globalThis !== 'undefined') globalThis.Cli = Cli;
