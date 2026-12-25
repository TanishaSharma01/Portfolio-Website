// The animals. No drawing here: this file moves things and writes triangles.
(function (root) {
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const wrap = a => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
const rnd = (a, b) => a + Math.random() * (b - a);

function Life(cfg, shoreB64, pads, beds = []) {
  const bin = atob(shoreB64), GW = 160, GH = 90;
  const grid = new Float32Array(GW * GH);
  for (let i = 0; i < grid.length; i++) grid[i] = (bin.charCodeAt(i) - 128) / 127 * 4;
  // distance to the bank in world units, positive in the water
  const shore = (x, y) => {
    const gx = clamp(x * 10 - .5, 0, GW - 1.001), gy = clamp(y * 10 - .5, 0, GH - 1.001), i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * GW + i;
    const past = Math.max(0, -x, x - 16) + Math.max(0, -y, y - 9); // open water runs off the picture: make it shallower there so koi turn back
    return (grid[k] * (1 - u) + grid[k + 1] * u) * (1 - v) + (grid[k + GW] * (1 - u) + grid[k + GW + 1] * u) * v - past;
  };
  const L = { koi: [], ducks: [], crumbs: [], petals: [], flies: [], size: 1, drops: [], view: { x: 8, y: 4.5 }, shore, t: 0, petalsOn: cfg.petals !== false, bloomOn: !!cfg.bloom, bloom: cfg.bloom ? 1 : 0, calm: false };
  // every blossom: where it sits, how big it gets, which picture, and its turn in the wave (outer edge first)
  const BLOOM = 1.35, WAVE = .5;
  const flowers = beds.map(([x, y, s, look, from], i) => { const h = (i * .618034) % 1, edge = clamp(Math.min(x - .9, 15.1 - x, y, 9 - y) / 1.9, 0, 1); return { x, y, s, look, from, h, wait: WAVE * (.6 * edge + .4 * h) }; });
  const cursor = L.cursor = { x: -9, y: -9, vx: 0, vy: 0, on: false };
  const drop = (x, y, r, s) => { if (L.drops.length < 64) L.drops.push(x, y, r, s); };
  L.drop = drop;
  const inView = m => ({ x0: Math.max(0, 8 - L.view.x) + m, x1: Math.min(16, 8 + L.view.x) - m, y0: Math.max(0, 4.5 - L.view.y) + m, y1: Math.min(9, 4.5 + L.view.y) - m });
  function spot(m) {
    const b = inView(.4);
    for (let i = 0; i < 300; i++) { const x = rnd(b.x0, b.x1), y = rnd(b.y0, b.y1); if (shore(x, y) > m) return [x, y]; }
    return [8, 4.5];
  }
  // ducks choose resting places clear of the words in the middle
  const rest = () => { let s; for (let i = 0; i < 40; i++) { s = spot(.85); if (L.view.x < 4 ? Math.abs(s[1] - 4.5) > 1.7 : Math.abs(s[0] - 8) > 3 || Math.abs(s[1] - 4.5) > 1.75) break; } return s; };
  L.resize = (hw, hh) => { L.view.x = hw; L.view.y = hh; L.size = clamp(.62 + .38 * hw / 7, .7, 1); };

  // loose petals shaken free by the opening flowers settle on the water just off the bank, never over the name
  const nearName = (x, y) => Math.abs(x - 8) < 2.5 && Math.abs(y - 4.5) < 1.25;
  let seed = 11; const roll = (a, b) => { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); }; // its own dice, so blooming never nudges the animals
  const shed = p => { for (let i = 0; i < 60; i++) { const f = flowers[roll(0, flowers.length) | 0]; if (!f) return; const a = roll(0, TAU), d = roll(.3, 1.1), x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d; if (shore(x, y) > .1 && !nearName(x, y)) { p.x = x; p.y = y; return; } } };

  L.populate = () => {
    L.koi = []; L.ducks = [];
    const small = clamp(L.view.x / 6, .5, 1), n = Math.round((cfg.koi ?? 18) * clamp(small + .1, .6, 1));
    for (let i = 0; i < n; i++) {
      const [x, y] = spot(.7);
      L.koi.push({ x, y, a: rnd(0, TAU), turn: 0, v: rnd(.35, .6), cruise: rnd(.34, .62), len: rnd(1.0, 1.55), ph: rnd(0, TAU), seed: rnd(0, 99), look: i % 8, depth: rnd(.45, 1), hungry: i % 2 === 0, food: null, scare: 0 });
    }
    L.koi.sort((a, b) => a.depth - b.depth);
    for (let i = 0; i < (cfg.ducks ?? 2); i++) {
      const [x, y] = rest();
      L.ducks.push({ x, y, a: rnd(0, TAU), v: .2, look: i % 2, head: 0, goal: rest(), wait: 0, ph: rnd(0, TAU), wake: 0, food: null, dip: 0 });
    }
    L.petals = [];
    for (let i = 0; i < 26; i++) { const [x, y] = spot(.15); L.petals.push({ x, y, a: rnd(0, TAU), s: rnd(.06, .1), spin: rnd(-.25, .25), ph: rnd(0, 99), fade: 0 }); }
    L.shed = [];
    L.flies = [];
    for (let i = 0; i < 26; i++) L.flies.push({ x: rnd(0, 16), y: rnd(0, 9), ph: rnd(0, 99), s: rnd(.13, .24) });
  };

  L.feed = (x, y) => {
    if (shore(x, y) < .12) return false;
    for (let i = 0; i < 7; i++) {
      const a = rnd(0, TAU), d = i ? rnd(.12, .55) : 0, cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
      if (shore(cx, cy) > .1) L.crumbs.push({ x: cx, y: cy, s: rnd(.045, .075), a, age: -i * .045, wet: false });
    }
    if (L.crumbs.length > 60) L.crumbs.splice(0, L.crumbs.length - 60);
    return true;
  };
  const nearest = (x, y, max) => {
    let best = null, bd = max * max;
    for (const c of L.crumbs) { if (c.age < 0) continue; const d = (c.x - x) ** 2 + (c.y - y) ** 2; if (d < bd) { bd = d; best = c; } }
    return best;
  };
  const eat = c => { const i = L.crumbs.indexOf(c); if (i >= 0) L.crumbs.splice(i, 1); drop(c.x, c.y, .22, .16); };
  // push away from banks and the edge of the window; returns a steering vector
  function bank(x, y, room, m) {
    let fx = 0, fy = 0; const d = shore(x, y);
    if (d < room) { const e = .15, gx = shore(x + e, y) - shore(x - e, y), gy = shore(x, y + e) - shore(x, y - e), l = Math.hypot(gx, gy) || 1, k = (room - d) / room; fx += gx / l * k * 3; fy += gy / l * k * 3; }
    const b = inView(m);
    if (x < b.x0) fx += (b.x0 - x) * 2.5; if (x > b.x1) fx -= (x - b.x1) * 2.5;
    if (y < b.y0) fy += (b.y0 - y) * 2.5; if (y > b.y1) fy -= (y - b.y1) * 2.5;
    return [fx, fy];
  }

  L.step = dt => {
    L.t += dt; const t = L.t;
    const cs = Math.hypot(cursor.vx, cursor.vy);
    for (let i = L.crumbs.length - 1; i >= 0; i--) {
      const c = L.crumbs[i]; c.age += dt;
      if (!c.wet && c.age >= 0) { c.wet = true; drop(c.x, c.y, .2, .28); }
      if (c.age > 16) L.crumbs.splice(i, 1);
    }
    for (const f of L.koi) {
      let fx = Math.cos(f.a), fy = Math.sin(f.a), want = f.cruise * (.85 + .3 * Math.sin(t * .4 + f.seed));
      const w = Math.sin(t * .33 + f.seed * 7) + .7 * Math.sin(t * .71 + f.seed * 3);
      fx += -Math.sin(f.a) * w * .38; fy += Math.cos(f.a) * w * .38;
      for (const o of L.koi) {
        if (o === f) continue; const dx = f.x - o.x, dy = f.y - o.y, d2 = dx * dx + dy * dy, r = (f.len + o.len) * .36;
        if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2), k = (1 - d / r) * 1.5; fx += dx / d * k; fy += dy / d * k; }
      }
      const hx = f.x + Math.cos(f.a) * f.len * .45, hy = f.y + Math.sin(f.a) * f.len * .45;
      f.food = f.hungry && f.scare < .3 ? nearest(hx, hy, 7) : null;
      if (f.food) {
        const dx = f.food.x - hx, dy = f.food.y - hy, d = Math.hypot(dx, dy) || 1;
        fx = fx * .3 + dx / d * 2.4; fy = fy * .3 + dy / d * 2.4; want = clamp(.45 + d * .8, .5, 1.7);
        if (d < .13) eat(f.food);
      }
      f.rise = clamp((f.rise || 0) + (f.food ? dt : -dt * .5), 0, 1);
      const [bx, by] = bank(hx, hy, .85, .2); fx += bx; fy += by;
      if (cursor.on) {
        const dx = f.x - cursor.x, dy = f.y - cursor.y, d = Math.hypot(dx, dy) || 1, R = 1.05 + Math.min(cs * .12, .8);
        if (d < R && !(f.food && cs < 1.5)) { const k = 1 - d / R; f.scare = Math.max(f.scare, k * (.5 + Math.min(cs * .25, .7))); fx += dx / d * k * 5; fy += dy / d * k * 5; }
      }
      f.scare *= Math.exp(-dt * 1.3); want += f.scare * 2.4;
      const da = wrap(Math.atan2(fy, fx) - f.a), rate = clamp(da * 2.6, -1, 1) * (1.15 + f.scare * 3.4 + (f.food ? 1.3 : 0));
      f.turn += (rate - f.turn) * Math.min(1, dt * 5); f.a = wrap(f.a + f.turn * dt);
      f.v += (want - f.v) * Math.min(1, dt * (want > f.v ? 4 : 1.2));
      const nx = f.x + Math.cos(f.a) * f.v * dt, ny = f.y + Math.sin(f.a) * f.v * dt, now = shore(f.x, f.y), nxt = shore(nx, ny);
      if (nxt > .3 || nxt >= now) { f.x = nx; f.y = ny; } else { f.v *= .9; f.a = wrap(f.a + (f.turn >= 0 ? 1 : -1) * dt * 1.6); }
      f.ph += dt * (3.2 + f.v * 6.5);
      if (f.depth > .8 && Math.random() < dt * (.05 + f.scare)) drop(hx, hy, .2, .07);
    }
    for (const d of L.ducks) {
      d.food = nearest(d.x, d.y, 9);
      let gx = d.goal[0], gy = d.goal[1], want = .34;
      if (d.food) { gx = d.food.x; gy = d.food.y; want = .95; d.wait = 0; }
      const hx = d.x + Math.cos(d.a) * .62, hy = d.y + Math.sin(d.a) * .62;
      let dx = gx - hx, dy = gy - hy; const dist = Math.hypot(dx, dy) || 1;
      if (d.food) { if (dist < .24) { eat(d.food); d.dip = 1; } if (dist < .8) want = .4; }
      else if (dist < .7) { d.goal = rest(); d.wait = rnd(1, 4); }
      if (d.wait > 0) { d.wait -= dt; want = .05; }
      let fx = dx / dist, fy = dy / dist;
      const [bx, by] = bank(d.x + Math.cos(d.a) * .4, d.y + Math.sin(d.a) * .4, .75, .55); fx += bx * 1.2; fy += by * 1.2;
      for (const p of pads) { const px = d.x - p[0], py = d.y - p[1], q = Math.hypot(px, py) || 1, R = p[2] + .85; if (q < R) { const k = (1 - q / R) * 4; fx += px / q * k; fy += py / q * k; } }
      for (const o of L.ducks) { if (o === d) continue; const px = d.x - o.x, py = d.y - o.y, q = Math.hypot(px, py) || 1; if (q < 1.7) { const k = (1 - q / 1.7) * 4; fx += px / q * k; fy += py / q * k; } }
      const da = wrap(Math.atan2(fy, fx) - d.a);
      d.a = wrap(d.a + clamp(da * 1.5, -1, 1) * dt * (d.food ? 1.7 : .75) * (d.wait > 0 ? .25 : 1));
      want *= .35 + .65 * Math.max(0, Math.cos(da));
      d.v += (want - d.v) * Math.min(1, dt * 1.6);
      const push = d.v * (1 + .22 * Math.sin(d.ph)), nx = d.x + Math.cos(d.a) * push * dt, ny = d.y + Math.sin(d.a) * push * dt;
      const now = shore(d.x, d.y), nxt = shore(nx, ny);
      if (nxt > .6 || nxt >= now) { d.x = nx; d.y = ny; } else d.v *= .9;
      const look = d.wait > 0 ? Math.sin(t * .9 + d.ph) * .6 : clamp(wrap(Math.atan2(dy, dx) - d.a), -.8, .8);
      d.head += (look - d.head) * Math.min(1, dt * 3); d.dip = Math.max(0, d.dip - dt * 2.4);
      d.ph += dt * (2 + d.v * 7); d.wake += d.v * dt;
      if (d.wake > .085) {
        d.wake = 0; const s = Math.min(.13, d.v * .17), c = Math.cos(d.a), n = Math.sin(d.a);
        drop(d.x + c * .5, d.y + n * .5, .24, s); 
        drop(d.x - c * .34 - n * .24, d.y - n * .34 + c * .24, .2, -s * .7); drop(d.x - c * .34 + n * .24, d.y - n * .34 - c * .24, .2, -s * .7);
      }
    }
    for (const p of L.petals) {
      const sx = Math.sin(p.y * .9 + t * .13 + p.ph) * .035 + .03, sy = Math.cos(p.x * .8 - t * .11 + p.ph) * .035 + .006;
      p.x += sx * dt; p.y += sy * dt; p.a += p.spin * dt;
      const m = shore(p.x, p.y) > .05 && p.x < 16; p.fade = clamp(p.fade + (m && L.petalsOn ? dt : -dt) * .8, 0, 1);
      if (!m && p.fade <= 0) { [p.x, p.y] = spot(.3); }
    }
    L.bloom = clamp(L.bloom + (L.bloomOn ? dt : -dt * 1.5) / (L.calm ? .3 : BLOOM), 0, 1);
    if (L.bloomOn && !L.shed.length && flowers.length) for (let i = 0; i < 7; i++) { const p = { x: 0, y: 0, a: roll(0, TAU), s: roll(.06, .095), spin: roll(-.3, .3), ph: roll(0, 99), fade: 0 }; shed(p); L.shed.push(p); }
    if (L.bloomOn || L.bloom > 0) for (const p of L.shed) {
      p.x += (Math.sin(p.y * .9 + t * .13 + p.ph) * .035 + .02) * dt; p.y += (Math.cos(p.x * .8 - t * .11 + p.ph) * .035 + .004) * dt; p.a += p.spin * dt;
      const m = shore(p.x, p.y) > .05 && p.x < 16 && !nearName(p.x, p.y); p.fade = clamp(p.fade + (m && L.bloomOn && L.bloom > .45 ? dt : -dt * 1.4) * 1.3, 0, 1);
      if (!m && p.fade <= 0) shed(p);
    }
    for (const f of L.flies) { f.x += Math.sin(t * .5 + f.ph) * .16 * dt; f.y += Math.cos(t * .43 + f.ph * 1.7) * .16 * dt; }
  };

  // ---- triangles: x, y, u, v, kind, alpha
  const make = n => ({ a: new Float32Array(n * 6), n: 0 });
  const put = (b, x, y, u, v, k, al) => { const i = b.n * 6; if (i + 6 > b.a.length) return; b.a[i] = x; b.a[i + 1] = y; b.a[i + 2] = u; b.a[i + 3] = v; b.a[i + 4] = k; b.a[i + 5] = al; b.n++; };
  function quad(b, x, y, a, hw, hh, u0, v0, u1, v1, k, al) {
    const c = Math.cos(a), s = Math.sin(a), P = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    for (const [i, j] of P) put(b, x + i * hw * c - j * hh * s, y + i * hw * s + j * hh * c, i < 0 ? u0 : u1, j < 0 ? v0 : v1, k, al);
  }
  const SEG = 16, sx = new Float32Array(SEG + 1), sy = new Float32Array(SEG + 1), sa = new Float32Array(SEG + 1);
  function fish(b, f, k, ox, oy, al) {
    const len = f.len * L.size, step = len / SEG; let x = f.x + Math.cos(f.a) * len * .45 + ox, y = f.y + Math.sin(f.a) * len * .45 + oy;
    const amp = .16 + Math.min(f.v, 2) * .13;
    for (let i = 0; i <= SEG; i++) {
      const s = i / SEG, a = f.a - f.turn * s * .62 + Math.sin(f.ph - s * 4.4) * amp * (.12 + s * s * 1.7);
      sx[i] = x; sy[i] = y; sa[i] = a; x -= Math.cos(a) * step; y -= Math.sin(a) * step;
    }
    const w = len * .1875, cu = (f.look % 2) * .5, cv = (f.look >> 1) * .25;
    for (let i = 0; i < SEG; i++) {
      const u0 = cu + (1 - i / SEG) * .498 + .001, u1 = cu + (1 - (i + 1) / SEG) * .498 + .001, v0 = cv + .002, v1 = cv + .248;
      const ax = -Math.sin(sa[i]) * w, ay = Math.cos(sa[i]) * w, bx = -Math.sin(sa[i + 1]) * w, by = Math.cos(sa[i + 1]) * w;
      put(b, sx[i] - ax, sy[i] - ay, u0, v0, k, al); put(b, sx[i] + ax, sy[i] + ay, u0, v1, k, al); put(b, sx[i + 1] + bx, sy[i + 1] + by, u1, v1, k, al);
      put(b, sx[i] - ax, sy[i] - ay, u0, v0, k, al); put(b, sx[i + 1] + bx, sy[i + 1] + by, u1, v1, k, al); put(b, sx[i + 1] - bx, sy[i + 1] - by, u1, v0, k, al);
    }
  }
  const under = make(24000), over = make(4000), beds6 = make(flowers.length * 6), air = make(1200);
  function duck(b, d, k, ox, oy, al) {
    const bob = 1 + .012 * Math.sin(d.ph * .5 + 1), roll = Math.sin(d.ph) * .035 * Math.min(1, d.v * 3), a = d.a + roll, S = .82 * bob * L.size, v = d.look * .5;
    const c = Math.cos(a), s = Math.sin(a);
    const body = () => quad(b, d.x + ox, d.y + oy, a, S, S * 400 / 560, 0, v, .7, v + .5, k, al);
    const ha = a + d.head, nx = d.x + ox + c * S * .56, ny = d.y + oy + s * S * .56, hs = S * .60 * (1 - .12 * Math.sin(d.dip * Math.PI));
    const reach = hs * (.30 + .35 * Math.sin(d.dip * Math.PI));
    body(); quad(b, nx + Math.cos(ha) * reach, ny + Math.sin(ha) * reach, ha, hs, hs * 160 / 240, .7, v + .15, 1, v + .35, k, al);
  }
  L.under = () => {
    under.n = 0;
    for (const f of L.koi) { const dp = Math.min(1, f.depth + (f.rise || 0) * .5); fish(under, f, 1, .14 + dp * .16, .22 + dp * .28, .42); }
    under.from = under.n; // main.js marks the koi between these two so the night can light them
    for (const f of L.koi) fish(under, f, 0, 0, 0, Math.min(1, f.depth + (f.rise || 0) * .5));
    under.to = under.n;
    for (const d of L.ducks) duck(under, d, 3, .26, .50, .46);
    return under;
  };
  L.over = night => {
    over.n = 0;
    for (const p of L.petals) if (p.fade > 0) { quad(over, p.x + .02, p.y + .03, p.a, p.s, p.s, 0, 0, 1, 1, 5, p.fade * .95); }
    if (L.bloom > 0) for (const p of L.shed) if (p.fade > 0) quad(over, p.x, p.y, p.a, p.s, p.s, 0, 0, 1, 1, 9, p.fade * .95);
    for (const c of L.crumbs) if (c.age >= 0) { const f = clamp((16 - c.age) / 2, 0, 1); quad(over, c.x, c.y, c.a, c.s * (1 + .5 * Math.max(0, .15 - c.age) / .15), c.s, 0, 0, 1, 1, 4, f); }
    for (const d of L.ducks) duck(over, d, 2, 0, 0, 1);
    return over;
  };
  // how far one flower has opened, 0 to 1
  const opened = f => L.calm ? L.bloom : clamp((L.bloom * BLOOM - f.wait) / (BLOOM - WAVE), 0, 1);
  const seen = f => Math.abs(f.x - 8) < L.view.x + f.s && Math.abs(f.y - 4.5) < L.view.y + f.s;
  // the opening blossoms: kind carries the picture and its fade, alpha carries the stage
  L.beds = () => {
    beds6.n = 0; if (L.bloom <= 0) return beds6;
    for (const f of flowers) {
      const g = opened(f); if (g <= 0 || !seen(f)) continue;
      let size = 1, open = 1, a = g, turn = (f.h - .5) * .7;
      if (!L.calm) {
        const e = 1 - (1 - g) ** 3, back = e + .16 * Math.sin(g * Math.PI) * g * (1 - g); // swells a touch past full size, then settles
        size = (f.from + (1 - f.from) * back) * (1 + .010 * Math.sin(L.t * .9 + f.h * 40) * g); open = g * g * (3 - 2 * g) * .8 + .2 * g; open = Math.max(open, (f.from - .2) * .9 * (1 - g)); a = Math.min(1, g * 5);
        turn += (1 - e) * -.55 + .022 * Math.sin(L.t * .6 + f.h * 30) * g;
      }
      quad(beds6, f.x, f.y, turn, f.s * size, f.s * size, -1, -1, 1, 1, f.look + a * .98, open);
    }
    return beds6;
  };
  // things in the air above everything: twinkles on the open petals, fireflies, the cursor
  L.air = night => {
    air.n = 0;
    if (L.bloom > .3) for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i]; if (i % 2 || !seen(f)) continue;
      const g = clamp(opened(f) * 2 - 1, 0, 1), an = f.h * 47, r = f.s * (.25 + .38 * ((f.h * 13) % 1));
      const wink = L.calm ? (i % 4 ? 0 : .7) : Math.max(0, Math.sin(L.t * (.8 + f.h * .7) + f.h * 90)) ** 3.5;
      if (g * wink > .02) { const s = (.14 + .12 * ((f.h * 7) % 1)) * (.7 + .3 * wink); quad(air, f.x + Math.cos(an) * r, f.y + Math.sin(an) * r, .15, s, s, 0, 0, 1, 1, 8, g * wink * .85); }
    }
    if (night > .01) for (const f of L.flies) quad(air, f.x, f.y, 0, f.s, f.s, 0, 0, 1, 1, 6, night * Math.max(0, Math.sin(L.t * .9 + f.ph * 5)) ** 2);
    if (cursor.on && !cursor.touch) { const s = .24 + night * .22; quad(air, cursor.x, cursor.y, 0, s, s, 0, 0, 1, 1, 7, 1); }
    return air;
  };
  return L;
}
root.PondLife = Life;
})(typeof window !== 'undefined' ? window : globalThis);
