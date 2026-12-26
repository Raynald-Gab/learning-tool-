// Builds ../index.html (the course), ../game.html (the network game), ../rack-2d.html and ../rack-3d.html (the rack game).
//   node packet-tracer/_source/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './engine.js'; import './ios.js'; import './draw.js';
const here = path.dirname(fileURLToPath(import.meta.url)), rd = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/\r/g, '');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const snippets = []; let where = '';

function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => `\u0001${codes.push(c) - 1}\u0001`);
  s = esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+?)\*/g, '<em>$1</em>');
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${esc(codes[i])}</code>`);
}
const codeBox = (lang, code) => `<div class="code"><button type="button" class="copy">Copy</button><pre><code class="${lang}">${esc(code)}</code></pre></div>`;
function md(src) {
  const L = src.split('\n'); let h = '', i = 0, m;
  const special = /^(#{2,3} |```|[-*] |\d+\. |> |\||:::)/;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(/^```(\w*) ?(.*)$/))) {
      const b = []; while (++i < L.length && !L[i].startsWith('```')) b.push(L[i]); i++;
      snippets.push({ where, lang: m[1], model: m[2], code: b.join('\n') });
      h += m[1] === 'out' ? `<div class="code out"><span>Example output, shortened</span><pre>${esc(b.join('\n'))}</pre></div>` : codeBox(m[1], b.join('\n'));
    } else if ((m = l.match(/^(#{2,3}) (.*)$/))) { h += `<h${m[1].length} id="${m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}">${inline(m[2])}</h${m[1].length}>`; i++; }
    else if (l.startsWith(':::trainer')) { h += '<section class="trainer" id="trainer"></section>'; i++; }
    else if (l.startsWith(':::quiz')) {
      const q = [], a = []; let t = q; i++;
      while (i < L.length && L[i].trim() !== ':::') { if (L[i].startsWith(':::answer')) t = a; else t.push(L[i]); i++; } i++;
      h += `<section class="quiz"><h3>Think first</h3>${md(q.join('\n'))}<details><summary>Show the answer</summary>${md(a.join('\n'))}</details></section>`;
    } else if (l.startsWith('> ')) { const b = []; while (i < L.length && L[i].startsWith('>')) b.push(L[i++].replace(/^> ?/, '')); h += `<aside>${md(b.join('\n'))}</aside>`; }
    else if (l.startsWith('|')) {
      const r = []; while (i < L.length && L[i].startsWith('|')) r.push(L[i++]);
      h += table(r[0], r.slice(2));
    } else if (/^([-*]|\d+\.) /.test(l)) {
      const tag = /^\d/.test(l) ? 'ol' : 'ul', it = [];
      while (i < L.length && /^([-*]|\d+\.) |^  +\S/.test(L[i])) { if (/^  /.test(L[i])) it[it.length - 1] += '\u0003' + L[i].trim(); else it.push(L[i].replace(/^([-*]|\d+\.) /, '')); i++; }
      h += `<${tag}>${it.map(x => `<li>${inline(x).replace(/\u0003/g, '<br>')}</li>`).join('')}</${tag}>`;
    } else { const p = [l]; i++; while (i < L.length && L[i].trim() && !special.test(L[i])) p.push(L[i++]); h += `<p>${inline(p.join(' '))}</p>`; }
  }
  return h;
}
const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
const table = (a, rows) => `<div class="table"><table><thead><tr>${cells(a).map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

export const labs = [];
const modules = []; let part = '';
for (const f of fs.readdirSync(path.join(here, 'lessons')).filter(f => f.endsWith('.md')).sort()) {
  const text = rd('lessons/' + f); part = text.match(/^PART (.*)$/m)[1];
  for (const chunk of text.split(/^@@@ /m).slice(1)) {
    const nl = chunk.indexOf('\n'), [id, title, summary] = chunk.slice(0, nl).split('|').map(s => s.trim()); where = id;
    const [lesson, ...ls] = chunk.slice(nl + 1).split(/^=== /m);
    const mod = { id, n: modules.length + 1, part, title, summary, html: md(lesson), ex: [] };
    for (const e of ls) {
      const en = e.indexOf('\n'), [t, level] = e.slice(0, en).split('|').map(s => s.trim()), [goal, ...secs] = e.slice(en + 1).split(/^--- /m);
      const S = {}, cfg = {};
      for (const s of secs) { const k = s.indexOf('\n'), name = s.slice(0, k).trim(), body = s.slice(k + 1).trim(); if (name.startsWith('config ')) cfg[name.slice(7)] = body; else S[name] = body; }
      const lab = { id: `${id}.${mod.ex.length + 1}`, title: t, topo: null, hosts: {}, cfg, reach: (S.reach || '').split('\n').filter(Boolean) };
      if (S.topo) {
        lab.topo = { nodes: [], links: [], wifi: [] };
        for (const l of S.topo.split('\n')) { const p = l.split(' '); if (p[0] === 'node') lab.topo.nodes.push({ id: p[1], type: p[2], x: +p[3], y: +p[4] }); else if (p[0] === 'link') lab.topo.links.push([p[1], p[2], p[3], p[4]]); else lab.topo.wifi.push([p[1], p[2]]); }
      }
      for (const l of (S.addr || '').split('\n').filter(Boolean)) { const [d, a, g, n] = l.split(' '); lab.hosts[d] = a === 'dhcp' ? { dhcp: true } : { ip: a.split('/')[0], len: +a.split('/')[1], gw: g === '-' ? null : g, dns: n }; }
      labs.push(lab);
      let addr = '';
      if (!('noaddr' in S)) {
        const rows = [];
        for (const [d, c] of Object.entries(cfg)) for (const [s, x] of Object.entries(Ios.apply(c).sec)) { const a = x.map(l => l.match(/^ip address (\S+) (\S+)$/)).find(Boolean); if (a) rows.push(`| ${d} | ${s.replace('interface ', '').replace('gigabitethernet', 'G').replace('fastethernet', 'Fa').replace('serial', 'S').replace('vlan', 'VLAN ').replace('tunnel', 'Tunnel')} | ${a[1]} | ${a[2]} | - |`); }
        for (const [d, h] of Object.entries(lab.hosts)) rows.push(h.dhcp ? `| ${d} | Fa0 | by DHCP | | |` : `| ${d} | Fa0 | ${h.ip} | ${Net.str(Net.mask(h.len))} | ${h.gw || '-'} |`);
        if (rows.length) addr = '<h4>Addresses</h4>' + table('| Device | Port | Address | Mask | Gateway |', rows);
      }
      mod.ex.push({ key: `${id}.${mod.ex.length + 1}`, title: t, level: +level, goal: md(goal), svg: lab.topo ? Draw.svg(lab.topo, 'Network diagram for ' + esc(t)) : '', addr, steps: md(S.steps), test: md(S.test), hint: md(S.hint), answer: S.answer ? md(S.answer) : '',
        cfg: Object.entries(cfg).map(([d, c]) => ({ d, text: c, checks: Ios.checks(c) })) });
    }
    modules.push(mod);
  }
}
const data = JSON.stringify(modules).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(here, '../index.html'), rd('template.html').replace('/*IOS*/', () => rd('ios.js')).replace('/*DATA*/[]', () => data));
if (fs.existsSync(path.join(here, 'game.html'))) fs.writeFileSync(path.join(here, '../game.html'), rd('game.html').replace('/*ENGINE*/', () => rd('engine.js')).replace('/*DRAW*/', () => rd('draw.js')).replace('/*LEVELS*/', () => rd('levels.js')));
if (fs.existsSync(path.join(here, 'rack.html'))) {
  // three.js is a module. Inside the page it becomes one object, so that the game also works without a server.
  const three = rd('vendor/three.module.js').replace(/export \{([\s\S]*?)\};?\s*$/, (_, x) => `return {${x.replace(/(\w+) as (\w+)/g, '$2: $1')}};`);
  const orbit = rd('vendor/OrbitControls.js').replace(/import \{([\s\S]*?)\} from 'three';/, (_, x) => `const {${x}} = THREE;`).replace(/export \{ OrbitControls \};?/, 'return OrbitControls;');
  const page = (out, title, cls, other, swap, view, libs) => fs.writeFileSync(path.join(here, '..', out), rd('rack.html').replaceAll('/*TITLE*/', title).replace('/*CLASS*/', cls).replace('/*OTHER*/', other).replace('/*SWAP*/', swap).replace('/*LIBS*/', () => libs).replace('/*RACK*/', () => ['engine.js', 'rack.js', 'rack-os.js', 'rack-cli.js', 'rack-jobs.js'].map(rd).join('\n')).replace('/*FACE*/', () => rd('rack-face.js')).replace('/*VIEW*/', () => rd(view)));
  page('rack-2d.html', 'Rack game 2D', 'flat', 'rack-3d.html', 'Play in 3D', 'rack-2d.js', '');
  page('rack-3d.html', 'Rack game 3D', 'deep', 'rack-2d.html', 'Play in 2D', 'rack-3d.js', `<script>\nconst THREE = (() => {\n${three}\n})();\nconst OrbitControls = (() => {\n${orbit}\n})();\n</script>`);
}
console.log(`${modules.length} lessons, ${labs.length} labs, ${labs.filter(l => Object.keys(l.cfg).length).length} with a config checker`);
