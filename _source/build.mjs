// Builds the course from _source/lessons/*.md
//   node _source/build.mjs            writes index.html, java.html, solutions/ and any MISSING exercise files
//   node _source/build.mjs --out DIR  writes everything into DIR (used for testing)
// Exercise files that already exist in src/ are never overwritten, so your work is safe.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, md, snippets, at } from './md.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outArg = process.argv.indexOf('--out');
const out = outArg > 0 ? path.resolve(process.argv[outArg + 1]) : path.dirname(here);
// ---------- exercise code: one source gives the starter and the solution ----------
function split(code, where) {
  const starter = [], solution = [];
  let on = false;
  for (const l of code.split('\n')) {
    const s = l.match(/^(\s*)\/\/>> ?(.*)$/);
    if (s) { on = true; if (s[2]) starter.push(s[1] + s[2]); continue; }
    if (/^\s*\/\/<<\s*$/.test(l)) { if (!on) throw new Error('stray //<< in ' + where); on = false; continue; }
    solution.push(l);
    if (!on) starter.push(l);
  }
  if (on) throw new Error('missing //<< in ' + where);
  return { starter: starter.join('\n'), solution: solution.join('\n') };
}
const wrap = (s, n = 88) => s.split('\n').map(line => {
  const ind = line.match(/^(\s*(?:[-*] |\d+\. )?)/)[1].length;
  let o = '', len = 0;
  for (const w of line.split(' ')) { if (len + w.length > n && len) { o += '\n' + ' '.repeat(ind); len = ind; } else if (len || o) { o += ' '; len++; } o += w; len += w.length; }
  return o;
}).join('\n');
const plain = s => s.replace(/```\w*.*\n([\s\S]*?)```/g, (_, c) => c.replace(/^/gm, '    ').trimEnd()).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');

// ---------- parse ----------
const modules = [], files = [];
let part = '';
for (const f of fs.readdirSync(path.join(here, 'lessons')).filter(f => f.endsWith('.md')).sort()) {
  const text = fs.readFileSync(path.join(here, 'lessons', f), 'utf8').replace(/\r/g, '');
  part = text.match(/^PART (.*)$/m)[1];
  for (const chunk of text.split(/^@@@ /m).slice(1)) {
    const nl = chunk.indexOf('\n');
    const [id, title, summary] = chunk.slice(0, nl).split('|').map(s => s.trim());
    const [lesson, ...exs] = chunk.slice(nl + 1).split(/^=== /m);
    at.lesson = id;
    const mod = { id, n: modules.length + 1, part, title, summary, html: md(lesson), ex: [] };
    const mm = id.match(/^m(\d+)_/); if (!mm || +mm[1] !== mod.n) throw new Error('wrong number: ' + id);
    for (const e of exs) {
      const en = e.indexOf('\n');
      const [cls, etitle, level] = e.slice(0, en).split('|').map(s => s.trim());
      const [goal, rest] = e.slice(en + 1).split(/^--- hint$/m);
      const [hint, code] = rest.split(/^--- code$/m);
      if (!code) throw new Error('bad exercise ' + id + ' ' + cls);
      const c = split(code.trim(), id + '.' + cls);
      const imports = (c.solution.match(/^import .*$/gm) || []);
      const body = s => s.replace(/^import .*\n/gm, '').trim();
      const head = `package ${id};\n\nimport check.Check;\n${imports.length ? imports.join('\n') + '\n' : ''}\n`;
      const comment = `/*\n${wrap(`${mod.n}.${mod.ex.length + 1}  ${etitle}\n\n${plain(goal.trim())}`).replace(/^/gm, ' * ').replace(/[ ]+$/gm, '')}\n */\n`;
      const file = `${id}/${cls}.java`;
      files.push({ file, starter: head + comment + body(c.starter) + '\n', solution: head + body(c.solution) + '\n' });
      at.lesson = id + ' ' + cls;
      const main = body(c.solution).replace(/\n\s*\/\/ -+ checks[\s\S]*$/, '\n}').trim();
      mod.ex.push({ key: `${id}.${cls}`, title: etitle, level: +level, file: `src/${file}`, sol: `solutions/${file}`, goal: md(goal), hint: md(hint), code: main });
    }
    modules.push(mod);
  }
}

// ---------- write ----------
const put = (p, s, keep) => { const f = path.join(out, p); if (keep && fs.existsSync(f)) return 0; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return 1; };
let made = 0;
for (const f of files) { made += put('src/' + f.file, f.starter, true); put('solutions/' + f.file, f.solution); }
put('src/check/Check.java', fs.readFileSync(path.join(here, 'Check.java'), 'utf8'));
put('progress.js', 'window.JAVA_PROGRESS={\n};\n', true);
const data = JSON.stringify(modules).replace(/</g, '\\u003c');
put('java.html', fs.readFileSync(path.join(here, 'template.html'), 'utf8').replace('/*DATA*/[]', () => data));
const ai = path.join(here, '../ai/_source/lessons'), aiText = fs.readdirSync(ai).map(f => fs.readFileSync(path.join(ai, f), 'utf8')).join('\n'), found = re => (aiText.match(re) || []).length;
put('index.html', fs.readFileSync(path.join(here, 'home.html'), 'utf8').replace('/*LESSONS*/', modules.length).replace('/*EXERCISES*/', files.length)
  .replace('/*AI_LESSONS*/', found(/^@@@ /gm)).replace('/*AI_EXERCISES*/', found(/^=== /gm)));
if (outArg > 0) put('snippets.json', JSON.stringify(snippets));
console.log(`${modules.length} lessons, ${files.length} exercises (${made} new exercise files), ${snippets.filter(s => s.lang === 'java').length} code samples`);
