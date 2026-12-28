"use strict";
/* The 3D castle on the home page. Plain WebGL, no libraries.
   The flat drawing stays in place when WebGL is missing or the visitor asked for less motion. */
const castle3d = {
  init() {
    const host = $(".hero-scene"), flat = $("#castleScene");
    if (!host || reduced) return;
    const cv = document.createElement("canvas");
    cv.className = "castle3d";
    const gl = cv.getContext("webgl", { antialias: true, alpha: true });
    if (!gl) return;

    /* ---------- Shapes ---------- */
    const mesh = () => {
      const out = [];
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const tri = (a, b, c, mid, col, em = 0) => {
        const u = sub(b, a), v = sub(c, a);
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const len = Math.hypot(...n) || 1, out3 = sub(a, mid);
        const sign = n[0] * out3[0] + n[1] * out3[1] + n[2] * out3[2] < 0 ? -1 : 1;
        n = n.map(k => k / len * sign);
        [a, b, c].forEach(p => out.push(...p, ...n, ...col, em));
      };
      const quad = (a, b, c, d, mid, col, em) => { tri(a, b, c, mid, col, em); tri(a, c, d, mid, col, em); };
      return {
        out, tri,
        /* (x, z) is the center and y is the base. */
        box(x, y, z, w, h, d, col, em) {
          const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2], m = [x, y + h / 2, z];
          const p = (i, j, k) => [X[i], Y[j], Z[k]];
          quad(p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0), m, col, em); quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), m, col, em);
          quad(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0), m, col, em); quad(p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0), m, col, em);
          quad(p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1), m, col, em); quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1), m, col, em);
        },
        /* A prism, or a cone when r1 is 0. */
        round(x, y, z, n, r0, r1, h, col, turn = 0, em) {
          const m = [x, y + h * 0.4, z], at = (i, r, yy) => { const a = turn + i / n * Math.PI * 2; return [x + Math.cos(a) * r, yy, z + Math.sin(a) * r]; };
          for (let i = 0; i < n; i++) {
            const a = at(i, r0, y), b = at(i + 1, r0, y), c = at(i + 1, r1, y + h), d = at(i, r1, y + h);
            if (r1) { quad(a, b, c, d, m, col, em); tri(d, c, [x, y + h, z], m, col, em); } else tri(a, b, c, m, col, em);
          }
        }
      };
    };
    const C = {
      stone: [.38, .43, .68], light: [.47, .52, .78], dark: [.24, .27, .46], roof: [.72, .16, .25], gold: [1, .8, .42], glow: [1, .82, .45],
      grass: [.2, .42, .34], rock: [.25, .23, .38], water: [.2, .42, .78], wood: [.5, .31, .16], black: [.04, .04, .09], tree: [.13, .36, .29]
    };
    const world = mesh();
    world.round(0, -4.2, 0, 14, 1.2, 6.3, 3.6, C.rock);
    world.round(0, -.62, 0, 40, 6.3, 6.3, .3, C.water);
    world.round(0, -.6, 0, 28, 5.6, 5.4, .6, C.grass);
    const teeth = (x0, z0, x1, z1, y) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / .55); for (let i = 0; i <= n; i++) world.box(x0 + (x1 - x0) * i / n, y, z0 + (z1 - z0) * i / n, .3, .28, .3, C.light); };
    [[0, -3, 6, .5], [0, 3, 6, .5], [-3, 0, .5, 6], [3, 0, .5, 6]].forEach(([x, z, w, d]) => world.box(x, 0, z, w, 1.6, d, C.stone));
    teeth(-2.4, -3, 2.4, -3, 1.6); teeth(-2.4, 3, 2.4, 3, 1.6); teeth(-3, -2.4, -3, 2.4, 1.6); teeth(3, -2.4, 3, 2.4, 1.6);
    const flags = [];
    [[-3, 3, [.3, .5, .88]], [3, 3, [.3, .62, .42]], [-3, -3, [.55, .44, .84]], [3, -3, [.91, .69, .29]]].forEach(([x, z, col]) => {
      world.round(x, 0, z, 12, .85, .78, 2.9, C.stone);
      world.round(x, 2.9, z, 12, .98, .98, .32, C.light);
      world.round(x, 3.22, z, 12, 1.08, 0, 1.6, C.roof);
      world.box(x, 4.7, z, .05, .8, .05, C.gold);
      const s = Math.sign(z), t = Math.sign(x);
      world.box(x, 1.7, z + s * .8, .26, .5, .12, C.glow, 1); world.box(x + t * .8, 1.1, z, .12, .5, .26, C.glow, 1);
      flags.push([x, 5.15, z, col]);
    });
    /* Gatehouse */
    world.box(0, 0, 3.1, 2, 2.3, 1.1, C.light);
    [-.8, -.27, .27, .8].forEach(x => world.box(x, 2.3, 3.5, .3, .28, .3, C.stone));
    world.box(0, 0, 3.62, 1.1, 1.45, .1, C.black);
    [-.36, -.12, .12, .36].forEach(x => world.box(x, 0, 3.68, .05, 1.45, .04, C.dark));
    [-.8, .8].forEach(x => { world.box(x, .7, 3.75, .07, .45, .07, C.wood); world.round(x, 1.15, 3.75, 6, .12, 0, .32, [1, .55, .2], 0, 1); });
    /* Keep */
    world.box(0, 0, -.5, 2.5, 4.3, 2.5, C.stone);
    world.box(0, 4.3, -.5, 2.8, .3, 2.8, C.light);
    world.round(0, 4.6, -.5, 4, 1.95, 0, 2, C.roof, Math.PI / 4);
    world.box(0, 6.5, -.5, .06, .95, .06, C.gold); flags.push([0, 7.05, -.5, [.91, .69, .29]]);
    [-.65, .65].forEach(x => [1.9, 3.1].forEach(y => [.78, -1.78].forEach(z => world.box(x, y, z, .34, .6, .1, C.glow, 1))));
    [-1.05, .05].forEach(z => [-1.28, 1.28].forEach(x => world.box(x, 2.6, z, .1, .6, .34, C.glow, 1)));
    world.round(1.45, 0, .8, 10, .6, .55, 3.4, C.light); world.round(1.45, 3.4, .8, 10, .78, 0, 1.3, C.roof);
    [[-4.5, .8], [-4.6, -.6], [4.5, .4], [4.6, -1], [.9, -4.5], [-1.2, -4.6], [2.2, 4.6], [-2.4, 4.5]].forEach(([x, z], i) => {
      world.box(x, 0, z, .14, .3, .14, C.wood); world.round(x, .25, z, 7, .42, 0, 1 + i % 3 * .2, C.tree);
    });
    const bridge = mesh(); /* Hinged at its bottom edge. */
    bridge.box(0, 0, 0, 1.15, 1.6, .1, C.wood); [.35, 1.15].forEach(y => bridge.box(0, y, .06, 1.15, .08, .04, C.dark));
    const cloth = mesh(); cloth.tri([0, .28, 0], [0, -.12, 0], [.75, .08, 0], [0, 0, -1], [1, 1, 1], .35);
    const body = mesh(), wing = mesh(), D = [.88, .28, .37];
    body.round(0, 0, 0, 6, .02, .26, .7, D); body.round(0, .7, 0, 6, .26, .1, .55, D); body.round(0, 1.25, 0, 6, .17, 0, .4, D);
    wing.tri([0, .35, 0], [0, .95, 0], [1.25, .3, 0], [0, 0, -1], [.75, .2, .32], .2);

    /* ---------- WebGL setup ---------- */
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec3 p,n,c;attribute float e;uniform mat4 V,M;uniform vec3 T;varying vec3 vn,vc;varying float ve;void main(){gl_Position=V*M*vec4(p,1.);vn=mat3(M)*n;vc=c*T;ve=e;}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec3 vn,vc;varying float ve;void main(){vec3 n=normalize(vn);float d=max(dot(n,normalize(vec3(.55,.75,.5))),0.);float w=max(dot(n,normalize(vec3(-.7,.1,.5))),0.);vec3 l=vec3(.34,.35,.5)+d*vec3(.85,.82,.78)+w*vec3(.3,.16,.12);gl_FragColor=vec4(mix(vc*l,vc,ve),1.);}"));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const parts = { world, bridge, cloth, body, wing };
    Object.values(parts).forEach(m => { m.buf = gl.createBuffer(); m.n = m.out.length / 10; gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.out), gl.STATIC_DRAW); });
    const loc = ["p", "n", "c", "e"].map(a => gl.getAttribLocation(pr, a)); loc.forEach(l => gl.enableVertexAttribArray(l));
    const uV = gl.getUniformLocation(pr, "V"), uM = gl.getUniformLocation(pr, "M"), uT = gl.getUniformLocation(pr, "T");
    gl.enable(gl.DEPTH_TEST);

    /* ---------- Matrices (column order) ---------- */
    const mul = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]); return o; };
    const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
    const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
    const lens = asp => { const f = 1 / Math.tan(.32), n = 1, z = 60; return [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]; };
    const paint = (m, M, tint = [1, 1, 1]) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
      [[3, 0], [3, 12], [3, 24], [1, 36]].forEach(([size, off], i) => gl.vertexAttribPointer(loc[i], size, gl.FLOAT, false, 40, off));
      gl.uniformMatrix4fv(uM, false, M); gl.uniform3fv(uT, tint); gl.drawArrays(gl.TRIANGLES, 0, m.n);
    };

    let yaw = -.45, pitch = .36, drag = null, t = 0, last = 0, down = 0, raf = null, seen = true;
    const size = () => {
      const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(r.width * k), h = Math.round(r.height * k);
      if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; }
    };
    const draw = () => {
      size();
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const bob = Math.sin(t * .8) * .12;
      gl.uniformMatrix4fv(uV, false, mul(lens(cv.width / cv.height), mul(move(0, -1.15 + bob, -22), mul(rx(pitch), ry(yaw + Math.sin(t * .25) * .3)))));
      paint(world, move(0, 0, 0));
      paint(bridge, mul(move(0, .02, 3.74), rx(down * Math.PI / 2)));
      flags.forEach(([x, y, z, col], i) => paint(cloth, mul(move(x, y, z), ry(Math.sin(t * 2.4 + i) * .45)), col));
      const a = t * .35, at = mul(move(Math.cos(a) * 5.4, 5.3 + Math.sin(t) * .4, Math.sin(a) * 5.4), mul(ry(-a + Math.PI), rx(Math.PI / 2)));
      const flap = Math.sin(t * 6) * .55;
      paint(body, at); paint(wing, mul(at, ry(flap))); paint(wing, mul(at, ry(Math.PI - flap)));
    };
    const active = () => seen && !document.hidden && $("#view-home").classList.contains("active");
    const loop = now => {
      raf = null;
      if (!active()) return;
      const dt = clamp((now - last) / 1000, 0, .05); last = now;
      if (!drag) t += dt;
      /* The home page adds "open" to the flat castle when a student starts Lesson 1. */
      down = clamp(down + (flat.classList.contains("open") ? dt * 1.1 : -dt * 2), 0, 1);
      draw();
      raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && active()) { last = performance.now(); raf = requestAnimationFrame(loop); } };

    host.classList.add("is-3d");
    const moon = document.createElement("span"); moon.className = "moon3d";
    const tip = document.createElement("span"); tip.className = "tip3d"; tip.textContent = "Drag to turn the castle";
    host.append(moon, cv, tip);
    cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); tip.classList.add("used"); });
    cv.addEventListener("pointermove", e => {
      if (!drag) return;
      yaw += (e.clientX - drag[0]) * .008; pitch = clamp(pitch + (e.clientY - drag[1]) * .005, .12, .9);
      drag = [e.clientX, e.clientY];
    });
    ["pointerup", "pointercancel"].forEach(k => cv.addEventListener(k, () => { drag = null; }));
    /* If the graphics card drops the picture, go back to the flat castle. */
    cv.addEventListener("webglcontextlost", () => { host.classList.remove("is-3d"); [moon, cv, tip].forEach(el => { el.hidden = true; }); seen = false; });
    if (typeof IntersectionObserver !== "undefined") new IntersectionObserver(es => { seen = es[0].isIntersecting && host.classList.contains("is-3d"); wake(); }).observe(cv);
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("hashchange", () => setTimeout(wake, 0));
    wake();
  }
};
window.addEventListener("DOMContentLoaded", () => castle3d.init());
