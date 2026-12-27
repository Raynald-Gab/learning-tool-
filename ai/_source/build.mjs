// Builds the AI course from ai/_source/lessons/*.md:  node ai/_source/build.mjs
// Writes ai/index.html, ai/solutions/ and any MISSING exercise files. It never overwrites your exercises.
// After adding a lesson, also run node _source/build.mjs, which counts the lessons for the home page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { md, at } from '../../_source/md.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.dirname(here);
const rd = f => fs.readFileSync(path.join(here, f), 'utf8').replace(/\r/g, '');
const put = (p, s, keep) => { const f = path.join(out, p); if (keep && fs.existsSync(f)) return 0; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return 1; };

// "#>> line" goes only into the starter, and the lines after it, up to "#<<", only into the solution
function split(code, where) {
  const starter = [], solution = []; let on = false;
  for (const l of code.split('\n')) {
    const s = l.match(/^(\s*)#>> ?(.*)$/);
    if (s) { on = true; starter.push(s[1] + s[2]); continue; }
    if (/^\s*#<<\s*$/.test(l)) { if (!on) throw new Error('stray #<< in ' + where); on = false; continue; }
    solution.push(l); if (!on) starter.push(l);
  }
  if (on) throw new Error('missing #<< in ' + where);
  return { starter: starter.join('\n') + '\n', solution: solution.join('\n') + '\n' };
}

const modules = []; let made = 0, count = 0;
for (const f of fs.readdirSync(path.join(here, 'lessons')).filter(f => f.endsWith('.md')).sort()) {
  const text = rd('lessons/' + f), part = text.match(/^PART (.*)$/m)[1];
  for (const chunk of text.split(/^@@@ /m).slice(1)) {
    const nl = chunk.indexOf('\n'), [id, title, summary] = chunk.slice(0, nl).split('|').map(s => s.trim());
    const [lesson, ...exs] = chunk.slice(nl + 1).split(/^=== /m), m = { id, n: modules.length + 1, part, title, summary, html: md(lesson), ex: [] };
    if (+id.slice(1) !== m.n) throw new Error('wrong number: ' + id);
    for (const e of exs) {
      const en = e.indexOf('\n'), [name, etitle, level] = e.slice(0, en).split('|').map(s => s.trim()), [goal, rest] = e.slice(en + 1).split(/^--- hint$/m), [hint, code] = rest.split(/^--- code$/m);
      if (+name.match(/^ex(\d+)_/)[1] !== m.n) throw new Error('wrong number: ' + name);
      const c = split(code.trim(), name), file = name + '.py'; at.lesson = name; count++;
      made += put('exercises/' + file, `"""${m.n}. ${etitle}\n\n${goal.trim().replace(/`/g, '')}\n"""\n${c.starter}`, true);
      put('solutions/' + file, c.solution);
      m.ex.push({ key: name, title: etitle, level: +level, file: 'exercises/' + file, goal: md(goal), hint: md(hint), code: c.solution.trimEnd() });
    }
    modules.push(m);
  }
}
for (const d of ['exercises/', 'solutions/']) for (const f of ['check.py', 'local_ai.py']) put(d + f, rd(f));
put('exercises/notes/sample.txt', rd('sample-notes.txt'), true);
const css = fs.readFileSync(path.join(here, '../../_source/template.html'), 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1];
put('index.html', rd('template.html').replace('/*BASE*/', () => css).replace('/*LABS*/', () => rd('labs.js')).replace('/*DATA*/[]', () => JSON.stringify(modules).replace(/</g, '\\u003c')));
console.log(`${modules.length} lessons, ${count} exercises (${made} new exercise files)`);
