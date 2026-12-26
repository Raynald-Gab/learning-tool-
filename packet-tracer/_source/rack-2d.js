// Flat front view of the rack.
const View = (() => {
  const { W, U, H, LAMP, CON } = Rack, X = -82, Y = -26, VW = W + 164, VH = H * U + 52, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  let box, on, S, ui = {}, L, svg, from = null, skip = false, near = null, trip = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms)), frame = () => new Promise(r => { const t = setTimeout(() => r(performance.now()), 60); requestAnimationFrame(x => { clearTimeout(t); r(x); }); });
  function init(el, handlers) {
    box = el; on = handlers; box.innerHTML = `<svg viewBox="${X} ${Y} ${VW} ${VH}" role="img" aria-label="Front of the server rack"></svg>`; svg = box.firstChild;
    const target = ev => ev.target.closest?.('[data-p],[data-pw],[data-con],[data-u],[data-d]');
    const call = q => !q ? on.empty() : q.dataset.p ? on.port(q.dataset.p) : q.dataset.con ? on.console(q.dataset.con) : q.dataset.pw ? on.power(q.dataset.pw) : q.dataset.u ? on.slot(+q.dataset.u) : on.device(q.dataset.d);
    svg.addEventListener('click', ev => { if (skip) { skip = false; return; } call(target(ev)); });
    // A cable can also be dragged from port to port.
    svg.addEventListener('pointerdown', ev => { skip = false; const p = ev.pointerType === 'mouse' && ev.button === 0 && ev.target.closest('[data-p]'); from = p && !ui.arm && Rack.cableAt(S, p.dataset.p) < 0 ? p.dataset.p : null; });
    svg.addEventListener('pointermove', ev => { const start = ui.arm || (ev.buttons && from); if (start) line(start, ev); });
    svg.addEventListener('pointerup', ev => { const p = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-p]'), a = from; from = null; if (a && p && p.dataset.p !== a) { skip = true; setTimeout(() => skip = false, 50); on.port(a); on.port(p.dataset.p); } });
    new ResizeObserver(() => requestAnimationFrame(crop)).observe(box); return true;
  }
  // Shows the whole rack, or only the part around one device when there is little room.
  function crop() {
    const d = near && S?.devs[near], w = box.clientWidth, h = box.clientHeight, small = matchMedia('(max-width:1000px)').matches, vh = Math.max(U * 2.6, VW * h / w);
    if (!d?.u || small || !w || !h || vh >= VH) return svg.setAttribute('viewBox', `${X} ${Y} ${VW} ${VH}`);
    const mid = Rack.top(d) * U + Rack.size(d) * U / 2; svg.setAttribute('viewBox', `${X} ${Math.max(Y, Math.min(Y + VH - vh, mid - vh / 2)).toFixed(1)} ${VW} ${vh.toFixed(1)}`);
  }
  function focus(id) {
    near = id || null; crop(); const d = near && S.devs[near]; if (!d?.u || !matchMedia('(max-width:1000px)').matches) return;
    const q = new DOMPoint(0, Rack.top(d) * U + U / 2).matrixTransform(svg.getScreenCTM()); scrollBy({ top: q.y - innerHeight * .24 });
  }
  function line(ref, ev) {
    const m = svg.getScreenCTM().inverse(), q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m), p = Rack.pos(S, ref), l = svg.querySelector('#rub');
    l.setAttribute('d', `M${p.x} ${p.y}Q${(p.x + q.x) / 2} ${Math.max(p.y, q.y) + 40} ${q.x} ${q.y}`); l.style.stroke = ui.kind === 'fibre' ? Rack.COLOR.fibre : '#ffb020';
  }
  const path = p => 'M' + Rack.bend(p).map(a => a.map(v => v.toFixed(1)).join(' ')).join('L');
  function draw(state, u) {
    S = state; ui = u || ui; L = Rack.look(S);
    const r = (x, y, w, h, f, m = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${m}/>`, rh = H * U;
    let s = `<defs><radialGradient id="gl"><stop offset="0" stop-color="#b8ff6a" stop-opacity=".95"/><stop offset=".35" stop-color="#8dff3c" stop-opacity=".4"/><stop offset="1" stop-color="#8dff3c" stop-opacity="0"/></radialGradient><radialGradient id="ga"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient><radialGradient id="gp"><stop offset="0" stop-color="#b45cff" stop-opacity=".6"/><stop offset="1" stop-color="#b45cff" stop-opacity="0"/></radialGradient><linearGradient id="post"><stop offset="0" stop-color="#2b3037"/><stop offset=".5" stop-color="#3d434c"/><stop offset="1" stop-color="#23272d"/></linearGradient></defs>`;
    s += r(X + 2, Y + 2, VW - 4, VH - 4, '#15181c', 'rx="10" stroke="#3b4149" stroke-width="2"') + r(0, 0, W, rh, '#050608');
    for (const x of [-74, W + 2]) s += r(x, 0, 72, rh, 'url(#post)') + r(x, rh * .62, 72, 44, '#2f63d8', 'opacity=".55"');
    for (let u = 1; u <= H; u++) {
      const y = (H - u) * U;
      for (const x of [-71, W + 71]) s += `<text x="${x}" y="${y + U / 2 + 4}" class="un">${u}</text>`;
      if (Object.values(S.devs).some(d => d.u && u >= d.u && u < d.u + Rack.size(d))) continue;
      for (const x of [2, W - 20]) { s += r(x, y, 18, U, '#59606b'); for (let k = 0; k < 3; k++) s += r(x + 5, y + 9 + k * 20, 8, 8, '#0b0c0e'); }
      s += `<g data-u="${u}" class="slot${ui.hold ? ' free' : ''}">${r(26, y + 4, W - 52, U - 8, 'transparent', 'rx="4"')}<text x="${W / 2}" y="${y + U / 2 + 6}">${ui.hold ? 'Put it in unit ' + u : 'Unit ' + u}</text></g>`;
    }
    const list = Object.entries(S.devs).filter(([, d]) => d.u);
    for (const [id, d] of list) {
      const y = Rack.top(d) * U, h = Rack.size(d) * U;
      s += `<g data-d="${e(id)}" class="dv" transform="translate(0 ${y})">${d.on ? `<ellipse cx="34" cy="${h / 2}" rx="46" ry="${h / 2 + 12}" fill="url(#gp)"/>` : ''}${Face.svg(id, d)}${ui.sel?.dev === id ? r(1.5, 2.5, W - 3, h - 5, 'none', 'stroke="#f7823f" stroke-width="3" rx="3"') : ''}`;
      if (Rack.KIND[d.kind].power) s += `<circle data-pw="${e(id)}" class="hit" cx="59" cy="${h / 2}" r="17"><title>Turn ${d.on ? 'off' : 'on'} ${e(Rack.the(id))}</title></circle>`;
      if (Os.isCisco(d)) s += `<rect data-con="${e(id)}" class="hit" x="${CON.x - 17}" y="${CON.y - 13}" width="34" height="36" rx="3"><title>Console port: open the terminal of ${e(Rack.the(id))}</title></rect>`;
      for (const p of Rack.PORTS[d.kind]) s += `<rect data-p="${e(id)}:${p.id}" class="hit" x="${p.x - (p.fibre ? 21 : 17)}" y="${p.y - 11}" width="${p.fibre ? 42 : 34}" height="22" rx="3"><title>${e(Rack.cap(Rack.refName(id + ':' + p.id)))}</title></rect>`;
      s += '</g>';
    }
    // cables, then the rings of the cable managers, plugs and lights on top
    const on = ui.sel?.port ? Rack.cableAt(S, ui.sel.port) : -1;
    const ways = Rack.routes(S); s += '<g class="cb">'; ways.forEach((p, i) => { const d = path(p), c = Rack.color(S, S.cables[i]); s += `<path d="${d}" stroke="${i === on ? '#fff' : '#0a0c0f'}" stroke-width="${i === on ? 11 : 9}"/><path id="c${i}" d="${d}" stroke="${c}" stroke-width="6"/><path d="${d}" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" transform="translate(-1 -1.2)"/>`; });
    for (const [, d] of list) if (d.kind === 'manager') for (let i = 0; i < 7; i++) s += r(62 + i * 104, Rack.top(d) * U + 7, 12, U - 14, 'none', 'rx="5" stroke="#8c95a2" stroke-width="4"');
    for (const c of S.cables) for (const ref of [c.a, c.b]) { const p = Rack.pos(S, ref), f = c.t === 'fibre'; s += r(p.x - (f ? 13 : 8), p.y - (f ? 5 : 6), f ? 26 : 16, f ? 10 : 12, Rack.color(S, c), 'rx="2.5" stroke="#0a0c0f" stroke-width="1.5"') + r(p.x - 4, p.y - 2, 8, 4, '#fff', 'opacity=".45" rx="1"'); }
    for (const [id, d] of list) for (const p of Rack.PORTS[d.kind]) {
      const k = Rack.lamp(S, L, id + ':' + p.id), y = Rack.top(d) * U + p.y + (p.row ? 7 : -7), x = p.x + (p.fibre ? 16 : 10.5);
      if (k === 'up') s += `<circle cx="${x}" cy="${y}" r="15" fill="url(#gl)" class="${calm ? '' : 'tw'}" style="animation-delay:-${(p.x * 37 + y * 13) % 1900}ms"/>`;
      if (k === 'storm') s += `<circle cx="${x}" cy="${y}" r="17" fill="url(#ga)" class="${calm ? '' : 'fl'}"/>`;
      s += `<circle cx="${x}" cy="${y}" r="3" fill="${LAMP[k]}" class="${k === 'storm' && !calm ? 'fl' : ''}"/>`;
    }
    // Port numbers that lie under a cable are written on top of it again.
    const hides = (x, y) => ways.some(p => p.some((b, i) => { const a = p[i - 1]; return a && x > Math.min(a[0], b[0]) - 9 && x < Math.max(a[0], b[0]) + 9 && y > Math.min(a[1], b[1]) - 8.5 && y < Math.max(a[1], b[1]) + 8.5; }));
    for (const [, d] of list) for (const p of Rack.PORTS[d.kind]) if (p.row !== null) { const y = Rack.top(d) * U + p.y + (p.row ? 17.5 : -11.5); if (hides(p.x, y - 3.5)) s += `<text x="${p.x}" y="${y}" class="tag">${p.tag}</text>`; }
    const c = ui.con && S.devs[ui.con]; // the laptop on the console port
    if (c?.u) {
      const y = Rack.top(c) * U + CON.y, gx = W + 58, end = rh + 9, d = path([[CON.x, y], [CON.x, y + 30], [gx, y + 30], [gx, end]]);
      s += `<path d="${d}" stroke="#0a0c0f" stroke-width="8"/><path d="${d}" stroke="${Rack.COLOR.console}" stroke-width="5"/>` + r(CON.x - 8, y - 6, 16, 12, Rack.COLOR.console, 'rx="2.5" stroke="#0a0c0f" stroke-width="1.5"') + r(gx - 21, rh - 12, 42, 25, '#0a0c0f', `rx="3" stroke="${Rack.COLOR.console}" stroke-width="2"`) + `<path d="M${gx - 14} ${rh - 5}l5 4l-5 4M${gx - 5} ${rh + 4}h9" fill="none" stroke="#a4ff5c" stroke-width="2"/>` + r(gx - 27, rh + 13, 54, 5, '#8c95a2', 'rx="2"');
    }
    const mark = ui.arm || ui.sel?.port;
    if (mark && Rack.portOf(S, mark) && S.devs[Rack.split(mark)[0]].u) { const p = Rack.pos(S, mark), f = Rack.portOf(S, mark).fibre; s += r(p.x - (f ? 22 : 16), p.y - 12, f ? 44 : 32, 24, 'none', `rx="4" stroke="#f7823f" stroke-width="3" class="${ui.arm && !calm ? 'arm' : ''}"`); }
    s += '<path id="rub"/><g id="pk" hidden><circle r="17" fill="url(#ga)"/><circle r="7" fill="#f7823f" stroke="#fff" stroke-width="2"/></g><circle id="end" r="10" fill="none" stroke-width="5" hidden/></g>';
    svg.innerHTML = s; svg.classList.toggle('busy', !!ui.busy); crop();
  }
  // Moves a message along the cables. good = it arrived where it wanted to go.
  async function travel(hops, good) {
    const me = ++trip, pk = svg.querySelector('#pk'), end = svg.querySelector('#end'), gone = () => !pk.isConnected || me !== trip; if (!hops.length) return wait(150); end.setAttribute('hidden', '');
    let at = null; pk.removeAttribute('hidden');
    for (const h of hops) {
      const c = svg.querySelector('#c' + h.i); if (!c) return; const len = c.getTotalLength(), pt = k => c.getPointAtLength((h.fwd ? k : 1 - k) * len), ms = calm ? 1 : Math.min(620, 220 + len * .55);
      const run = async (f, ms) => { const t0 = performance.now(); let t = t0; do { const k = Math.min(1, (t - t0) / ms), p = f(k); if (gone()) return; pk.setAttribute('transform', `translate(${p.x} ${p.y})`); t = await frame(); } while (t - t0 < ms); if (gone()) return; const p = f(1); pk.setAttribute('transform', `translate(${p.x} ${p.y})`); at = p; };
      if (at) { const a = at, b = pt(0); await run(k => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }), calm ? 1 : 110); }
      await run(pt, ms); if (gone()) return;
    }
    pk.setAttribute('hidden', ''); end.removeAttribute('hidden'); end.setAttribute('cx', at.x); end.setAttribute('cy', at.y); end.setAttribute('stroke', good ? '#a4ff5c' : '#ff5a4d');
    for (let r = 8, t = 0; r <= 26; r += calm ? 18 : 2) { end.setAttribute('r', r); await wait(22); if (gone()) return; } await wait(160); if (!gone()) end.setAttribute('hidden', '');
  }
  // Where a port is on the screen.
  const at = ref => { const p = Rack.pos(S, ref), q = new DOMPoint(p.x, p.y).matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; };
  return { name: '2D', init, draw, travel, at, focus };
})();
