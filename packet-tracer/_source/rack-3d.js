// The rack in 3D. One drawing unit is one centimetre here.
const View = (() => {
  const T = THREE, { W, U, H, LAMP, CON } = Rack, K = .01, BASE = .62, X = x => (x - W / 2) * K, Y = y => (H * U - y) * K + BASE, TOP = H * U * K + BASE;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms));
  const frame = () => new Promise(r => { const t = setTimeout(() => r(performance.now()), 60); requestAnimationFrame(x => { clearTimeout(t); r(x); }); });
  let box, on, S, L, ui = {}, ren, scene, cam, ctl, tip, down = null, moved = false, rub, mark, edge, slots, glow, dots, purple, ball, ring, framed = true, seen, lap, serial, near = null, trip = 0;
  const devs = new Map(), wires = new Map(), pics = {}, anims = new Set(), lamps = []; let live = [];
  const mat = (color, rough = .6, metal = .35, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...more });
  const cube = (w, h, d, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
  const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const tween = (ms, f) => new Promise(done => { const a = { t0: performance.now(), ms: calm ? 1 : ms, f, done }; anims.add(a); f(0); });
  const ease = k => 1 - (1 - k) ** 3;

  function init(el, handlers) {
    box = el; on = handlers;
    try { ren = new T.WebGLRenderer({ antialias: true }); } catch { box.innerHTML = '<p class="no3d">This browser cannot show 3D. <a href="rack-2d.html">Play the 2D version</a>, it has the same jobs.</p>'; return false; }
    ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    box.append(ren.domElement); ren.domElement.setAttribute('role', 'img'); ren.domElement.setAttribute('aria-label', 'Server rack in 3D. Every action is also in the details panel.');
    box.insertAdjacentHTML('beforeend', '<div class="cam"><button type="button" data-cam="home">Whole rack</button><button type="button" data-cam="in" aria-label="Zoom in">+</button><button type="button" data-cam="out" aria-label="Zoom out">&minus;</button></div><p class="how">Drag to look around, scroll to zoom</p><div id="tip" hidden></div>');
    tip = box.querySelector('#tip');
    scene = new T.Scene(); scene.background = new T.Color(0x04070a); scene.fog = new T.Fog(0x04070a, 17, 40);
    cam = new T.PerspectiveCamera(36, 1, .1, 90); cam.position.set(2.4, 4.8, 15);
    ctl = new OrbitControls(cam, ren.domElement); Object.assign(ctl, { enableDamping: !calm, dampingFactor: .12, minDistance: 2.4, maxDistance: 20, minPolarAngle: .75, maxPolarAngle: 1.72, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, zoomToCursor: true, rotateSpeed: .6 }); ctl.target.set(0, 3.95, 0); ctl.addEventListener('start', () => seen = cam.position.clone()); ctl.addEventListener('end', () => { if (seen && cam.position.distanceTo(seen) > .05) framed = false; });
    room(); rack(0); rack(-10.4, 1); rack(10.4, 2);
    glow = points(1.25); glow.material.depthTest = false; glow.renderOrder = 4; dots = points(.5); purple = points(2.1); scene.add(glow, dots, purple);
    rub = new T.Mesh(new T.BufferGeometry(), mat(0xffb020, .45, .05)); rub.visible = false; scene.add(rub);
    const hot = new T.MeshBasicMaterial({ color: 0xff8a45, toneMapped: false, depthTest: false, transparent: true }), hole = (w, h, t) => { const s = new T.Shape([[-w, -h], [w, -h], [w, h], [-w, h]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path([[t - w, t - h], [t - w, h - t], [w - t, h - t], [w - t, t - h]].map(p => new T.Vector2(...p)))); return new T.ShapeGeometry(s); };
    mark = new T.Mesh(hole(.17, .125, .028), hot); mark.renderOrder = 5; mark.visible = false; scene.add(mark);
    edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0xff8a45, toneMapped: false })); edge.visible = false; scene.add(edge);
    slots = Array.from({ length: H }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(W * K - .5, U * K - .08), new T.MeshBasicMaterial({ color: 0xff8a45, transparent: true, opacity: .2, depthWrite: false })); m.position.set(0, BASE + (i + .5) * U * K, .02); m.visible = false; scene.add(m); return m; });
    ball = new T.Group(); ball.add(new T.Mesh(new T.SphereGeometry(.105, 20, 14), new T.MeshBasicMaterial({ color: 0xffa060, toneMapped: false })), new T.Sprite(new T.SpriteMaterial({ map: halo(), color: 0xff7a2e, blending: T.AdditiveBlending, depthWrite: false, transparent: true }))); ball.children[1].scale.setScalar(1.1); ball.visible = false; scene.add(ball);
    ring = new T.Mesh(new T.RingGeometry(.2, .27, 40), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, depthTest: false })); ring.renderOrder = 6; ring.visible = false; scene.add(ring);
    lap = laptop(); pointer(); new ResizeObserver(fit).observe(box); fit(); requestAnimationFrame(loop); return true;
  }
  function fit() { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (framed) near ? focus(near, 0) : home(0); }
  let haloT; const halo = () => haloT ||= paint(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.22, 'rgba(255,255,255,.55)'); g.addColorStop(.55, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const points = size => { const p = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({ size, map: halo(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); p.frustumCulled = false; return p; };
  const setPoints = (p, list) => { p.geometry.setAttribute('position', new T.Float32BufferAttribute(list.flatMap(q => q.v.toArray()), 3)); p.geometry.setAttribute('color', new T.Float32BufferAttribute(list.flatMap(q => q.c.toArray()), 3)); };

  // ---- the room and the empty racks
  function room() {
    scene.add(new T.HemisphereLight(0xb9d2ea, 0x15181d, 1.15));
    const key = new T.SpotLight(0xfff1de, 370, 40, .62, .55, 1.9); key.position.set(4.5, 11, 13); key.target.position.set(0, 3.6, 0); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.camera.near = 5; key.shadow.camera.far = 30; scene.add(key, key.target);
    const cool = new T.PointLight(0x5b8cff, 60, 24, 1.8); cool.position.set(-8, 6, 7); scene.add(cool);
    const floor = paint(512, 512, c => { c.fillStyle = '#2a3036'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.045)`; c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } c.strokeStyle = '#0d1013'; c.lineWidth = 7; c.strokeRect(0, 0, 512, 512); c.strokeStyle = '#4a525b'; c.lineWidth = 1.5; c.strokeRect(5, 5, 502, 502); });
    floor.wrapS = floor.wrapT = T.RepeatWrapping; floor.repeat.set(16, 16);
    const f = new T.Mesh(new T.PlaneGeometry(64, 64), mat(0xffffff, .38, .25, { map: floor })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
    scene.add(cube(64, 16, .2, mat(0x141a20, .9, 0), 0, 8, -13));
    const steel = mat(0x59626d, .45, .6), tray = [cube(40, .22, .07, steel, 0, 9.3, -1.2), cube(40, .22, .07, steel, 0, 9.3, -2.6)]; for (let i = 0; i < 27; i++) tray.push(cube(.07, .07, 1.4, steel, -19.5 + i * 1.5, 9.22, -1.9)); scene.add(...tray);
    [0xffb020, 0xffb020, 0x4c8dff, 0x35d6dd, 0xffb020, 0xff453a].forEach((c, i) => { const g = new T.CylinderGeometry(.055, .055, 40, 8); g.rotateZ(Math.PI / 2); const m = new T.Mesh(g, mat(c, .5, .05)); m.position.set(0, 9.32 + (i % 2) * .1, -1.5 - i * .15); scene.add(m); });
  }
  const steelDark = () => steelDark.m ||= mat(0x2f353d, .5, .55), steelMid = () => steelMid.m ||= mat(0x5a626d, .48, .5);
  function rack(x, demo) {
    const g = new T.Group(), d = steelDark(), m = steelMid(), h = TOP + .32; g.position.x = x;
    g.add(cube(.1, h, 9, d, -4.86, h / 2, -4.2), cube(.1, h, 9, d, 4.86, h / 2, -4.2), cube(9.82, .16, 9, d, 0, h, -4.2), cube(9.72, BASE - .04, 8.8, d, 0, (BASE - .04) / 2, -4.2), cube(9.6, h, .06, mat(0x07090b, 1, 0), 0, h / 2, -8.6));
    for (const s of [-1, 1]) {
      g.add(cube(.98, H * U * K, .16, m, s * 4.31, BASE + H * U * K / 2, -.12), cube(.26, H * U * K, .05, mat(0x8b939e, .4, .6), s * 3.67, BASE + H * U * K / 2, -.05), cube(.98, .5, .012, mat(0x2f6cff, .5, .1, { emissive: 0x1c4fd8, emissiveIntensity: .55 }), s * 4.31, 2.3, -.03));
      for (let i = 0; i < 4; i++) { const y = BASE + (.9 + i * 2.7) * U * K; g.add(cube(.5, .05, .05, d, s * 4.22, y, .82), cube(.05, .05, .86, d, s * 3.98, y, .4), cube(.05, .05, .86, d, s * 4.46, y, .4)); }
      const n = new T.Mesh(new T.PlaneGeometry(.26, H * U * K), new T.MeshBasicMaterial({ transparent: true, map: paint(52, 1320, c => { c.font = '600 30px Consolas,monospace'; c.textAlign = 'center'; c.fillStyle = '#c3cad4'; for (let u = 1; u <= H; u++) c.fillText(u, 26, (H - u) * 132 + 76); }) })); n.position.set(s * 4.64, BASE + H * U * K / 2, -.02); g.add(n);
    }
    const holes = new T.InstancedMesh(new T.BoxGeometry(.085, .085, .02), new T.MeshBasicMaterial({ color: 0x07090b }), H * 6), o = new T.Object3D(); let k = 0;
    for (let u = 0; u < H * 3; u++) for (const s of [-1, 1]) { o.position.set(s * 3.67, BASE + (u + .5) * U * K / 3, -.02); o.updateMatrix(); holes.setMatrixAt(k++, o.matrix); } g.add(holes);
    scene.add(g);
    if (!demo) return;
    // The neighbours are full of running devices, for the mood only.
    const kinds = demo === 1 ? ['switch', 'panel', 'switch', 'panel', 'server', 'server', 'server', 'server'] : ['panel', 'switch', 'server', 'server', 'server', 'switch', 'panel', 'server'], pts = [];
    kinds.forEach((kind, i) => { const u = 10 - i, q = face('', { kind, u, on: true }); q.position.set(0, BASE + (u - .5) * U * K, 0); g.add(q); if (kind !== 'panel') pts.push({ v: new T.Vector3(x + X(34), BASE + (u - .5) * U * K, .2), c: new T.Color(0x7a35d0) }); Rack.PORTS[kind].forEach((p, j) => { if ((j * 7 + i * 3) % 5 < 3 && kind !== 'server') pts.push({ v: new T.Vector3(x + X(p.x + 10), BASE + (u - .5) * U * K + (33 - p.y) * K, .14), c: new T.Color(kind === 'panel' ? 0x331008 : j % 4 ? 0x2c6a14 : 0x6a1208), s: .3 }); }); });
    const a = points(.34); setPoints(a, pts); scene.add(a);
  }

  // The laptop at the end of the console cable, on a small stand beside the rack.
  function laptop() {
    const g = new T.Group(), m = mat(0x8c95a2, .4, .6), scr = paint(512, 320, c => { c.fillStyle = '#04100d'; c.fillRect(0, 0, 512, 320); c.font = '600 34px Consolas,monospace'; c.fillStyle = '#a4ff5c'; ['Switch>enable', 'Switch#configure', 'Switch(config)#_'].forEach((t, i) => c.fillText(t, 26, 62 + i * 52)); c.fillStyle = '#2f6b52'; for (let i = 0; i < 4; i++) c.fillRect(26, 206 + i * 26, 300 - i * 46, 9); });
    const lid = new T.Group(); lid.add(cube(1.5, .96, .05, m, 0, .48, 0)); const s = new T.Mesh(new T.PlaneGeometry(1.38, .84), new T.MeshBasicMaterial({ map: scr, toneMapped: false })); s.position.set(0, .49, .03); lid.add(s); lid.position.set(0, .05, -.45); lid.rotation.x = -.28;
    g.add(cube(1.5, .07, .95, m, 0, 0, 0), cube(1.3, .01, .5, mat(0x1b1f24, .7, .1), 0, .04, -.1), lid, cube(1.9, .06, 1.3, steelDark(), 0, -.07, 0), g.pole = cube(.12, 1, .12, steelMid()), g.foot = cube(1.3, .06, 1, steelDark())); g.position.set(6, 2.68, .95); g.rotation.y = -.42; g.visible = false; scene.add(g); return g;
  }
  function plugLaptop(id) { // draws the light blue cable, or puts the laptop away
    if (serial) { scene.remove(serial); serial.traverse(o => o.geometry?.dispose()); serial = null; } const d = id && S.devs[id]; lap.visible = !!d?.u; if (!lap.visible) return;
    const y = BASE + (d.u - 1) * U * K + unitH(d) / 2 + (U / 2 - CON.y) * K, q = T.MathUtils.clamp(y - .75, 1.1, 5.2), x = X(CON.x), m = mat(0x8fd8ff, .45, .02), v = (...p) => new T.Vector3(...p), cv = new T.CatmullRomCurve3([v(x, y, .1), v(x, y, .5), v(x + .5, y - .12, .78), v(4.8, y - .3, .9), v(5.2, (y + q) / 2 - .2, .95), v(5.32, q - .06, .97), v(5.46, q + .02, 1.02)], false, 'centripetal');
    lap.position.y = q; lap.pole.scale.y = q - .13; lap.pole.position.y = -.1 - (q - .13) / 2; lap.foot.position.y = .03 - q; // the stand is as high as the device needs
    serial = new T.Group(); const t = new T.Mesh(new T.TubeGeometry(cv, 120, .04, 8), m); t.castShadow = true; serial.add(t, cube(.17, .13, .26, m, x, y, .2)); scene.add(serial);
  }

  // ---- devices
  const unitH = d => Rack.size(d) * U * K;
  function picture(id, d) {
    const key = `${id}|${d.kind}|${d.on}`; if (pics[key]) return pics[key];
    const z = 3, w = W * z, h = Rack.size(d) * U * z, img = new Image(); let ctx; const t = paint(w, h, c => { ctx = c; c.fillStyle = '#4a5059'; c.fillRect(0, 0, w, h); });
    img.onload = () => { ctx.drawImage(img, 0, 0, w, h); t.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${h / z}">${Face.svg(id || ' ', d)}</svg>`);
    return pics[key] = t;
  }
  function face(id, d) {
    const t = picture(id, d), side = mat(0x3a4048, .5, .5), front = mat(0xffffff, .5, .15, { map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .1 }), m = new T.Mesh(new T.BoxGeometry(W * K, unitH(d) - .025, .06), [side, side, side, side, front, side]); m.position.z = .03; m.castShadow = m.receiveShadow = true; return m;
  }
  const bezel = f => { const w = f ? .19 : .13, h = f ? .08 : .09, t = .026, s = new T.Shape([[-w, -h], [w, -h], [w, h], [-w, h]].map(p => new T.Vector2(...p))); s.holes.push(new T.Path([[t - w, t - h], [t - w, h - t], [w - t, h - t], [w - t, t - h]].map(p => new T.Vector2(...p)))); return new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }); };
  function build(id, d) {
    const g = new T.Group(), h = unitH(d), deep = { isp: 1.6, router: 3, firewall: 3.6, core: 4.6, switch: 3.8, panel: .5, manager: .25, server: 7.2, ups: 6.6 }[d.kind], ps = Rack.PORTS[d.kind], o = new T.Object3D(); g.position.y = BASE + (d.u - 1) * U * K + h / 2;
    g.add(face(id, d), cube(7.1, h - .05, deep, mat(0x2b3037, .55, .5), 0, 0, -deep / 2));
    for (const f of [false, true]) { const list = ps.filter(p => p.fibre === f); if (!list.length) continue; const m = new T.InstancedMesh(bezel(f), mat(d.kind === 'panel' || d.kind === 'server' ? 0x646b76 : 0xe3e7ec, .4, .4), list.length); list.forEach((p, i) => { o.position.set(X(p.x), h / 2 - p.y * K, .06); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); g.add(m); }
    if (Os.isCisco(d)) g.add(new T.Mesh(bezel(false), mat(0x59c2ff, .45, .1, { emissive: 0x1b6fa8, emissiveIntensity: .5 }))), g.children.at(-1).position.set(X(CON.x), h / 2 - CON.y * K, .06);
    if (d.kind === 'manager') for (let i = 0; i < 7; i++) { const x = X(68 + i * 104), m = steelMid(), r = [[.22, .06], [-.22, .06]]; for (const [y] of r) g.add(cube(.06, .05, .86, m, x, y, .46)); g.add(cube(.06, .49, .05, m, x, 0, .88)); }
    if (Rack.KIND[d.kind].power) { const b = new T.Mesh(new T.CylinderGeometry(.115, .125, .05, 28), mat(d.on ? 0x3a1f5c : 0x1a1c21, .4, .3, { emissive: d.on ? 0x9a3dff : 0, emissiveIntensity: .7 })); b.rotation.x = Math.PI / 2; b.position.set(X(59), 0, .075); const c = new T.Mesh(new T.TorusGeometry(.05, .011, 8, 24, 4.9), new T.MeshBasicMaterial({ color: d.on ? 0xead2ff : 0x9aa1ab })); c.position.set(X(59), 0, .104); c.rotation.z = 2.27; g.add(b, c, cube(.022, .06, .012, c.material, X(59), .04, .104)); }
    if (d.kind === 'server') for (let i = 0; i < 4; i++) g.add(cube(.4, .035, .05, steelMid(), X(216 + i * 76 + 28), -.02, .085));
    return g;
  }
  const free = g => g.traverse(o => { o.geometry?.dispose(); });
  const portV = (r, z = .1) => { const p = Rack.pos(S, r); return new T.Vector3(X(p.x), Y(p.y), z); };

  // ---- cables
  function curve(path, i) {
    const z = .47 + (i % 5) * .08, p = Rack.bend(path, 15), a = p[0], b = p.at(-1), v = (q, z) => new T.Vector3(X(q[0]), Y(q[1]), z), all = [v(a, .1), v(a, z * .7), ...p.slice(1, -1).map(q => v(q, z)), v(b, z * .7), v(b, .1)];
    return new T.CatmullRomCurve3(all.filter((q, i) => !i || q.distanceTo(all[i - 1]) > .012), false, 'centripetal');
  }
  function wire(c, path, i, col) {
    const g = new T.Group(), cv = curve(path, i), tube = new T.Mesh(new T.TubeGeometry(cv, 170, c.t === 'fibre' ? .034 : .044, 9), mat(col, .42, .02)); tube.castShadow = true; g.add(tube);
    for (const r of [c.a, c.b]) { const p = portV(r, 0), f = c.t === 'fibre'; g.add(cube(f ? .27 : .165, f ? .1 : .115, .24, mat(f ? 0x2b3037 : 0xdfe8f2, .25, .05, { transparent: !f, opacity: f ? 1 : .8 }), p.x, p.y, .17), cube(f ? .2 : .13, f ? .085 : .1, .17, mat(col, .5, .02), p.x, p.y, .33)); }
    return { g, cv, tube };
  }

  function draw(state, u) {
    S = state; ui = u || ui; L = Rack.look(S); tip.hidden = true;
    for (const [id, x] of devs) if (!S.devs[id]?.u) { devs.delete(id); scene.remove(x.g); free(x.g); }
    for (const [id, d] of Object.entries(S.devs)) if (d.u) {
      const key = `${id}|${d.kind}|${d.u}|${d.on}`, old = devs.get(id); if (old?.key === key) continue;
      if (old) { scene.remove(old.g); free(old.g); }
      const g = build(id, d); scene.add(g); devs.set(id, { key, g });
      if (!old && !ui.first) tween(520, k => g.position.z = (1 - ease(k)) * 3.4); // slides in from the front
    }
    const paths = Rack.routes(S), seen = new Set();
    S.cables.forEach((c, i) => {
      const col = Rack.color(S, c), id = `${c.a}>${c.b}`, key = JSON.stringify([paths[i], col, c.t, i % 5]), old = wires.get(id); seen.add(id);
      if (old?.key === key) { old.i = i; return; }
      if (old) { scene.remove(old.g); free(old.g); }
      const w = { ...wire(c, paths[i], i, col), key, i, c }; scene.add(w.g); wires.set(id, w);
      if (!old && !ui.first) { const n = w.tube.geometry.index.count; tween(420, k => w.tube.geometry.setDrawRange(0, Math.ceil(n * ease(k) / 3) * 3)); }
    });
    for (const [id, w] of wires) if (!seen.has(id)) { wires.delete(id); scene.remove(w.g); free(w.g); }
    const me = ui.sel?.port ? Rack.cableAt(S, ui.sel.port) : -1; for (const w of wires.values()) { w.tube.material.emissive.set(w.i === me ? w.tube.material.color : 0); w.tube.material.emissiveIntensity = .75; }
    // lights
    lamps.length = 0; const pp = [];
    for (const [id, d] of Object.entries(S.devs)) if (d.u) {
      const y0 = Rack.top(d) * U; if (d.on) pp.push({ v: new T.Vector3(X(34), Y(y0 + Rack.size(d) * U / 2), .16), c: new T.Color(0x7d33e0) });
      for (const p of Rack.PORTS[d.kind]) { const k = Rack.lamp(S, L, id + ':' + p.id); if (k !== 'off') lamps.push({ k, v: new T.Vector3(X(p.x + (p.fibre ? 16 : 10.5)), Y(y0 + p.y + (p.row ? 7 : -7)), .15), base: new T.Color(k === 'free' ? '#a01c14' : k === 'up' ? '#7dff2e' : LAMP[k]).multiplyScalar(k === 'free' ? .4 : 1), c: new T.Color(), n: lamps.length }); }
    }
    shine(0); setPoints(purple, pp);
    // what is selected
    const r = ui.arm || ui.sel?.port, there = r && S.devs[Rack.split(r)[0]]?.u; mark.visible = !!there; if (there) { mark.position.copy(portV(r, .13)); mark.scale.x = Rack.portOf(S, r).fibre ? 1.4 : 1; }
    const d = ui.sel?.dev && S.devs[ui.sel.dev]; edge.visible = !!d?.u; if (edge.visible) { edge.scale.set(W * K + .03, unitH(d), .14); edge.position.set(0, BASE + (d.u - 1) * U * K + unitH(d) / 2, .06); }
    slots.forEach((m, i) => { m.visible = !!ui.hold && !Object.values(S.devs).some(x => x.u && i + 1 >= x.u && i + 1 < x.u + Rack.size(x)); m.material.opacity = .2; });
    if (!ui.arm) rub.visible = false; ren.domElement.style.cursor = ''; plugLaptop(ui.con);
  }
  function shine(t) {
    for (const q of lamps) { let f = 1; if (!calm && q.k === 'up') f = Math.sin(t * .011 + q.n * 1.7) + Math.sin(t * .0037 + q.n * 2.9) > -.75 ? 1 : .3; if (!calm && q.k === 'storm') f = Math.floor(t / 400) % 2 ? 1 : .12; q.c.copy(q.base).multiplyScalar(f); }
    if (t === 0) { live = lamps.filter(q => q.k !== 'free'); setPoints(glow, live); setPoints(dots, lamps); } else { const a = glow.geometry.attributes.color; live.forEach((q, i) => a.setXYZ(i, q.c.r, q.c.g, q.c.b)); a.needsUpdate = true; }
  }

  // ---- mouse and touch: the nearest port on the screen wins, so small ports are easy to hit
  const ray = new T.Raycaster(), front = new T.Plane(new T.Vector3(0, 0, 1), -.06), v2 = new T.Vector2(), v3 = new T.Vector3();
  const toScreen = v => { const r = ren.domElement.getBoundingClientRect(); v3.copy(v).project(cam); return [r.left + (v3.x + 1) / 2 * r.width, r.top + (1 - v3.y) / 2 * r.height]; };
  function aim(ev, z = .06) { const r = ren.domElement.getBoundingClientRect(); v2.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(v2, cam); front.constant = -z; return ray.ray.intersectPlane(front, new T.Vector3()); }
  function pick(ev) {
    const p = aim(ev); if (!p) return null; const x = p.x / K + W / 2, y = H * U - (p.y - BASE) / K; if (x < 0 || x > W || y < 0 || y > H * U) return null;
    const u = H - Math.floor(y / U), id = Object.keys(S.devs).find(k => { const d = S.devs[k]; return d.u && u >= d.u && u < d.u + Rack.size(d); });
    if (!id) return { slot: u };
    const d = S.devs[id], near = ev.pointerType === 'touch' ? 24 : 15; let best = null, min = near;
    const tryAt = (v, r) => { const [a, b] = toScreen(v), q = Math.hypot(a - ev.clientX, b - ev.clientY); if (q < min) { min = q; best = r; } };
    for (const q of Rack.PORTS[d.kind]) tryAt(portV(id + ':' + q.id), { port: id + ':' + q.id });
    if (Os.isCisco(d)) tryAt(new T.Vector3(X(CON.x), BASE + (d.u - 1) * U * K + unitH(d) - CON.y * K, .1), { con: id });
    if (Rack.KIND[d.kind].power) { min = Math.max(min, 16); tryAt(new T.Vector3(X(59), BASE + (d.u - 1) * U * K + unitH(d) / 2, .1), { power: id }); }
    return best || { device: id };
  }
  function pointer() {
    const c = ren.domElement, call = q => !q ? on.empty() : q.port ? on.port(q.port) : q.con ? on.console(q.con) : q.power ? on.power(q.power) : q.slot ? on.slot(q.slot) : on.device(q.device);
    // First in line, so that dragging a cable does not turn the camera.
    c.addEventListener('pointerdown', ev => { if (!S || ui.busy) return; moved = false; const q = ev.button === 0 ? pick(ev) : null; down = { x: ev.clientX, y: ev.clientY, q, cable: ev.pointerType === 'mouse' && q?.port && !ui.arm && Rack.cableAt(S, q.port) < 0 ? q.port : null }; ctl.enabled = !down.cable; }, true);
    c.addEventListener('pointermove', ev => {
      if (!S) return; if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 6) moved = true;
      const start = ui.arm || (moved && down?.cable); if (start) string(start, ev);
      if (down && moved && !down.cable || ev.pointerType !== 'mouse' || ui.busy) { tip.hidden = true; return; }
      const q = pick(ev), t = q?.port ? Rack.cap(Rack.refName(q.port)) : q?.con ? `Console port: open the terminal of ${Rack.the(q.con)}` : q?.power ? `Turn ${S.devs[q.power].on ? 'off' : 'on'} ${Rack.the(q.power)}` : q?.device || (q?.slot && ui.hold ? 'Put it in unit ' + (Rack.spot(S, ui.hold, q.slot) || q.slot) : ''), b = box.getBoundingClientRect();
      tip.hidden = !t; tip.textContent = t; tip.style.left = Math.min(ev.clientX - b.left, b.width - (q?.con ? 330 : 190)) + 'px'; tip.style.top = Math.max(ev.clientY - b.top, 40) + 'px'; c.style.cursor = q && (!q.slot || ui.hold) ? 'pointer' : '';
      if (ui.hold) { const at = q?.slot && Rack.spot(S, ui.hold, q.slot), n = Rack.size(S.devs[ui.hold]); slots.forEach((m, i) => m.material.opacity = at && i + 1 >= at && i + 1 < at + n ? .55 : .2); }
    });
    const up = ev => { ctl.enabled = true; const d = down; down = null; if (!d || !S || ui.busy || ev.type === 'pointercancel' || ev.button !== 0) return; if (!moved) return call(d.q); if (d.cable) { const q = pick(ev); rub.visible = false; if (q?.port && q.port !== d.cable) { on.port(d.cable); on.port(q.port); } } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', () => tip.hidden = true);
    c.addEventListener('dblclick', ev => { const q = pick(ev); if (q?.device) focus(q.device); });
    box.addEventListener('click', ev => { const k = ev.target.closest('[data-cam]')?.dataset.cam; if (k === 'home') { near = null; home(); } else if (k) { framed = false; const d = cam.position.clone().sub(ctl.target), l = T.MathUtils.clamp(d.length() * (k === 'in' ? .72 : 1.38), ctl.minDistance, ctl.maxDistance); fly(ctl.target.clone().add(d.setLength(l)), ctl.target.clone(), 260); } });
  }
  function string(ref, ev) { const a = portV(ref, .12), b = aim(ev, .5); if (!b) return; const m = a.clone().lerp(b, .5); m.y -= .35; m.z = .85; rub.geometry.dispose(); rub.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([a, new T.Vector3(a.x, a.y, .5), m, b]), 40, .044, 8); rub.material.color.set(ui.kind === 'fibre' ? Rack.COLOR.fibre : '#ffb020'); rub.visible = true; }

  // ---- camera
  function fly(pos, target, ms = 650) { const p = cam.position.clone(), t = ctl.target.clone(); return tween(ms, k => { const e = ease(k); cam.position.lerpVectors(p, pos, e); ctl.target.lerpVectors(t, target, e); }); }
  function home(ms) { framed = true; const f = Math.tan(cam.fov * Math.PI / 360), d = Math.min(ctl.maxDistance, Math.max((TOP + .7) / 2 / f, 10.1 / 2 / (f * cam.aspect)) + .6), t = new T.Vector3(0, TOP / 2 + .12, 0); return fly(new T.Vector3(d * .13, t.y + d * .05, d * .985), t, ms); }
  function focus(id, ms) { near = id && S.devs[id]?.u ? id : null; if (!near) { home(ms); return; } framed = true; const d = S.devs[id], y = BASE + (d.u - 1) * U * K + unitH(d) / 2, f = Math.tan(cam.fov * Math.PI / 360), c = ui.con === id && cam.aspect > 1.8, x = c ? 1.35 : 0, z = Math.max(3.4, (c ? 6.4 : 4) / (f * cam.aspect)); fly(new T.Vector3(x + .3, y + .5, Math.min(z, ctl.maxDistance)), new T.Vector3(x, y - (c ? .15 : 0), 0), ms); }
  function loop(t) {
    requestAnimationFrame(loop); if (!box.clientWidth || !S) return;
    for (const a of [...anims]) { const k = Math.min(1, (performance.now() - a.t0) / a.ms); a.f(k); if (k === 1) { anims.delete(a); a.done(); } }
    ctl.target.set(T.MathUtils.clamp(ctl.target.x, -4.5, 4.5), T.MathUtils.clamp(ctl.target.y, .6, TOP), T.MathUtils.clamp(ctl.target.z, -1, .5)); ctl.update();
    if (ui.arm && !calm) mark.scale.y = 1 + Math.sin(t * .008) * .14; else mark.scale.y = 1;
    shine(t); ren.render(scene, cam);
  }

  async function travel(hops, good) {
    const me = ++trip, go = () => S === alive && me === trip; if (!hops.length) return wait(150); let at = null; const list = [...wires.values()], alive = S; ring.visible = false; ball.visible = true;
    const run = async (f, ms) => { const t0 = performance.now(); let k; do { k = Math.min(1, (performance.now() - t0) / ms); ball.position.copy(f(k)); await frame(); } while (k < 1 && go()); at = f(1); };
    for (const h of hops) { const w = list.find(w => w.i === h.i); if (!w || !go()) break; const pt = k => w.cv.getPointAt(h.fwd ? k : 1 - k); if (at) { const a = at, b = pt(0); await run(k => a.clone().lerp(b, k), calm ? 1 : 110); } await run(pt, calm ? 1 : Math.min(760, 260 + w.cv.getLength() * 62)); }
    if (me !== trip) return; ball.visible = false; if (!at) return; ring.position.copy(at); ring.position.z = .5; ring.material.color.set(good ? 0xa4ff5c : 0xff5a4d); ring.visible = true; ring.lookAt(cam.position);
    for (let k = 0; k <= 8; k += calm ? 8 : 1) { ring.scale.setScalar(.8 + k * .16); await wait(22); if (me !== trip) return; } await wait(160); if (me === trip) ring.visible = false;
  }
  // Where something is on the screen: a port, {power}, {device} or {slot}.
  const at = q => { if (typeof q === 'string') return toScreen(portV(q)); const id = q.power || q.device || q.con, d = S.devs[id]; return toScreen(q.slot ? new T.Vector3(1.2, BASE + (q.slot - .5) * U * K, .06) : new T.Vector3(X(q.power ? 59 : q.con ? CON.x : 130), BASE + (d.u - 1) * U * K + unitH(d) / 2, .1)); };
  return { name: '3D', init, draw, travel, focus, at, info: () => ren.info };
})();
