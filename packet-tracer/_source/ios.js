// Reads Cisco configurations. Used by the page (config checker) and by verify.mjs.
const Ios = {
  ports: { 80: 'www', 21: 'ftp', 20: 'ftp-data', 23: 'telnet', 25: 'smtp', 53: 'domain', 67: 'bootps', 68: 'bootpc', 69: 'tftp', 110: 'pop3' },
  norm(l) {
    l = l.trim().toLowerCase().replace(/\s+/g, ' ')
      .replace(/\b(gigabitethernet|fastethernet|serial|vlan|port-channel|tunnel|loopback) (?=\d)/g, (m, a, i, s) => a === 'vlan' && !/^interface /.test(s) ? m : a)
      .replace(/^logging host /, 'logging ').replace(/^(no )?ip domain name /, '$1ip domain-name ').replace(/^(no )?ip domain lookup/, '$1ip domain-lookup');
    if (/^(\d+ )?(permit|deny) |^access-list /.test(l)) l = l.replace(/^\d+ (?=permit|deny)/, '').replace(/\b(eq|gt|lt) (\d+)\b/g, (m, a, p) => a + ' ' + (Ios.ports[p] || p))
      .replace(/0\.0\.0\.0 255\.255\.255\.255/g, 'any').replace(/(\d+\.\d+\.\d+\.\d+) 0\.0\.0\.0(?= |$)/g, 'host $1');
    const m = l.match(/^(switchport trunk allowed vlan) ([\d,-]+)$/);
    if (m) l = m[1] + ' ' + m[2].split(',').flatMap(x => { const [a, b] = x.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; }).sort((a, b) => a - b).join(',');
    return l;
  },
  head: /^(interface |router |ipv6 router |line |ip dhcp pool |ip access-list |vlan \d)/,
  expand(l) { const m = l.match(/^interface range (\D+?) ?(\d+\/)(\d+)-(\d+)$/); return m ? Array.from({ length: m[4] - m[3] + 1 }, (_, i) => `interface ${m[1]}${m[2]}${+m[3] + i}`) : [l]; },
  // typed commands -> the state they create
  apply(text) {
    const st = { global: [], sec: {} }; let cur = null;
    for (const raw of text.split('\n')) {
      const l = Ios.norm(raw); if (!l || l === '!') continue;
      if (l === 'exit' || l === 'end') { cur = null; continue; }
      if (Ios.head.test(l)) { cur = Ios.expand(l); cur.forEach(c => st.sec[c] = st.sec[c] || []); continue; }
      for (const t of cur ? cur.map(c => st.sec[c]) : [st.global]) {
        if (l === 'no shutdown') { const i = t.indexOf('shutdown'); if (i >= 0) t.splice(i, 1); t.up = true; } else if (!t.includes(l)) t.push(l);
      }
    }
    return st;
  },
  // pasted "show running-config" -> the same shape
  read(text) {
    const st = { global: [], sec: {} }, ls = text.replace(/\r/g, '').replace(/ *--More-- *[\b ]*/g, '').split('\n'), indented = ls.some(l => /^ \S/.test(l)); let cur = null;
    for (const raw of ls) {
      if (/^\S+[>#]/.test(raw) && !/^banner/.test(raw)) { cur = null; continue; }
      const l = Ios.norm(raw); if (!l) continue;
      if (l[0] === '!') { cur = null; continue; }
      if (Ios.head.test(l) && !(/^ /.test(raw) && indented)) { cur = st.sec[l] = []; continue; }
      if (indented && !/^\s/.test(raw)) cur = null;
      (cur || st.global).push(l);
    }
    st.host = (st.global.find(l => l.startsWith('hostname ')) || '').slice(9);
    return st;
  },
  // solution commands -> list of things to look for: [section|null, regex source, text shown]
  checks(text) {
    const st = Ios.apply(text), out = [], q = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const one = (sec, l) => {
      if (/^crypto key|^vtp /.test(l)) return;
      let re = '^' + q(l) + '$', show = l;
      if (/^enable secret|^password|^banner motd/.test(l)) { const k = l.match(/^(enable secret|password|banner motd)/)[1]; re = '^' + k; show = k + ' ...'; }
      else if (/^username/.test(l)) { const k = l.replace(/ secret .*/, ' secret'); re = '^' + q(k); show = k + ' ...'; }
      else if (/ root (primary|secondary)$/.test(l)) { re = '^spanning-tree vlan [\\d,-]+ priority \\d+$'; show = l + ' (shown as a priority)'; }
      out.push([sec, re, show]);
    };
    st.global.forEach(l => one(null, l));
    for (const [sec, ls] of Object.entries(st.sec)) {
      if (/^vlan /.test(sec)) continue;
      if (ls.up) out.push([sec, '!^shutdown$', 'is turned on']);
      ls.forEach(l => one(sec, l));
      if (/^ip access-list/.test(sec) && ls.length > 1) out.push([sec, '>', 'rules are in the right order', ls]);
    }
    const num = {}; st.global.filter(l => /^access-list/.test(l)).forEach(l => (num[l.split(' ')[1]] = num[l.split(' ')[1]] || []).push(l));
    for (const [n, ls] of Object.entries(num)) if (ls.length > 1) out.push([null, '>', `rules of access-list ${n} are in the right order`, ls]);
    return out;
  },
  test(checks, st) {
    const find = s => s === null ? st.global : /^line vty 0 /.test(s) ? st.sec[Object.keys(st.sec).find(k => /^line vty 0 /.test(k))] : st.sec[s];
    return checks.map(([s, re, , ls]) => {
      const t = find(s); if (!t) return false;
      if (re === '>') { const at = ls.map(l => t.indexOf(l)); return at.every((x, i) => x >= 0 && (!i || x > at[i - 1])); }
      return re[0] === '!' ? !t.some(l => new RegExp(re.slice(1)).test(l)) : t.some(l => new RegExp(re).test(l));
    });
  },
};
if (typeof globalThis !== 'undefined') globalThis.Ios = Ios;
