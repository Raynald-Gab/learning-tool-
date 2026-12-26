// The front of each device, as SVG. The 2D page shows it as it is, the 3D page uses it as the picture on the metal.
const Face = (() => {
  const { W, U, PORTS, KIND, CON, size } = Rack, F = "Figtree,'Segoe UI',Arial,sans-serif", M = "'JetBrains Mono',Consolas,monospace";
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const t = (x, y, s, z, fill, more = '') => `<text x="${x}" y="${y}" font-family="${F}" font-size="${z}" fill="${fill}" ${more}>${e(s)}</text>`;
  const r = (x, y, w, h, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
  const PLATE = { isp: '#22314f', router: '#a3aab4', firewall: '#a3aab4', core: '#a3aab4', switch: '#a3aab4', server: '#3b4049', panel: '#15171a', manager: '#1d2025', ups: '#24282e' };
  function port(p, dark) {
    const { x, y } = p, up = p.row === 0 ? -1 : 1;
    if (p.fibre) return r(x - 19, y - 8, 38, 16, '#d5dae1', 'rx="2"') + r(x - 16.5, y - 5.5, 33, 11, '#08090b', 'rx="1"') + r(x - 16.5, y - .6, 33, 1.2, '#4a4f58');
    let s = r(x - 13, y - 9, 26, 18, dark ? '#4a4f57' : '#dde1e7', 'rx="2"') + r(x - 10, y - 6.5, 20, 13, '#08090b', 'rx="1"');
    for (let i = 0; i < 6; i++) s += r(x - 6.6 + i * 2.4, up < 0 ? y - 6.5 : y + 3, 1.1, 3.5, '#c79a3e');
    return s;
  }
  // The console port: light blue, as on real devices.
  const con = () => r(CON.x - 14, CON.y - 10, 28, 20, '#59c2ff', 'rx="2"') + r(CON.x - 10, CON.y - 6.5, 20, 13, '#08090b', 'rx="1"') + `<text x="${CON.x}" y="${CON.y + 20}" font-family="${F}" font-size="9" font-weight="700" text-anchor="middle" fill="#12151a">CONSOLE</text>`;
  function svg(id, d) {
    const n = size(d), h = n * U, dark = ['isp', 'server', 'panel', 'manager', 'ups'].includes(d.kind), ink = dark ? '#f2f4f7' : '#12151a', soft = dark ? '#aab1bc' : '#343a43', k = KIND[d.kind];
    let s = r(0, 1, W, h - 2, PLATE[d.kind], 'rx="3"') + r(0, 1, W, 2, '#fff', 'opacity=".28"') + r(0, h - 4, W, 3, '#000', 'opacity=".35"') + r(22, 1, 1, h - 2, '#000', 'opacity=".35"') + r(W - 23, 1, 1, h - 2, '#000', 'opacity=".35"');
    for (const x of [11, W - 11]) for (const y of [14, h - 14]) s += `<circle cx="${x}" cy="${y}" r="4.5" fill="#6d747f" stroke="#23262b"/><path d="M${x - 2.6} ${y - 2.6}l5.2 5.2" stroke="#23262b" stroke-width="1.4"/>`;
    const nx = k.power ? 84 : 38;
    if (d.kind !== 'manager') { s += t(nx, k.name === id ? h / 2 + 5 : h / 2 - 1, id, 15, ink, 'font-weight="700"'); if (k.name !== id) s += t(nx, h / 2 + 15, k.name, 11.5, soft, 'font-weight="600"'); }
    if (k.power) {
      const c = d.on ? '#b45cff' : '#3a3d44';
      s += r(31, 13, 6, h - 26, c, 'rx="3"') + `<circle cx="59" cy="${h / 2}" r="12.5" fill="#1a1c21" stroke="${c}" stroke-width="2.5"/><path d="M59 ${h / 2 - 6.5}v6M${59 - 4.6} ${h / 2 - 3.4}a6 6 0 1 0 9.2 0" fill="none" stroke="${d.on ? '#e6ccff' : '#8b919b'}" stroke-width="2" stroke-linecap="round"/>`;
    }
    if (d.kind === 'server') {
      for (let i = 0; i < 4; i++) { const x = 216 + i * 76; s += r(x, 11, 70, 44, '#16181c', 'rx="3" stroke="#5a616c"') + r(x + 6, 17, 46, 32, '#24282e', 'rx="2"'); for (let j = 0; j < 5; j++) s += r(x + 10, 21 + j * 5.4, 38, 2, '#0d0f12'); s += `<circle cx="${x + 61}" cy="22" r="2.6" fill="${d.on ? '#7dff6a' : '#3a3d44'}"/>`; }
      s += `<path d="M530 24h40l-4 22h-32z" fill="#3f74ff" stroke="#c9d6ff" stroke-width="1.5"/>`; for (let i = 0; i < 5; i++) s += `<circle cx="${539 + i * 5.5}" cy="31" r="1.4" fill="#0b1a45"/><circle cx="${541 + i * 4.6}" cy="38" r="1.4" fill="#0b1a45"/>`;
    }
    if (d.kind === 'ups') {
      s += r(250, 26, 250, 80, '#07130d', 'rx="6" stroke="#59606b" stroke-width="2"');
      s += d.on ? t(268, 58, 'Battery 100%', 21, '#86ffa4', 'font-weight="700"') + t(268, 84, 'Rack is protected', 15, '#86ffa4') + Array.from({ length: 5 }, (_, i) => r(446 + i * 8, 44, 5, 16, '#86ffa4')).join('') : t(268, 72, 'Off', 21, '#4c5a51', 'font-weight="700"');
      for (let i = 0; i < 12; i++) s += r(540 + i * 14, 28, 6, 76, '#121418', 'rx="3"');
      s += t(nx, h / 2 + 24, 'Battery, 30 kg', 12, soft, 'font-weight="600"');
    }
    if (d.kind === 'router') for (let i = 0; i < 7; i++) s += r(226 + i * 24, 14, 12, 38, '#7d848f', 'rx="4"');
    if (d.kind === 'isp') { s += `<g fill="none" stroke="${d.on ? '#7dffb0' : '#59606b'}" stroke-width="1.8"><circle cx="262" cy="33" r="12"/><ellipse cx="262" cy="33" rx="5" ry="12"/><path d="M250 33h24"/></g>` + t(284, 38, '203.0.113.1', 14, soft, 'font-weight="600"'); }
    if (d.kind === 'firewall') for (let i = 0; i < 9; i++) s += r(250 + i * 24, 14, 12, 38, '#7d848f', 'rx="4"');
    if (Os.isCisco(d)) s += con();
    for (const p of PORTS[d.kind]) {
      s += port(p, dark);
      if (p.row === null) s += t(p.x - 17, p.y + 4.5, p.tag, 12, ink, 'font-weight="700" text-anchor="end"');
      else s += `<text x="${p.x}" y="${p.row ? p.y + 17.5 : p.y - 11.5}" font-family="${M}" font-size="${d.kind === 'panel' ? 10 : 9}" font-weight="600" text-anchor="middle" fill="${ink}">${p.tag}</text>`;
    }
    return s;
  }
  return { svg, port };
})();
