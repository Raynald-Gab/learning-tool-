// Draws a network diagram as SVG.
const Draw = {
  icon(t) {
    const s = 'class="ic"';
    if (/^(router|\d+)$/.test(t) && !/^(2960|3560)$/.test(t)) return `<circle ${s} r="25"/><path class="gl" d="M-13-4H11M5-10l7 6-7 6M13 6H-11M-5 0l-7 6 7 6"/>`;
    if (t === '2960' || t === 'switch') return `<rect ${s} x="-31" y="-17" width="62" height="34" rx="5"/><path class="gl" d="M-20-5H14M8-10l6 5-6 5M20 6H-14M-8 1l-6 5 6 5"/>`;
    if (t === '3560' || t === 'l3') return `<rect ${s} x="-31" y="-22" width="62" height="44" rx="5"/><circle class="gl" r="13"/><path class="gl" d="M-8 0H8M0-8V8"/>`;
    if (t === 'server') return `<rect ${s} x="-17" y="-26" width="34" height="52" rx="4"/><path class="gl" d="M-10-15H10M-10-6H10M-10 3H10M-3 15H3"/>`;
    if (t === 'phone') return `<rect ${s} x="-13" y="-23" width="26" height="46" rx="5"/><path class="gl" d="M-4 16H4"/>`;
    if (t === 'thing') return `<rect ${s} x="-20" y="-20" width="40" height="40" rx="12"/><path class="gl" d="M-5 9H5M-4 13H4M-6 5a9 9 0 1 1 12 0z"/>`;
    if (t === 'ap') return `<rect ${s} x="-31" y="-6" width="62" height="24" rx="5"/><path class="gl" d="M-20 6h4M-10 6h4M-16-12a24 24 0 0 1 32 0M-9-6"/><path class="wv" d="M-14-14a22 22 0 0 1 28 0M-7-20"/>`;
    if (t === 'laptop') return `<rect ${s} x="-22" y="-20" width="44" height="29" rx="4"/><path ${s} d="M-30 13H30l-4 7H-26z"/>`;
    return `<rect ${s} x="-25" y="-22" width="50" height="33" rx="4"/><path class="st" d="M-12 19H12M0 11v8"/>`;
  },
  short: p => p.replace('GigabitEthernet', 'G').replace('FastEthernet', 'Fa').replace('Serial', 'S'),
  at(a, b, d) { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [a.x + (b.x - a.x) / l * d, a.y + (b.y - a.y) / l * d]; },
  svg(t, label) {
    const N = Object.fromEntries(t.nodes.map(n => [n.id, n])), many = {}; let s = '', tx = '';
    for (const [a, pa, b, pb] of t.links) {
      const A = N[a], B = N[b], k = [a, b].sort().join(), i = many[k] = (many[k] ?? -1) + 1, n = t.links.filter(l => [l[0], l[2]].sort().join() === k).length;
      const l = Math.hypot(B.x - A.x, B.y - A.y), o = (i - (n - 1) / 2) * 24, ox = -(B.y - A.y) / l * o, oy = (B.x - A.x) / l * o;
      const a1 = { x: A.x + ox, y: A.y + oy }, b1 = { x: B.x + ox, y: B.y + oy };
      s += `<path class="ln" d="M${a1.x} ${a1.y}L${b1.x} ${b1.y}"/>`;
      const flat = Math.abs(B.y - A.y) < Math.abs(B.x - A.x) * .35;
      for (const [f, g, p] of [[a1, b1, pa], [b1, a1, pb]]) {
        const [x, y] = Draw.at(f, g, Math.min(flat ? 56 : g.y > f.y ? 66 : 50, l * (g.y > f.y && !flat ? .5 : .36))), right = g.x > f.x, up = i < (n - 1) / 2 || n === 1;
        tx += flat ? `<text class="pt" x="${x.toFixed()}" y="${(y + (up ? -7 : 17)).toFixed()}" text-anchor="middle">${p}</text>`
          : `<text class="pt" x="${(x + (g.x === f.x ? 7 : (right ? 8 : -8))).toFixed()}" y="${(y + 4).toFixed()}" text-anchor="${g.x === f.x || right ? 'start' : 'end'}">${p}</text>`;
      }
    }
    for (const [a, b] of t.wifi || []) s += `<path class="ln air" d="M${N[a].x} ${N[a].y}L${N[b].x} ${N[b].y}"/>`;
    const ys = t.nodes.map(n => n.y), h = Math.max(...ys) + 62, y0 = Math.min(...ys) - 42;
    return `<svg viewBox="0 ${y0} 800 ${h - y0}" role="img" aria-label="${label}">${s}${t.nodes.map(n => `<g transform="translate(${n.x} ${n.y})">${Draw.icon(n.type)}<text class="nm" y="42" text-anchor="middle">${n.id}</text></g>`).join('')}${tx}</svg>`;
  },
};
if (typeof globalThis !== 'undefined') globalThis.Draw = Draw;
