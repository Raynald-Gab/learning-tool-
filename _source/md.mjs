// Turns the lesson files into HTML. The Java course and the AI course both use it.
export const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- markdown ----------
export function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0001${codes.length - 1}\u0001`; });
  s = esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${u.startsWith('#') ? '' : ' target="_blank" rel="noopener"'}>${t}</a>`);
  return s.replace(/\u0001(\d+)\u0001/g, (_, i) => `<code>${esc(codes[i])}</code>`);
}
export const snippets = [];
export const at = { lesson: '' };
export function md(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  let html = '', i = 0;
  const special = /^(#{2,3} |```|[-*] |\d+\. |> |\||:::)/;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^```(\w*) ?(.*)$/))) {
      const buf = [];
      while (++i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i]);
      i++;
      const code = buf.join('\n');
      snippets.push({ where: at.lesson, lang: m[1], mode: m[2].trim(), code });
      if (m[1] === 'out') html += `<div class="code out"><span>Output</span><pre>${esc(code)}</pre></div>`;
      else html += `<div class="code"><button type="button" class="copy">Copy</button><pre><code class="${m[1] || 'text'}">${esc(code)}</code></pre></div>`;
    } else if ((m = l.match(/^(#{2,3}) (.*)$/))) {
      const id = m[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      html += `<h${m[1].length} id="${id}">${inline(m[2])}</h${m[1].length}>`; i++;
    } else if (l.startsWith(':::quiz')) {
      const q = [], a = []; let t = q; i++;
      while (i < lines.length && lines[i].trim() !== ':::') { if (lines[i].startsWith(':::answer')) t = a; else t.push(lines[i]); i++; }
      i++;
      html += `<section class="quiz"><h3>Think first</h3>${md(q.join('\n'))}<details><summary>Show the answer</summary>${md(a.join('\n'))}</details></section>`;
    } else if ((m = l.match(/^:::lab (\w+) ?(.*)$/))) {
      html += `<section class="lab" data-lab="${m[1]}" data-arg="${esc(m[2])}"></section>`; i++;
    } else if (l.startsWith('> ')) {
      const b = []; while (i < lines.length && lines[i].startsWith('>')) b.push(lines[i++].replace(/^> ?/, ''));
      html += `<aside>${md(b.join('\n'))}</aside>`;
    } else if (l.startsWith('|')) {
      const rows = []; while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      // \| inside a cell is a literal pipe
      const cells = r => r.trim().replace(/^\||\|$/g, '').replace(/\\\|/g, '\u0002').split('|').map(c => inline(c.trim().replace(/\u0002/g, '|')));
      html += `<div class="table"><table><thead><tr>${cells(rows[0]).map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.slice(2).map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    } else if (/^([-*]|\d+\.) /.test(l)) {
      const tag = /^\d/.test(l) ? 'ol' : 'ul'; const items = [];
      while (i < lines.length && /^([-*]|\d+\.) |^  +\S/.test(lines[i])) {
        if (/^  /.test(lines[i])) items[items.length - 1] += ' ' + lines[i].trim(); else items.push(lines[i].replace(/^([-*]|\d+\.) /, ''));
        i++;
      }
      html += `<${tag}>${items.map(x => `<li>${inline(x)}</li>`).join('')}</${tag}>`;
    } else {
      const p = [l]; i++;
      while (i < lines.length && lines[i].trim() && !special.test(lines[i])) p.push(lines[i++]);
      html += `<p>${inline(p.join(' '))}</p>`;
    }
  }
  return html;
}
