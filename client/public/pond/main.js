// Runs the pond inside one element of the page. hero-section.tsx owns the markup and calls this.
// Returns { setNight, destroy }.
window.startPond = function (root, cfg) {
const A = window.POND_ASSETS, S = window.POND_GLSL, $ = id => document.getElementById('pond-' + id);
const off = new AbortController(), on = { signal: off.signal };
let dead = false, watcher = null, nightTo = cfg.night ? 1 : 0;
const api = { setNight(v) { nightTo = v ? 1 : 0; }, destroy() { dead = true; off.abort(); if (watcher) watcher.disconnect(); } };
(async function () {
const cv = $('canvas'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// loader: counts real steps, eased so the number is readable
let goal = 0, shown = 0;
const steps = 10, tick = () => { goal += 100 / steps; };
const counting = new Promise(done => {
  const t = setInterval(() => { shown = Math.min(goal, shown + (calm ? 20 : 2.2)); $('pct').textContent = Math.round(shown); if (shown >= 99.5) { $('pct').textContent = 100; clearInterval(t); done(); } }, 16);
});
const open = () => counting.then(() => setTimeout(() => { $('loader').classList.add('done');  }, 180));
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => { tick(); ok(i); }; i.onerror = () => no(new Error('A pond picture did not load')); i.src = src; });

function still(why) { // no WebGL2: show the painting and plain words
  console.warn('Pond is showing the still picture:', why);
  root.classList.remove('live'); root.classList.add('still'); cv.style.backgroundImage = `url(${A.plate})`; $('tools').hidden = true; $('hint').hidden = true; goal = 100; open();
}

let gl;
try {
  gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return still('WebGL2 is not available');
  const floatOK = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  const [plate, mask, koi, duck, light, blooms, petals] = await Promise.all([A.plate, A.mask, A.koi, A.duck, A.caustic, A.bloom, A.petals].map(picture));

  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    ['aPos', 'aUV', 'aKind'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  };
  const P = { sim: prog(S.quadVS, S.simFS), plate: prog(S.quadVS, S.plateFS), water: prog(S.quadVS, S.waterFS), sprite: prog(S.spriteVS, S.spriteFS), bloom: prog(S.spriteVS, S.bloomFS) }; tick();
  const tex = (w, h, src, o = {}) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(gl.TEXTURE_2D, 0, o.half ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, o.half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    if (o.mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const target = t => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return f; };
  const T = { plate: tex(0, 0, plate, { mip: true }), mask: tex(0, 0, mask, { mip: true }), koi: tex(0, 0, koi, { mip: true }), duck: tex(0, 0, duck, { mip: true }), light: tex(0, 0, light, { mip: true }), blooms: tex(0, 0, blooms, { mip: true }), petals: tex(0, 0, petals, { mip: true }) };
  gl.bindTexture(gl.TEXTURE_2D, T.light); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const SW = 512, SH = 288; let sim = [0, 1].map(() => { const t = tex(SW, SH, null, { half: !!floatOK }); return { t, f: target(t) }; });
  const ripples = !!floatOK && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  tick();

  const quadB = gl.createBuffer(), spriteB = gl.createBuffer(), quadA = gl.createVertexArray(), spriteA = gl.createVertexArray();
  gl.bindVertexArray(quadA); gl.bindBuffer(gl.ARRAY_BUFFER, quadB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(spriteA); gl.bindBuffer(gl.ARRAY_BUFFER, spriteB); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 24, i * 8); }

  const life = window.PondLife(cfg, A.shore, A.pads, A.flowers); life.calm = calm;
  let W = 0, H = 0, hw = 8, hh = 4.5, scene = null, sceneF = null, textT = null, q = 1;
  function words() {
    const c = document.createElement('canvas'), x = c.getContext('2d'), k = W / root.clientWidth, at = root.getBoundingClientRect(); c.width = W; c.height = H;
    x.scale(k, k); x.translate(-at.left, -at.top); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const face = getComputedStyle(document.body).fontFamily; 
    for (const el of [$('title'), $('intro')]) { // paint exactly where the page would set it
      const walk = n => {
        if (n.nodeType === 3) {
          if (!n.data.trim()) return;
          const st = getComputedStyle(n.parentElement), size = parseFloat(st.fontSize), r = document.createRange(); x.font = `${st.fontWeight} ${size}px ${face}`; if ('letterSpacing' in x) x.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing;
          let line = '', box = null; const flush = () => { if (line.trim()) { const m = x.measureText('x'), asc = m.fontBoundingBoxAscent ?? size * .8, dsc = m.fontBoundingBoxDescent ?? size * .2; x.fillText(line.trim(), box.l + (box.r - box.l) / 2, box.t + (box.b - box.t) / 2 + (asc - dsc) / 2); } line = ''; box = null; };
          for (let i = 0; i < n.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (!b.width) continue; if (box && Math.abs(b.top - box.t) > size * .5) flush(); box = box ? { l: Math.min(box.l, b.left), r: Math.max(box.r, b.right), t: box.t, b: box.b } : { l: b.left, r: b.right, t: b.top, b: b.bottom }; line += n.data[i]; }
          flush();
        } else n.childNodes.forEach(walk);
      };
      walk(el);
    }
    if (textT) gl.deleteTexture(textT);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); textT = tex(0, 0, c, { mip: true }); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  function resize() {
    const vw = Math.max(1, root.clientWidth), vh = Math.max(1, root.clientHeight), dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.4e6 / (vw * vh))) * q;
    W = cv.width = Math.max(1, Math.round(vw * dpr)); H = cv.height = Math.max(1, Math.round(vh * dpr));
    const s = Math.max(vw / 16, vh / 9); hw = vw / s / 2; hh = vh / s / 2; life.resize(hw, hh);
    if (scene) { gl.deleteTexture(scene); gl.deleteFramebuffer(sceneF); }
    scene = tex(W, H, null); sceneF = target(scene); words();
  }
  if (dead) return;
  root.classList.add('live'); resize(); life.populate(); tick();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!dead) resize(); }, 80); }, on);
  if (document.fonts) document.fonts.ready.then(() => { if (!dead) words(); });

  // controls
  let night = nightTo, wordsNow = 1, wordsTo = 1, lamp = 0;
  const press = (id, on) => $(id).setAttribute('aria-pressed', on);
  press('bloom', life.bloomOn);
  $('bloom').onclick = () => { life.bloomOn = !life.bloomOn; press('bloom', life.bloomOn); };
  $('wordsToggle').onclick = () => { wordsTo = wordsTo ? 0 : 1; press('wordsToggle', !!wordsTo); root.classList.toggle('nowords', !wordsTo); };
  const fed = () => $('hint').classList.add('gone');
  $('feed').onclick = () => { for (let i = 0; i < 40; i++) if (life.feed(8 + (Math.random() - .5) * hw * 1.3, 4.5 + (Math.random() - .5) * hh * 1.2)) break; fed(); };
  const cur = life.cursor, world = e => { const b = cv.getBoundingClientRect(); return [8 + ((e.clientX - b.left) / b.width * 2 - 1) * hw, 4.5 + ((e.clientY - b.top) / b.height * 2 - 1) * hh]; };
  let last = null, dist = 0;
  root.addEventListener('pointermove', e => {
    const [x, y] = world(e), now = performance.now();
    if (last) {
      const d = Math.hypot(x - last.x, y - last.y), dt = Math.max(.008, (now - last.t) / 1000); cur.vx = (x - last.x) / dt; cur.vy = (y - last.y) / dt; dist += d;
      if (dist > .16) { dist = 0; life.drop(x, y, .24, Math.min(.16, .03 + d * .35)); }
    }
    cur.x = x; cur.y = y; cur.touch = e.pointerType === 'touch'; cur.on = e.target === cv; last = { x, y, t: now };
  }, on);
  const leave = () => { cur.on = false; last = null; };
  root.addEventListener('pointerleave', leave, on); root.addEventListener('pointercancel', leave, on); addEventListener('blur', leave, on);
  addEventListener('pointerup', e => { if (e.pointerType === 'touch') leave(); }, on);
  // a click rather than pointerdown, so swiping to scroll does not throw food
  cv.addEventListener('click', e => { const [x, y] = world(e); if (life.feed(x, y)) fed(); }, on);

  const bind = (pr, name, t, i) => { if (!pr.u[name]) return; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(pr.u[name], i); };
  const full = () => { gl.bindVertexArray(quadA); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const lampV = [0, 0, 0], drops = new Float32Array(64);
  function sprites(b, overWater) {
    const s = P.sprite; gl.useProgram(s.p); bind(s, 'uKoi', T.koi, 0); bind(s, 'uDuck', T.duck, 1);
    gl.uniform2f(s.u.uHalf, hw, hh); gl.uniform1f(s.u.uNight, night); gl.uniform1f(s.u.uOver, overWater); gl.uniform3fv(s.u.uLamp, lampV); triangles(b);
  }
  function triangles(b) {
    if (!b.n) return;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(spriteA); gl.bindBuffer(gl.ARRAY_BUFFER, spriteB);
    gl.bufferData(gl.ARRAY_BUFFER, b.a.subarray(0, b.n * 6), gl.DYNAMIC_DRAW);
    if (b.to !== undefined) { // under the water, only the koi write alpha
      const part = (i, j, mark) => { if (j > i) { gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, mark ? gl.ONE : gl.ZERO, mark ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE); gl.drawArrays(gl.TRIANGLES, i, j - i); } };
      part(0, b.from, false); part(b.from, b.to, true); part(b.to, b.n, false);
    } else gl.drawArrays(gl.TRIANGLES, 0, b.n);
    gl.disable(gl.BLEND);
  }
  function bloom() {
    const b = life.beds(); if (!b.n) return;
    const s = P.bloom; gl.useProgram(s.p); bind(s, 'uBlooms', T.blooms, 0);
    gl.uniform2f(s.u.uHalf, hw, hh); gl.uniform1f(s.u.uNight, night); gl.uniform1f(s.u.uTime, calm ? 0 : life.t); gl.uniform3fv(s.u.uLamp, lampV); triangles(b);
  }
  function ripple() {
    const s = P.sim, n = Math.min(16, life.drops.length / 4); gl.useProgram(s.p); gl.viewport(0, 0, SW, SH); gl.bindFramebuffer(gl.FRAMEBUFFER, sim[1].f);
    bind(s, 'uSim', sim[0].t, 0); bind(s, 'uMask', T.mask, 1); gl.uniform2f(s.u.uTexel, 1 / SW, 1 / SH);
    drops.fill(0); drops.set(life.drops.splice(0, n * 4)); gl.uniform4fv(s.u.uDrop, drops); gl.uniform1i(s.u.uDrops, n); full(); sim.reverse();
  }
  function draw() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneF); gl.viewport(0, 0, W, H); gl.useProgram(P.plate.p); bind(P.plate, 'uPlate', T.plate, 0); gl.uniform2f(P.plate.u.uHalf, hw, hh); full();
    sprites(life.under(), 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); const s = P.water; gl.useProgram(s.p);
    bind(s, 'uScene', scene, 0); bind(s, 'uPlate', T.plate, 1); bind(s, 'uMask', T.mask, 2); bind(s, 'uSim', sim[0].t, 3); bind(s, 'uText', textT, 4); bind(s, 'uCaust', T.light, 5); bind(s, 'uPetals', T.petals, 6);
    gl.uniform2f(s.u.uHalf, hw, hh); gl.uniform1f(s.u.uTime, life.t); gl.uniform1f(s.u.uNight, night); gl.uniform1f(s.u.uPulse, calm ? 0 : 1); gl.uniform1f(s.u.uWords, wordsNow); gl.uniform1f(s.u.uBloom, life.bloom); gl.uniform1f(s.u.uDense, Math.log2(W / (2 * hw) / 103)); gl.uniform3fv(s.u.uLamp, lampV);
    gl.uniform3f(s.u.uMoon, 8 + hw * .42, 4.5 - hh * .46, Math.min(.62, hw * .16)); full();
    sprites(life.over(night), 1); bloom(); sprites(life.air(night), 1);
  }
  let prev = performance.now(), acc = 0, slow = 0, frames = 0, visible = true, running = true;
  const speed = calm ? .45 : 1;
  function frame(now) {
    if (dead || !visible) { running = false; return; }
    const raw = (now - prev) / 1000, dt = Math.min(.05, raw); prev = now;
    life.step(dt * speed); cur.vx *= Math.exp(-dt * 8); cur.vy *= Math.exp(-dt * 8);
    const ease = 1 - Math.exp(-dt * 3.2); night += (nightTo - night) * ease; if (Math.abs(nightTo - night) < .002) night = nightTo; wordsNow += (wordsTo - wordsNow) * ease * 1.4;
    lamp += ((cur.on ? 1 : .0) - lamp) * ease; if (cur.on || lamp < .02) { lampV[0] = cur.x; lampV[1] = cur.y; } lampV[2] = lamp;
    acc += dt; let n = 0; while (acc > 1 / 90 && n < 4) { if (ripples) ripple(); else life.drops.length = 0; acc -= 1 / 90; n++; } if (n === 4) acc = 0;
    draw();
    // step the resolution down once or twice on slower machines
    if (raw < .2) { frames++; if (raw > .028) slow++; if (frames >= 120) { if (slow > 80 && q > .55) { q *= .78; resize(); } frames = slow = 0; } }
    requestAnimationFrame(frame);
  }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; }, on); cv.addEventListener('webglcontextrestored', () => location.reload(), on);
  // rest while the pond is scrolled out of sight
  watcher = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !running && !dead) { running = true; prev = performance.now(); requestAnimationFrame(frame); } });
  watcher.observe(root);
  requestAnimationFrame(frame); goal = 100; open();
} catch (e) { still(e); }
})();
return api;
};
