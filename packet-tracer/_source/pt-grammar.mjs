// Looks commands up in the command lists that ship with Packet Tracer. Used by verify.mjs and verify-rack.mjs.
import fs from 'node:fs';
import './engine.js';
const REF = 'C:/Program Files/Cisco Packet Tracer 9.0.1/help/default/commandReference/';
const FILE = { 2911: '2900_universal_base_15.1', 2960: '2960_15.0_SE4', 3560: '3560_advip_12.2_46' };
export const IFS = 'GigabitEthernet|FastEthernet|Ethernet|Serial|Vlan|Loopback|Tunnel|Port-channel', NOV = IFS.replace('Vlan|', '');
const IFN = 'GigabitEthernet|FastEthernet|Ethernet|Serial|Vlan|Loopback|Tunnel|Port-channel';
const unent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function grammar(model) {
  const h = fs.readFileSync(REF + FILE[model] + '.html', 'utf8').replace(/[\r\n]+/g, ''), modes = {};
  for (const sec of h.split(/<p class="MainHeading2">/).slice(1)) {
    const name = sec.slice(0, sec.indexOf('<')).trim(), body = sec.slice(sec.indexOf('<ul class="tree">') + 17);
    const root = { t: '', c: [] }; let cur = root; const st = [];
    for (const m of body.matchAll(/<(\/?)(\w+)[^>]*>|([^<]+)/g)) {
      if (m[2] === 'table' && m[1]) break;
      if (m[2] === 'ul') { if (m[1]) { cur = st.pop() || root; } else { st.push(cur); const last = cur.c[cur.c.length - 1]; cur = last || cur; } }
      else if (m[2] === 'li' && !m[1]) cur.c.push({ t: '', c: [] });
      else if (m[3] && cur.c.length) cur.c[cur.c.length - 1].t += unent(m[3]);
    }
    (modes[name] = modes[name] || []).push(...root.c);
  }
  return modes;
}
export const G = Object.fromEntries(Object.keys(FILE).map(k => [k, grammar(k)]));
const patt = {};
function parsePat(t) {
  if (patt[t]) return patt[t];
  let s = t.trim().replace(/Hostname or A\.B\.C\.D/g, 'WORD').replace(new RegExp(`(${IFN})\\s*<[^>]*>(?:[/. ]*<[^>]*>)*`, 'g'), 'IF:$1').replace(new RegExp(`(?<!IF:)\\b(${IFN})(?=[|}\\]\\s]|$)`, 'g'), 'IF:$1').replace(/<(-?\d+) - (\d+)>/g, '<$1-$2>');
  const toks = s.match(/[{}[\]|]|[^\s{}[\]|]+/g) || []; let i = 0;
  const seq = end => { const o = []; while (i < toks.length && !end.includes(toks[i])) { const k = toks[i++]; if (k === '{' || k === '[') { const alts = [seq(['|', '}', ']'])]; while (toks[i] === '|') { i++; alts.push(seq(['|', '}', ']'])); } i++; o.push({ alts, opt: k === '[' }); } else o.push(k); } return o; };
  return patt[t] = seq([]);
}
const tokOk = (p, w) => {
  if (/^IF:/.test(p)) return w.toLowerCase().startsWith('if:' + p.slice(3).toLowerCase() + '#');
  if (/^<-?\d+-\d+>$/.test(p)) { const [, a, b] = p.match(/<(-?\d+)-(\d+)>/); return /^\d+$/.test(w) && +w >= +a && +w <= +b; }
  if (/A\.B\.C\.D/.test(p)) return Net.ip(w) !== null;
  if (/^X:X/.test(p)) return /:/.test(w) && (/\/</.test(p) === /\//.test(w));
  if (/^(WORD|LINE|MONTH|hh:mm:ss)$/.test(p)) return true;
  return p.toLowerCase() === w.toLowerCase();
};
function seqMatch(pat, w, i) { // -> set of end positions
  let ends = new Set([i]);
  for (const p of pat) {
    const nx = new Set();
    for (const e of ends) {
      if (typeof p === 'string') { if (p === 'LINE' || p === 'OMITTED') { if (e < w.length || p === 'OMITTED') nx.add(w.length); } else if (e < w.length && tokOk(p, w[e])) nx.add(e + 1); }
      else { if (p.opt) nx.add(e); for (const a of p.alts) for (const x of seqMatch(a, w, e)) nx.add(x); }
    }
    ends = nx;
  }
  return ends;
}
export function treeMatch(list, w, i) {
  for (const n of list) for (const e of seqMatch(parsePat(n.t), w, i)) { if (e === w.length) return true; if (e > i && n.c.length && treeMatch(n.c, w, e)) return true; }
  return false;
}
export const words = (l, IFN = IFS) => l.trim().replace(new RegExp(`\\b(${IFN}) ?(\\d+(?:[/.]\\d+)*(?:-\\d+)?)`, 'gi'), 'IF:$1#$2').split(/\s+/);
