"use strict";

const sigm = z => 1 / (1 + Math.exp(-z));
const lerp = (a, b, t) => a + (b - a) * t;
const LC = {
  gold: "#f6cf7a", crimson: "#e0485f", blue: "#8fb3ff", green: "#3fa877", violet: "#b9a6ff", teal: "#5fd3c1",
  text: "#c9c2dc", dim: "#6f6988", grid: "rgba(255,255,255,.06)", axis: "rgba(255,255,255,.3)", bg: "#0d1028"
};
function seeded(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

function plotFrame(ctx, W, H, P, xLabel, yLabel) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = LC.bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = LC.grid; ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const x = P.l + (W - P.l - P.r) * i / 10, y = P.t + (H - P.t - P.b) * i / 10;
    ctx.beginPath(); ctx.moveTo(x, P.t); ctx.lineTo(x, H - P.b); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(P.l, y); ctx.lineTo(W - P.r, y); ctx.stroke();
  }
  ctx.strokeStyle = LC.axis; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(P.l, P.t); ctx.lineTo(P.l, H - P.b); ctx.lineTo(W - P.r, H - P.b); ctx.stroke();
  ctx.fillStyle = LC.text; ctx.font = "700 14px 'Alegreya Sans', sans-serif"; ctx.textAlign = "center";
  if (xLabel) ctx.fillText(xLabel, (P.l + W - P.r) / 2, H - 12);
  if (yLabel) { ctx.save(); ctx.translate(18, (P.t + H - P.b) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yLabel, 0, 0); ctx.restore(); }
}

function miniChart(cv, series, opts = {}) {
  const W = 300, H = 100;
  const ctx = fitCanvas(cv, W, H);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = LC.grid; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, H * i / 4); ctx.lineTo(W, H * i / 4); ctx.stroke(); }
  const all = series.flatMap(s => s.data);
  if (!all.length) return;
  const max = opts.max ?? Math.max(...all, 0.0001), min = opts.min ?? 0;
  series.forEach(s => {
    if (s.data.length < 2 && !opts.xCount) return;
    const n = opts.xCount || s.data.length;
    ctx.strokeStyle = s.color; ctx.lineWidth = 2.5; ctx.beginPath();
    s.data.forEach((v, i) => {
      const x = 6 + (i / Math.max(1, n - 1)) * (W - 12);
      const y = H - 6 - (clamp(v, min, max) - min) / (max - min || 1) * (H - 12);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
  });
  if (opts.marker != null && opts.xCount) {
    const x = 6 + (opts.marker / Math.max(1, opts.xCount - 1)) * (W - 12);
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x, H - 4); ctx.stroke(); ctx.setLineDash([]);
  }
}

const segHTML = (name, opts, on) => `<div class="seg" role="group" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" class="seg-b ${v === on ? "on" : ""}" data-v="${v}" aria-pressed="${v === on}">${l}</button>`).join("")}</div>`;
function bindSeg(root, name, fn) {
  const g = $(`[data-seg="${name}"]`, root);
  $$(".seg-b", g).forEach(b => b.addEventListener("click", () => {
    $$(".seg-b", g).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    sfx.click(); fn(b.dataset.v);
  }));
}

const LAB_MODELS = [

  {
    id: "neuron", name: "Teach a Neuron", icon: "bolt", wing: "foundations", chamber: "armory",
    what: "Watch a single artificial neuron learn to tell knights from bandits, one training step at a time.",
    goal: "Train the neuron until it sorts every rider correctly (100% accuracy with at least 8 riders).",
    tryList: [
      "Press <b>Train</b> and watch the dividing line swing into place as the loss falls.",
      "Click the field to add a knight on the bandits' side. Watch the line struggle to adjust.",
      "Switch to <b>Tangled</b>. Can one straight line ever separate them?",
      "Press <b>New random weights</b> and train again. Does it always find a good line?"
    ],
    explain: `<p>Each dot is a rider described by two numbers: <strong>speed</strong> and <strong>armor shine</strong>. The neuron computes <em>z = w₁·speed + w₂·shine + b</em> and turns it into a probability between 0 and 1 (gold means "knight," red means "bandit").</p>
      <p>Every training step uses <strong>gradient descent</strong>: it measures how wrong each guess is (the <strong>loss</strong>) and nudges the weights to reduce it. The bright line is where the neuron is exactly 50/50.</p>
      <p>On the <strong>Tangled</strong> field, no single straight line works. That limit is exactly why real AI stacks many neurons into <strong>layers</strong>.</p>`,
    mount(st, done) {
      const W = 600, H = 420, P = { l: 50, r: 16, t: 16, b: 44 };
      st.innerHTML = `
        <div class="lab-grid">
          <div class="lab-vis"><canvas class="lab-cv" aria-label="Field of knights and bandits with the neuron's dividing line"></canvas>
            <p class="lab-cap" id="nCap">Click the field to add riders.</p></div>
          <div class="lab-side">
            <div class="lab-ctl"><span class="lab-lbl">Clicking adds a</span>${segHTML("cls", [["1", "Knight"], ["0", "Bandit"]], "1")}</div>
            <div class="lab-ctl"><span class="lab-lbl">Field</span>${segHTML("preset", [["easy", "Easy to split"], ["tangled", "Tangled"], ["clear", "Empty"]], "easy")}</div>
            <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="nTrain">▶ Train</button><button type="button" class="btn btn-ghost btn-sm" id="nStep">One step</button><button type="button" class="btn btn-ghost btn-sm" id="nReset">New random weights</button></div>
            <div class="stats3"><div class="stat"><span>Steps</span><strong id="nEp">0</strong></div><div class="stat"><span>Accuracy</span><strong id="nAcc">–</strong></div><div class="stat"><span>Loss</span><strong id="nLoss">–</strong></div></div>
            <div class="eq" id="nEq"></div>
            <div class="lab-chart"><span class="lab-lbl">Loss over time (lower is better)</span><canvas class="lab-mini" id="nChart"></canvas></div>
          </div>
        </div>`;
      const cv = $(".lab-cv", st); let ctx;
      let pts = [], w = [0, 0, 0], ep = 0, hist = [], playing = false, raf = null, cls = 1, preset = "easy";
      const lr = 1.2;
      const px = x => P.l + x * (W - P.l - P.r), py = y => H - P.b - y * (H - P.t - P.b);
      const randW = () => { const r = Math.random; w = [(r() - 0.5) * 4, (r() - 0.5) * 4, (r() - 0.5) * 2]; ep = 0; hist = []; };
      const load = name => {
        preset = name; pts = [];
        const r = seeded(name === "easy" ? 11 : 23);
        const blob = (cx, cy, c, n, sd) => { for (let i = 0; i < n; i++) pts.push({ x: clamp(cx + gauss(r) * sd, 0.04, 0.96), y: clamp(cy + gauss(r) * sd, 0.04, 0.96), c }); };
        if (name === "easy") { blob(0.3, 0.7, 1, 10, 0.1); blob(0.7, 0.3, 0, 10, 0.1); }
        if (name === "tangled") { blob(0.22, 0.22, 1, 5, 0.06); blob(0.78, 0.78, 1, 5, 0.06); blob(0.22, 0.78, 0, 5, 0.06); blob(0.78, 0.22, 0, 5, 0.06); }
        randW();
      };
      const evalAll = () => {
        let L = 0, ok = 0;
        pts.forEach(p => { const pr = sigm(w[0] * (2 * p.x - 1) + w[1] * (2 * p.y - 1) + w[2]); L -= p.c ? Math.log(pr + 1e-9) : Math.log(1 - pr + 1e-9); if ((pr > 0.5) === (p.c === 1)) ok++; });
        return { loss: pts.length ? L / pts.length : 0, acc: pts.length ? ok / pts.length : 0 };
      };
      const step = () => {
        if (!pts.length) return;
        let g = [0, 0, 0];
        pts.forEach(p => { const u = 2 * p.x - 1, v = 2 * p.y - 1, e = sigm(w[0] * u + w[1] * v + w[2]) - p.c; g[0] += e * u; g[1] += e * v; g[2] += e; });
        for (let k = 0; k < 3; k++) w[k] -= lr * g[k] / pts.length;
        ep++; const s = evalAll(); hist.push(s.loss); if (hist.length > 400) hist.shift();
      };
      const draw = () => {
        plotFrame(ctx, W, H, P, "Speed →", "Armor shine →");
        const cols = 30, rows = 20, cw = (W - P.l - P.r) / cols, ch = (H - P.t - P.b) / rows;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const x = (i + 0.5) / cols, y = 1 - (j + 0.5) / rows;
          const pr = sigm(w[0] * (2 * x - 1) + w[1] * (2 * y - 1) + w[2]);
          ctx.fillStyle = pr > 0.5 ? `rgba(246,207,122,${(pr - 0.5) * 0.5})` : `rgba(224,72,95,${(0.5 - pr) * 0.5})`;
          ctx.fillRect(P.l + i * cw, P.t + j * ch, cw + 0.5, ch + 0.5);
        }
        ctx.save(); ctx.beginPath(); ctx.rect(P.l, P.t, W - P.l - P.r, H - P.t - P.b); ctx.clip();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.shadowColor = LC.gold; ctx.shadowBlur = 12; ctx.beginPath();
        if (Math.abs(w[1]) > 1e-4) { const v = u => -(w[0] * u + w[2]) / w[1]; ctx.moveTo(px(0), py((v(-1) + 1) / 2)); ctx.lineTo(px(1), py((v(1) + 1) / 2)); }
        else if (Math.abs(w[0]) > 1e-4) { const u = -w[2] / w[0]; ctx.moveTo(px((u + 1) / 2), py(0)); ctx.lineTo(px((u + 1) / 2), py(1)); }
        ctx.stroke(); ctx.restore();
        pts.forEach(p => {
          const pr = sigm(w[0] * (2 * p.x - 1) + w[1] * (2 * p.y - 1) + w[2]), wrong = (pr > 0.5) !== (p.c === 1);
          ctx.beginPath(); ctx.arc(px(p.x), py(p.y), 8, 0, 7); ctx.fillStyle = p.c ? LC.gold : LC.crimson; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = "#0b0d1c"; ctx.stroke();
          if (wrong && ep) { ctx.beginPath(); ctx.arc(px(p.x), py(p.y), 13, 0, 7); ctx.strokeStyle = "#fff"; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); }
        });
        const s = evalAll();
        $("#nEp", st).textContent = ep;
        $("#nAcc", st).textContent = pts.length ? Math.round(s.acc * 100) + "%" : "–";
        $("#nLoss", st).textContent = pts.length ? s.loss.toFixed(3) : "–";
        $("#nEq", st).innerHTML = `z = <b>${w[0].toFixed(2)}</b>·speed ${w[1] < 0 ? "−" : "+"} <b>${Math.abs(w[1]).toFixed(2)}</b>·shine ${w[2] < 0 ? "−" : "+"} <b>${Math.abs(w[2]).toFixed(2)}</b>`;
        miniChart($("#nChart", st), [{ data: hist, color: LC.gold }]);
        $("#nCap", st).textContent = preset === "tangled" && ep > 150 && s.acc < 1
          ? "Stuck! No straight line can separate a tangled field. That's why real networks stack neurons in layers."
          : "Click the field to add riders. Dotted rings mark riders the neuron currently gets wrong.";
        if (pts.length >= 8 && s.acc === 1 && ep > 0) done("Every rider sorted correctly. You just watched a neuron learn!");
      };
      const loop = () => { for (let i = 0; i < 3; i++) step(); draw(); if (playing) raf = requestAnimationFrame(loop); };
      const setPlay = on => { playing = on; $("#nTrain", st).textContent = on ? "❚❚ Pause" : "▶ Train"; cancelAnimationFrame(raf); if (on) loop(); };
      bindSeg(st, "cls", v => { cls = +v; });
      bindSeg(st, "preset", v => { setPlay(false); load(v); draw(); });
      $("#nTrain", st).addEventListener("click", () => { sfx.click(); setPlay(!playing); });
      $("#nStep", st).addEventListener("click", () => { sfx.click(); setPlay(false); step(); draw(); });
      $("#nReset", st).addEventListener("click", () => { sfx.click(); setPlay(false); randW(); draw(); });
      cv.addEventListener("pointerdown", e => {
        const p = toLogical(cv, e, W, H);
        if (p.x < P.l || p.x > W - P.r || p.y < P.t || p.y > H - P.b) return;
        pts.push({ x: (p.x - P.l) / (W - P.l - P.r), y: (H - P.b - p.y) / (H - P.t - P.b), c: cls });
        sfx.tone(cls ? 700 : 400, "triangle", 0.08, 0.04); draw();
      });
      const resize = () => { ctx = fitCanvas(cv, W, H); draw(); };
      st.hood = () => {
        if (!pts.length) return "<p>Add a rider to the field to see the math.</p>";
        const p = pts[pts.length - 1], u = 2 * p.x - 1, v = 2 * p.y - 1, z = w[0] * u + w[1] * v + w[2], pr = sigm(z);
        const g = [0, 0, 0]; pts.forEach(q => { const a = 2 * q.x - 1, b = 2 * q.y - 1, e = sigm(w[0] * a + w[1] * b + w[2]) - q.c; g[0] += e * a; g[1] += e * b; g[2] += e; });
        const n = k => (g[k] / pts.length), f = q => q.toFixed(3);
        return `<p>The newest rider is a <b>${p.c ? "knight" : "bandit"}</b> with speed ${u.toFixed(2)} and shine ${v.toFixed(2)} (scaled from −1 to 1).</p>
          <code>z = (${f(w[0])} × ${u.toFixed(2)}) + (${f(w[1])} × ${v.toFixed(2)}) + (${f(w[2])}) = ${f(z)}</code>
          <code>chance of knight = sigmoid(${f(z)}) = ${(pr * 100).toFixed(1)}%</code>
          <p>The next step moves each weight against its gradient. Learning rate = ${lr}.</p>
          <code>w₁: ${f(w[0])} − ${lr} × (${f(n(0))}) = ${f(w[0] - lr * n(0))}</code>
          <code>w₂: ${f(w[1])} − ${lr} × (${f(n(1))}) = ${f(w[1] - lr * n(1))}</code>
          <code>b: ${f(w[2])} − ${lr} × (${f(n(2))}) = ${f(w[2] - lr * n(2))}</code>`;
      };
      load("easy");
      requestAnimationFrame(resize);
      window.addEventListener("resize", resize);
      return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
    }
  },

  {
    id: "fit", name: "Line of Best Fit", icon: "target", wing: "foundations", chamber: "training",
    what: "See error as real squares. Fit a prediction line by hand, then watch gradient descent do it automatically.",
    goal: "Use the sliders to fit the line by hand until your error is within 5% of the best possible.",
    tryList: [
      "Move the <b>slope</b> and <b>starting point</b> sliders. Watch the red squares grow and shrink.",
      "Get your error close to the best possible score by hand.",
      "Press <b>Let gradient descent fit it</b> and watch the line glide into place.",
      "Drag one student far away from the others (an outlier). See how much one big square pulls the line."
    ],
    explain: `<p>Each dot is a student: how many hours they studied, and their test score. The gold line is a <strong>model</strong> that predicts a score from study hours.</p>
      <p>The red squares are the model's <strong>squared errors</strong>. Each square's side is the distance from a dot to the line, so its area is that error squared. The <strong>mean squared error (MSE)</strong> is the average area of all the squares.</p>
      <p>Training means finding the line with the smallest total square area. <strong>Gradient descent</strong> does it by repeatedly nudging the slope and starting point in whichever direction shrinks the squares. Notice how one far-off dot creates a giant square: squaring makes big misses count a lot.</p>`,
    mount(st, done) {
      const W = 600, H = 420, P = { l: 54, r: 16, t: 16, b: 46 };
      st.innerHTML = `
        <div class="lab-grid">
          <div class="lab-vis"><canvas class="lab-cv" aria-label="Scatter plot of study hours and test scores with a prediction line"></canvas>
            <p class="lab-cap">Drag any dot to move a student.</p></div>
          <div class="lab-side">
            <div class="lab-ctl"><label class="lab-lbl" for="fSlope">Slope (points per hour) <b id="fSlopeV"></b></label><input type="range" id="fSlope" min="-4" max="10" step="0.1" value="0"></div>
            <div class="lab-ctl"><label class="lab-lbl" for="fInt">Starting point (score at 0 hours) <b id="fIntV"></b></label><input type="range" id="fInt" min="20" max="100" step="0.5" value="62"></div>
            <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="fAuto">Let gradient descent fit it</button><button type="button" class="btn btn-ghost btn-sm" id="fReset">Reset</button></div>
            <div class="stats3"><div class="stat"><span>Your error (MSE)</span><strong id="fMse"></strong></div><div class="stat"><span>Best possible</span><strong id="fBest"></strong></div><div class="stat"><span>Prediction for 6 hours</span><strong id="fPred"></strong></div></div>
            <div class="lab-meter"><span class="lab-lbl">How close are you to the best line?</span><div class="meter big"><span id="fMeter"></span></div><p class="lab-verdict" id="fVerdict"></p></div>
          </div>
        </div>`;
      const cv = $(".lab-cv", st); let ctx;
      const start = [[1, 50], [2, 57], [3, 58], [4, 64], [5, 69], [6, 70], [7, 79], [8, 80], [9, 88]];
      let pts = start.map(([x, y]) => ({ x, y })), m = 0, c = 62, manual = false, raf = null, drag = null;
      const px = x => P.l + x / 10 * (W - P.l - P.r), py = y => H - P.b - (y - 30) / 70 * (H - P.t - P.b);
      const mse = (mm, cc) => pts.reduce((s, p) => s + (p.y - (mm * p.x + cc)) ** 2, 0) / pts.length;
      const best = () => {
        const n = pts.length, mx = pts.reduce((s, p) => s + p.x, 0) / n, my = pts.reduce((s, p) => s + p.y, 0) / n;
        const sxy = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0), sxx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
        const bm = sxx ? sxy / sxx : 0; return { m: bm, c: my - bm * mx };
      };
      const sync = () => { $("#fSlope", st).value = m; $("#fInt", st).value = c; };
      const draw = () => {
        plotFrame(ctx, W, H, P, "Hours studied →", "Test score →");
        ctx.fillStyle = LC.dim; ctx.font = "600 12px 'IBM Plex Mono', monospace"; ctx.textAlign = "center";
        for (let x = 0; x <= 10; x += 2) ctx.fillText(x, px(x), H - P.b + 16);
        ctx.textAlign = "right"; for (let y = 30; y <= 100; y += 10) ctx.fillText(y, P.l - 6, py(y) + 4);
        ctx.save(); ctx.beginPath(); ctx.rect(P.l, P.t, W - P.l - P.r, H - P.t - P.b); ctx.clip();
        pts.forEach(p => {
          const yh = m * p.x + c, side = Math.abs(py(p.y) - py(yh));
          ctx.fillStyle = "rgba(224,72,95,.16)"; ctx.strokeStyle = "rgba(224,72,95,.7)"; ctx.lineWidth = 1.5;
          ctx.fillRect(px(p.x), Math.min(py(p.y), py(yh)), side, side); ctx.strokeRect(px(p.x), Math.min(py(p.y), py(yh)), side, side);
        });
        ctx.strokeStyle = LC.gold; ctx.lineWidth = 3.5; ctx.shadowColor = LC.gold; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(px(0), py(c)); ctx.lineTo(px(10), py(m * 10 + c)); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.restore();
        pts.forEach(p => { ctx.beginPath(); ctx.arc(px(p.x), py(p.y), drag === p ? 10 : 8, 0, 7); ctx.fillStyle = LC.teal; ctx.fill(); ctx.strokeStyle = "#0b0d1c"; ctx.lineWidth = 2; ctx.stroke(); });
        const e = mse(m, c), b = best(), eb = mse(b.m, b.c);
        $("#fSlopeV", st).textContent = m.toFixed(1); $("#fIntV", st).textContent = c.toFixed(1);
        $("#fMse", st).textContent = e.toFixed(1); $("#fBest", st).textContent = eb.toFixed(1);
        $("#fPred", st).textContent = (m * 6 + c).toFixed(0) + " pts";
        const closeness = clamp((eb + 1) / (e + 1), 0, 1);
        $("#fMeter", st).style.width = (closeness * 100) + "%";
        $("#fVerdict", st).textContent = closeness > 0.95 ? "Excellent! That's essentially the best possible line." : closeness > 0.7 ? "Close. Keep adjusting to shrink the squares." : "The squares are big. Tilt and shift the line toward the dots.";
        if (manual && e <= eb * 1.05 + 0.5) done("You fit the line by hand as well as gradient descent would!");
      };
      $("#fSlope", st).addEventListener("input", e => { cancelAnimationFrame(raf); m = +e.target.value; manual = true; draw(); });
      $("#fInt", st).addEventListener("input", e => { cancelAnimationFrame(raf); c = +e.target.value; manual = true; draw(); });
      $("#fAuto", st).addEventListener("click", () => {
        sfx.click(); manual = false; cancelAnimationFrame(raf);
        let a = m / 10, bb = c / 100, k = 0;
        const run = () => {
          for (let s = 0; s < 3; s++) {
            let ga = 0, gb = 0;
            pts.forEach(p => { const X = p.x / 10, e = a * X + bb - p.y / 100; ga += 2 * e * X; gb += 2 * e; });
            a -= 0.9 * ga / pts.length; bb -= 0.9 * gb / pts.length;
          }
          m = a * 10; c = bb * 100; sync(); draw(); k++;
          if (k < 260) raf = requestAnimationFrame(run); else sfx.good();
        };
        run();
      });
      $("#fReset", st).addEventListener("click", () => { sfx.click(); cancelAnimationFrame(raf); pts = start.map(([x, y]) => ({ x, y })); m = 0; c = 62; manual = false; sync(); draw(); });
      cv.addEventListener("pointerdown", e => {
        const p = toLogical(cv, e, W, H);
        drag = pts.find(q => Math.hypot(px(q.x) - p.x, py(q.y) - p.y) < 16) || null;
        if (drag) { cv.setPointerCapture(e.pointerId); draw(); }
      });
      cv.addEventListener("pointermove", e => {
        if (!drag) return;
        const p = toLogical(cv, e, W, H);
        drag.x = clamp((p.x - P.l) / (W - P.l - P.r) * 10, 0.2, 9.8);
        drag.y = clamp(30 + (H - P.b - p.y) / (H - P.t - P.b) * 70, 31, 99);
        draw();
      });
      const up = () => { if (drag) { drag = null; draw(); } };
      cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
      const resize = () => { ctx = fitCanvas(cv, W, H); draw(); };
      st.hood = () => {
        const n = pts.length, sum = pts.reduce((s, p) => s + (p.y - (m * p.x + c)) ** 2, 0);
        const gm = pts.reduce((s, p) => s + 2 * (m * p.x + c - p.y) * p.x, 0) / n, gc = pts.reduce((s, p) => s + 2 * (m * p.x + c - p.y), 0) / n;
        const p = pts[0], yh = m * p.x + c, way = (g, a, b) => Math.abs(g) < 0.05 ? "flat, so leave it alone" : g > 0 ? a : b;
        return `<code>predicted score = ${m.toFixed(2)} × hours + ${c.toFixed(2)}</code>
          <p>First student: ${p.x.toFixed(1)} hours, real score ${p.y.toFixed(1)}.</p>
          <code>error² = (${p.y.toFixed(1)} − ${yh.toFixed(1)})² = ${((p.y - yh) ** 2).toFixed(1)}</code>
          <code>MSE = ${sum.toFixed(1)} ÷ ${n} students = ${(sum / n).toFixed(2)}</code>
          <p>The gradient says which way to move each number.</p>
          <code>slope gradient = ${gm.toFixed(2)} (${way(gm, "lower the slope", "raise the slope")})</code>
          <code>start gradient = ${gc.toFixed(2)} (${way(gc, "lower the start", "raise the start")})</code>`;
      };
      sync(); requestAnimationFrame(resize);
      window.addEventListener("resize", resize);
      return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
    }
  },

  {
    id: "network", name: "Inside a Neural Network", icon: "dragon", wing: "foundations", chamber: "armory",
    what: "Turn a small neural network in 3D and watch signals flow through it as it decides: dragon or not?",
    goal: "Test at least three different creatures and watch how the network's decision changes.",
    tryList: [
      "Click <b>Dragon</b>, then <b>Bird</b>. Which hidden neurons light up for each?",
      "Try the <b>Fire lizard</b>. Why is the network unsure?",
      "Turn <b>Breathes fire</b> on and off for any creature. How much does the output change?",
      "Drag the network to look around it. Tap a neuron to see the math inside it."
    ],
    explain: `<p>This network has three <strong>layers</strong>. The <strong>inputs</strong> are features of a creature. The three <strong>hidden neurons</strong> each detect a bigger idea: "Is it a flier?", "Is it a reptile?", and "Is it dangerous?" The <strong>output</strong> combines those ideas into one answer.</p>
      <p>Each line is a <strong>weight</strong>. <span class="key-gold">Gold lines</span> push the next neuron up, and <span class="key-blue">blue lines</span> push it down. Thicker lines are stronger weights, and brighter lines carry more signal right now. Turning the network changes your view, not the answer.</p>
      <p>In real networks nobody names the hidden neurons. Training discovers useful in-between ideas on its own. We labeled these so you can see the kind of thing hidden layers learn.</p>`,
    mount(st, done) {
      const IN = [{ k: "wings", label: "Has wings" }, { k: "scales", label: "Has scales" }, { k: "fire", label: "Breathes fire" }, { k: "size", label: "Size", slider: true }, { k: "water", label: "Lives in water" }];
      const HID = [{ label: "Flier?", w: { wings: 3, size: 0.5, water: -1 }, b: -1.5 }, { label: "Reptile?", w: { scales: 3, water: 0.5, wings: -0.5 }, b: -1.5 }, { label: "Dangerous?", w: { fire: 4, size: 2 }, b: -2.5 }];
      const OUT = { label: "Dragon?", w: [2.5, 2.5, 3], b: -5 };
      const PRE = {
        "Dragon": { wings: 1, scales: 1, fire: 1, size: 0.9, water: 0 }, "Bird": { wings: 1, scales: 0, fire: 0, size: 0.2, water: 0 },
        "Crocodile": { wings: 0, scales: 1, fire: 0, size: 0.6, water: 1 }, "Griffin": { wings: 1, scales: 0, fire: 0, size: 0.7, water: 0 },
        "Fire lizard": { wings: 0, scales: 1, fire: 1, size: 0.1, water: 0 }, "Sea serpent": { wings: 0, scales: 1, fire: 0, size: 0.9, water: 1 }
      };
      const W = 600, H = 420;
      let x = Object.assign({}, PRE.Dragon); const tried = new Set();

      /* Every neuron has a real position in 3D. Column 0 is inputs, 1 is hidden, 2 is output. */
      const nodes = [
        ...IN.map((n, i) => ({ id: "i" + i, L: 0, label: n.label, x: -200, y: (i - 2) * 70, z: [45, -40, 50, -45, 35][i], r: 17 })),
        ...HID.map((n, j) => ({ id: "h" + j, L: 1, label: n.label, x: 0, y: (j - 1) * 112, z: [-70, 80, -60][j], r: 22 })),
        { id: "o", L: 2, label: OUT.label, x: 200, y: 0, z: 0, r: 30 }
      ];
      const at = id => nodes.findIndex(n => n.id === id);
      const edges = [];
      HID.forEach((h, j) => IN.forEach((inp, i) => { if (h.w[inp.k] != null) edges.push({ a: at("i" + i), b: at("h" + j), w: h.w[inp.k], L: 0 }); }));
      HID.forEach((h, j) => edges.push({ a: at("h" + j), b: at("o"), w: OUT.w[j], L: 1 }));

      st.innerHTML = `
        <div class="lab-grid">
          <div class="lab-vis">
            <canvas class="lab-cv net3d-cv" tabindex="0" role="img" aria-label="A 3D neural network with five inputs, three hidden neurons, and one output. Drag it, or use the arrow keys, to turn it."></canvas>
            <p class="lab-cap" id="netInfo" aria-live="polite">Drag to turn the network. Tap a neuron to see the math inside it.</p>
            <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="netSend">Send a signal</button><button type="button" class="btn btn-ghost btn-sm" id="netSpin"></button></div>
          </div>
          <div class="lab-side">
            <div class="lab-ctl"><span class="lab-lbl">Choose a creature</span><div class="chip-row" id="netPre">${Object.keys(PRE).map(k => `<button type="button" class="chip" data-p="${k}">${k}</button>`).join("")}</div></div>
            <div class="lab-ctl"><span class="lab-lbl">Or set the features yourself</span>
              <div class="toggles" id="netTog">${IN.filter(i => !i.slider).map(i => `<button type="button" class="tog" data-k="${i.k}" aria-pressed="false">${i.label}</button>`).join("")}</div>
              <label class="lab-lbl" for="netSize">Size <b id="netSizeV"></b></label><input type="range" id="netSize" min="0" max="1" step="0.05" value="0.9">
            </div>
            <div class="net-out"><span class="lab-lbl">Network's answer</span><strong id="netPct">0%</strong><div class="meter big"><span id="netMeter"></span></div><p class="lab-verdict" id="netVerdict"></p></div>
            <div class="lab-ctl"><span class="lab-lbl">See the math in a neuron</span><div class="chip-row" id="netMath">${[...HID.map((h, j) => ["h" + j, h.label]), ["o", OUT.label]].map(([id, l]) => `<button type="button" class="chip" data-n="${id}">${l}</button>`).join("")}</div></div>
          </div>
        </div>`;
      const cv = $(".lab-cv", st);
      let ctx = null, raf = null, last = 0, clock = 0, base = -0.35, ax = 0.12, moving = !reduced, drag = null, sig = null, picked = null;

      const forward = () => {
        const xs = IN.map(i => x[i.k]);
        const hz = HID.map(h => IN.reduce((s, inp) => s + (h.w[inp.k] || 0) * x[inp.k], h.b)), ha = hz.map(sigm);
        const oz = ha.reduce((s, a, j) => s + OUT.w[j] * a, OUT.b);
        return { xs, hz, ha, oz, oa: sigm(oz) };
      };
      const levels = f => [...f.xs, ...f.ha, f.oa];
      const ay = () => base + Math.sin(clock * 0.5) * 0.4;
      const project = n => {
        const cy = Math.cos(ay()), sy = Math.sin(ay()), cx = Math.cos(ax), sx = Math.sin(ax);
        const x1 = n.x * cy + n.z * sy, z1 = -n.x * sy + n.z * cy;
        const y1 = n.y * cx - z1 * sx, z2 = n.y * sx + z1 * cx;
        const f = 620 / (620 + z2);
        return { x: x1 * f, y: y1 * f, f, z: z2 };
      };
      /* Shrinks the picture a little when a turn would push a neuron out of the frame. */
      const place = () => {
        const P = nodes.map(project);
        const s = Math.min(1, ...P.map(p => (H / 2 - 48) / Math.max(1, Math.abs(p.y))), ...P.map(p => (W / 2 - 62) / Math.max(1, Math.abs(p.x))));
        return P.map(p => ({ x: W / 2 + p.x * s, y: H / 2 - 10 + p.y * s, f: p.f * s, z: p.z }));
      };
      const draw = () => {
        if (!ctx) return;
        const f = forward(), lv = levels(f), P = place();
        const fs = clamp(14 * 600 / (cv.clientWidth || 600) * 0.8, 14, 22);
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = LC.bg; ctx.fillRect(0, 0, W, H);
        edges.forEach(e => {
          const a = P[e.a], b = P[e.b], flow = lv[e.a] * Math.abs(e.w);
          const lit = !picked || nodes[e.b].id === picked;
          ctx.globalAlpha = (0.16 + Math.min(0.8, flow / 3)) * (lit ? 1 : 0.25);
          ctx.strokeStyle = e.w > 0 ? LC.gold : LC.blue;
          ctx.lineWidth = (1 + Math.abs(e.w)) * (a.f + b.f) / 2;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.globalAlpha = 1;
          if (sig && Math.floor(sig.t) === e.L && flow > 0.05) {
            const t = sig.t - e.L;
            ctx.beginPath(); ctx.arc(lerp(a.x, b.x, t), lerp(a.y, b.y, t), 4 + Math.min(4, flow), 0, 7);
            ctx.fillStyle = "#fff"; ctx.shadowColor = e.w > 0 ? LC.gold : LC.blue; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
          }
        });
        nodes.map((_, i) => i).sort((a, b) => P[b].z - P[a].z).forEach(i => {
          const n = nodes[i], p = P[i], r = n.r * p.f, v = lv[i];
          const g = ctx.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.1, p.x, p.y, r);
          g.addColorStop(0, "#fff3cf"); g.addColorStop(0.55, LC.gold); g.addColorStop(1, "#8a5a1c");
          ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = "#1b1f3a"; ctx.fill();
          ctx.globalAlpha = 0.1 + v * 0.9; ctx.fillStyle = g;
          if (v > 0.6) { ctx.shadowColor = LC.gold; ctx.shadowBlur = 16; }
          ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
          ctx.lineWidth = picked === n.id ? 4 : 2; ctx.strokeStyle = picked === n.id ? "#fff" : LC.gold; ctx.stroke();
          ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.strokeStyle = "#0b0d1c";
          const val = n.L === 0 ? (IN[i].slider ? v.toFixed(1) : v ? "yes" : "no") : n.L === 1 ? v.toFixed(2) : Math.round(v * 100) + "%";
          ctx.font = `700 ${Math.round(fs * 0.85)}px 'IBM Plex Mono', monospace`; ctx.lineWidth = 3; ctx.fillStyle = "#fff";
          ctx.strokeText(val, p.x, p.y + fs * 0.3); ctx.fillText(val, p.x, p.y + fs * 0.3);
          ctx.font = `700 ${Math.round(fs)}px 'Alegreya Sans', sans-serif`; ctx.lineWidth = 4; ctx.fillStyle = "#f5ead0";
          ctx.strokeText(n.label, p.x, p.y + r + fs); ctx.fillText(n.label, p.x, p.y + r + fs);
        });
      };
      const loop = now => {
        const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
        if (moving && !drag) clock += dt;
        if (sig) { sig.t += dt * 1.3; if (sig.t >= 2) { sig = null; sfx.tone(300 + forward().oa * 600, "triangle", 0.15, 0.05); } }
        draw();
        raf = moving || sig ? requestAnimationFrame(loop) : null;
      };
      const wake = () => { if (raf) return; last = performance.now(); raf = requestAnimationFrame(loop); };
      const send = () => { if (reduced) { draw(); return; } sig = { t: 0 }; wake(); };

      const update = () => {
        const f = forward();
        $$(".tog", st).forEach(b => { const on = !!x[b.dataset.k]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
        $("#netSize", st).value = x.size; $("#netSizeV", st).textContent = x.size < 0.34 ? "small" : x.size < 0.67 ? "medium" : "huge";
        $("#netPct", st).textContent = Math.round(f.oa * 100) + "% dragon";
        const meter = $("#netMeter", st); meter.style.width = (f.oa * 100) + "%"; meter.style.background = f.oa > 0.7 ? "linear-gradient(90deg,#a8731f,#f6cf7a)" : f.oa < 0.3 ? "linear-gradient(90deg,#2b4f9e,#8fb3ff)" : "linear-gradient(90deg,#8b6fd6,#b9a6ff)";
        $("#netVerdict", st).textContent = f.oa > 0.7 ? "🐉 Definitely a dragon!" : f.oa < 0.3 ? "Not a dragon." : "Unsure: the evidence is mixed.";
        if (picked) explainNode(picked);
        draw();
      };
      const mathOf = id => {
        const f = forward();
        if (id[0] === "i") { const i = +id.slice(1); return `Input "${IN[i].label}" = ${f.xs[i].toFixed(2)}. Inputs are just numbers describing the creature.`; }
        const signed = v => `${v < 0 ? "−" : "+"} ${Math.abs(v)}`;
        if (id[0] === "h") { const j = +id.slice(1), h = HID[j]; return `${h.label} = sigmoid(` + Object.entries(h.w).map(([k, wv]) => `${wv < 0 ? "−" + -wv : wv}×${x[k].toFixed(2)}`).join(" + ") + ` ${signed(h.b)}) = sigmoid(${f.hz[j].toFixed(2)}) = ${f.ha[j].toFixed(2)}`; }
        return `Dragon? = sigmoid(` + OUT.w.map((wv, j) => `${wv}×${f.ha[j].toFixed(2)}`).join(" + ") + ` ${signed(OUT.b)}) = sigmoid(${f.oz.toFixed(2)}) = ${f.oa.toFixed(2)}`;
      };
      const explainNode = id => {
        picked = id; $("#netInfo", st).textContent = mathOf(id);
        $$("#netMath .chip", st).forEach(b => b.classList.toggle("on", b.dataset.n === id));
      };
      const test = key => { tried.add(key); if (tried.size >= 3) done("You've watched the network judge three creatures. Notice how the hidden layer builds bigger ideas from simple features."); };

      $$("#netPre .chip", st).forEach(b => b.addEventListener("click", () => {
        x = Object.assign({}, PRE[b.dataset.p]);
        $$("#netPre .chip", st).forEach(c => c.classList.toggle("on", c === b));
        sfx.click(); update(); send(); test(b.dataset.p);
      }));
      const clearChips = () => $$("#netPre .chip", st).forEach(c => c.classList.remove("on"));
      $$(".tog", st).forEach(b => b.addEventListener("click", () => { x[b.dataset.k] = x[b.dataset.k] ? 0 : 1; clearChips(); sfx.click(); update(); send(); test("custom-" + b.dataset.k + x[b.dataset.k]); }));
      $("#netSize", st).addEventListener("input", e => { x.size = +e.target.value; clearChips(); update(); });
      $$("#netMath .chip", st).forEach(b => b.addEventListener("click", () => { sfx.click(); explainNode(b.dataset.n); draw(); }));
      $("#netSend", st).addEventListener("click", () => { sfx.zap(); send(); $("#netInfo", st).textContent = "The white dots are signals. Bigger dots push harder on the next neuron."; });
      const spinLabel = () => { $("#netSpin", st).textContent = moving ? "Pause motion" : "Start motion"; };
      $("#netSpin", st).addEventListener("click", () => { moving = !moving; sfx.click(); spinLabel(); wake(); });

      const turn = (dx, dy) => { base += dx; ax = clamp(ax + dy, -1.2, 1.2); draw(); };
      cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, far: 0 }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener("pointermove", e => {
        if (!drag) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.hypot(dx, dy);
        turn(dx * 0.01, dy * 0.01);
      });
      cv.addEventListener("pointerup", e => {
        const tap = drag && drag.far < 6; drag = null;
        if (!tap) return;
        const p = toLogical(cv, e, W, H);
        const P = place(), near = nodes.map((n, i) => { const q = P[i]; return { n, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0];
        if (near.d < 34) { sfx.click(); explainNode(near.n.id); } else { picked = null; $$("#netMath .chip", st).forEach(b => b.classList.remove("on")); }
        draw();
      });
      cv.addEventListener("pointercancel", () => { drag = null; });
      cv.addEventListener("keydown", e => {
        const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
        if (k) { e.preventDefault(); turn(...k); }
      });
      st.hood = () => ["h0", "h1", "h2", "o"].map(id => `<code>${esc(mathOf(id))}</code>`).join("") + "<p>sigmoid(z) = 1 / (1 + e<sup>−z</sup>). It squeezes any total into a number between 0 and 1. The last number in each bracket is the bias.</p>";

      const resize = () => { ctx = fitCanvas(cv, W, H); draw(); };
      $("#netPre .chip", st).classList.add("on");
      spinLabel(); update();
      requestAnimationFrame(() => { resize(); wake(); });
      window.addEventListener("resize", resize);
      return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
    }
  },

  {
    id: "cluster", name: "Finding Groups Without Labels", icon: "compass", wing: "foundations", chamber: "gatehouse",
    what: "Watch unsupervised learning discover hidden villages on a map, with nobody telling it the answers.",
    goal: "Run the algorithm until the banners stop moving.",
    tryList: [
      "Press <b>One step</b> a few times and watch each banner march to the center of its group.",
      "Set the number of banners to <b>2</b> or <b>5</b>. What happens when it doesn't match the real number of villages?",
      "Press <b>Drop new banners</b> and run again. Do you always get the same groups?",
      "Press <b>New villages</b> for a fresh map."
    ],
    explain: `<p>The cottages on this map have <strong>no labels</strong>. Nobody tells the computer which village each one belongs to. This is <strong>unsupervised learning</strong>: the machine has to find the groups itself.</p>
      <p>The method shown is called <strong>k-means clustering</strong>. It repeats two simple moves: (1) every cottage joins its nearest banner, then (2) every banner moves to the center of the cottages that joined it. When the banners stop moving, the groups are found.</p>
      <p>Notice that <em>you</em> choose how many groups (k) to look for. Pick the wrong number and the algorithm still gives an answer, just not a sensible one. Real data scientists test several values.</p>`,
    mount(st, done) {
      const W = 600, H = 420, COL = [LC.gold, LC.crimson, LC.blue, LC.green, LC.violet];
      st.innerHTML = `
        <div class="lab-grid">
          <div class="lab-vis"><canvas class="lab-cv" aria-label="Map of unlabeled cottages and moving group banners"></canvas><p class="lab-cap" id="kCap">Each dot is a cottage. The big circles are banners.</p></div>
          <div class="lab-side">
            <div class="lab-ctl"><label class="lab-lbl" for="kK">Number of banners (k) <b id="kKV">3</b></label><input type="range" id="kK" min="2" max="5" step="1" value="3"></div>
            <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="kStep">One step</button><button type="button" class="btn btn-gold btn-sm" id="kRun">▶ Run</button></div>
            <div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" id="kDrop">Drop new banners</button><button type="button" class="btn btn-ghost btn-sm" id="kNew">New villages</button></div>
            <div class="stats3"><div class="stat"><span>Steps</span><strong id="kSteps">0</strong></div><div class="stat"><span>Avg. distance to banner</span><strong id="kSpread">–</strong></div><div class="stat"><span>Status</span><strong id="kStatus">Ready</strong></div></div>
            <div class="lab-chart"><span class="lab-lbl">Average distance over steps (lower = tighter groups)</span><canvas class="lab-mini" id="kChart"></canvas></div>
          </div>
        </div>`;
      const cv = $(".lab-cv", st); let ctx;
      let pts = [], cents = [], k = 3, steps = 0, hist = [], anim = null, running = false, timer = null, converged = false;
      const village = () => {
        pts = []; const r = Math.random; const centers = [];
        while (centers.length < 3) { const c = { x: 90 + r() * 420, y: 80 + r() * 260 }; if (centers.every(o => Math.hypot(o.x - c.x, o.y - c.y) > 170)) centers.push(c); }
        centers.forEach(c => { for (let i = 0; i < 22; i++) pts.push({ x: clamp(c.x + gauss(r) * 38, 14, W - 14), y: clamp(c.y + gauss(r) * 38, 14, H - 14), g: -1 }); });
      };
      const drop = () => { cents = Array.from({ length: k }, () => ({ x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 80), trail: [] })); pts.forEach(p => { p.g = -1; }); steps = 0; hist = []; converged = false; stopRun(); };
      const spread = () => { const a = pts.filter(p => p.g >= 0); return a.length ? a.reduce((s, p) => s + Math.hypot(p.x - cents[p.g].x, p.y - cents[p.g].y), 0) / a.length : null; };
      const draw = () => {
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = LC.bg; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = LC.grid; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        pts.forEach(p => { if (p.g < 0) return; ctx.strokeStyle = COL[p.g] + "33"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(cents[p.g].x, cents[p.g].y); ctx.stroke(); });
        cents.forEach((c, i) => { if (c.trail.length) { ctx.strokeStyle = COL[i]; ctx.setLineDash([4, 5]); ctx.lineWidth = 2; ctx.beginPath(); c.trail.forEach((t, j) => j ? ctx.lineTo(t.x, t.y) : ctx.moveTo(t.x, t.y)); ctx.lineTo(c.x, c.y); ctx.stroke(); ctx.setLineDash([]); } });
        pts.forEach(p => {
          ctx.fillStyle = p.g < 0 ? "#8d88a6" : COL[p.g];
          ctx.beginPath(); ctx.moveTo(p.x, p.y - 7); ctx.lineTo(p.x + 6, p.y - 1); ctx.lineTo(p.x + 6, p.y + 6); ctx.lineTo(p.x - 6, p.y + 6); ctx.lineTo(p.x - 6, p.y - 1); ctx.closePath(); ctx.fill();
        });
        cents.forEach((c, i) => {
          ctx.save(); ctx.translate(c.x, c.y);
          ctx.shadowColor = COL[i]; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fillStyle = "#0b0d1c"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = COL[i]; ctx.stroke(); ctx.shadowBlur = 0;
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-3, 8); ctx.lineTo(-3, -8); ctx.stroke();
          ctx.fillStyle = COL[i]; ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(8, -4); ctx.lineTo(-3, 0); ctx.fill();
          ctx.restore();
        });
        const s = spread();
        $("#kSteps", st).textContent = steps; $("#kSpread", st).textContent = s == null ? "–" : s.toFixed(1) + " px";
        $("#kStatus", st).textContent = converged ? "Settled ✓" : steps ? "Moving…" : "Ready";
        miniChart($("#kChart", st), [{ data: hist, color: LC.teal }]);
      };
      const step = () => {
        if (anim || converged) return;
        pts.forEach(p => { let bi = 0, bd = 1e9; cents.forEach((c, i) => { const d = Math.hypot(p.x - c.x, p.y - c.y); if (d < bd) { bd = d; bi = i; } }); p.g = bi; });
        const targets = cents.map((c, i) => { const mem = pts.filter(p => p.g === i); return mem.length ? { x: mem.reduce((s, p) => s + p.x, 0) / mem.length, y: mem.reduce((s, p) => s + p.y, 0) / mem.length } : { x: c.x, y: c.y }; });
        const move = Math.max(...cents.map((c, i) => Math.hypot(targets[i].x - c.x, targets[i].y - c.y)));
        steps++; sfx.tone(500 + steps * 20, "triangle", 0.08, 0.03);
        if (move < 0.5) {
          converged = true; hist.push(spread()); draw(); stopRun(); sfx.good();
          $("#kCap", st).textContent = k === 3 ? "The banners stopped moving. The algorithm found the three villages without ever seeing a label!" : `The banners settled, but with k = ${k} the groups don't match the real villages. Choosing k matters!`;
          done("The banners settled. You just watched unsupervised learning find groups on its own.");
          return;
        }
        const from = cents.map(c => ({ x: c.x, y: c.y })), t0 = performance.now(), dur = reduced ? 1 : 550;
        cents.forEach((c, i) => c.trail.push({ x: from[i].x, y: from[i].y }));
        const tick = now => {
          const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
          cents.forEach((c, i) => { c.x = lerp(from[i].x, targets[i].x, e); c.y = lerp(from[i].y, targets[i].y, e); });
          draw();
          if (t < 1) anim = requestAnimationFrame(tick); else { anim = null; hist.push(spread()); draw(); }
        };
        anim = requestAnimationFrame(tick);
      };
      function stopRun() { running = false; clearInterval(timer); const b = $("#kRun", st); if (b) b.textContent = "▶ Run"; }
      $("#kStep", st).addEventListener("click", () => { stopRun(); step(); });
      $("#kRun", st).addEventListener("click", () => {
        if (running) { stopRun(); return; }
        if (converged) drop();
        running = true; $("#kRun", st).textContent = "❚❚ Pause"; step(); timer = setInterval(() => { if (converged) stopRun(); else step(); }, 750);
      });
      $("#kDrop", st).addEventListener("click", () => { sfx.click(); drop(); $("#kCap", st).textContent = "New banners dropped at random spots. Press One step or Run."; draw(); });
      $("#kNew", st).addEventListener("click", () => { sfx.click(); village(); drop(); $("#kCap", st).textContent = "A fresh map of unlabeled cottages."; draw(); });
      $("#kK", st).addEventListener("input", e => { k = +e.target.value; $("#kKV", st).textContent = k; drop(); draw(); });
      const resize = () => { ctx = fitCanvas(cv, W, H); draw(); };
      st.hood = () => {
        const p = pts[0], ds = cents.map(q => Math.hypot(p.x - q.x, p.y - q.y)), b = ds.indexOf(Math.min(...ds));
        return `<p>Take one cottage at (${p.x.toFixed(0)}, ${p.y.toFixed(0)}). Its distance to each banner is √(Δx² + Δy²).</p>
          ${ds.map((d, i) => `<code>banner ${i + 1} at (${cents[i].x.toFixed(0)}, ${cents[i].y.toFixed(0)}): distance ${d.toFixed(1)}${i === b ? " ← nearest" : ""}</code>`).join("")}
          <p>Each banner then moves to the average position of its cottages.</p>
          <code>${steps ? "cottages per banner: " + cents.map((_, i) => pts.filter(q => q.g === i).length).join(", ") : "press One step to assign the cottages"}</code>`;
      };
      village(); drop(); requestAnimationFrame(resize);
      window.addEventListener("resize", resize);
      return () => { stopRun(); cancelAnimationFrame(anim); window.removeEventListener("resize", resize); };
    }
  },

  {
    id: "governance", name: "AI Governance Board", icon: "scales", wing: "ethics", chamber: "court",
    what: "Sit on the governance board. Sort real AI systems into EU AI Act risk tiers and learn why each one belongs there.",
    goal: "Sort at least 6 of the 8 AI systems into the correct risk tier.",
    tryList: [
      "Read the AI system on the card. Ask what could go wrong for a real person.",
      "Choose a tier: <b>Banned</b>, <b>High risk</b>, <b>Limited risk</b>, or <b>Minimal risk</b>.",
      "Read the reason after each choice, even when you are right.",
      "Aim for 6 of 8. Then compare your reasoning with the EU AI Act table in the Royal Court."
    ],
    explain: `<p>Governance is the set of rules and checks that decide how AI can be built and used. The EU AI Act sorts AI systems into <strong>four risk tiers</strong>. The greater the risk to people, the stricter the rules.</p>
      <ul>
        <li><strong>Banned:</strong> uses that cross a clear line, such as government social scoring.</li>
        <li><strong>High risk:</strong> systems that affect opportunities, such as grading or hiring. They need testing, documentation, and human oversight.</li>
        <li><strong>Limited risk:</strong> systems people must be told about, such as chatbots and deepfakes.</li>
        <li><strong>Minimal risk:</strong> most everyday tools, such as spam filters.</li>
      </ul>
      <p>This is a simplified practice model. It is not legal advice.</p>`,
    mount(st, done) {
      const TIERS = [["ban", "Banned"], ["high", "High risk"], ["limited", "Limited risk"], ["min", "Minimal risk"]];
      const CASES = [
        { text: "A spam filter that moves junk email into a separate folder.", tier: "min", why: "Spam filters are everyday tools with low risk to people's rights. They have few extra rules." },
        { text: "A government system that gives every citizen a score and limits their rights based on that score.", tier: "ban", why: "Social scoring by public authorities is banned under the EU AI Act." },
        { text: "An AI tool that grades final exams for a high school.", tier: "high", why: "Systems that evaluate learning affect a student's future, so they are high risk." },
        { text: "A chatbot on a shopping website that answers customer questions.", tier: "limited", why: "People must be told they are talking to an AI, so this is limited risk." },
        { text: "An AI system that screens job applicants' résumés and ranks them for interviews.", tier: "high", why: "Hiring decisions affect people's livelihoods, so this system is high risk." },
        { text: "Enemy characters in a video game that move around a map.", tier: "min", why: "Game characters carry little risk, so they have few extra rules." },
        { text: "A realistic AI-made video of a real person saying something they never said, shared online.", tier: "limited", why: "Deepfakes must be clearly labeled so people know the content is AI-made. That makes this limited risk." },
        { text: "An app that uses hidden techniques to manipulate people into harming themselves.", tier: "ban", why: "Manipulative systems that cause harm are banned." }
      ];
      st.innerHTML = `
        <div class="lab-grid">
          <div class="lab-vis">
            <p class="lab-lbl" id="gvCount">Case 1 of ${CASES.length}</p>
            <div id="gvCard" style="padding:18px;border-radius:12px;background:rgba(0,0,0,.25);min-height:120px;line-height:1.5"></div>
            <div id="gvTiers" class="btn-row" style="margin-top:12px;flex-wrap:wrap"></div>
            <div id="gvWhy" aria-live="polite" style="margin-top:12px;min-height:60px;line-height:1.5"></div>
          </div>
          <div class="lab-side">
            <div class="stat"><span>Correct so far</span><strong id="gvScore">0 of ${CASES.length}</strong></div>
            <p class="lab-cap" style="margin-top:10px">Choose a tier for each system. The answer and reason appear right after you choose.</p>
          </div>
        </div>`;
      const $g = s => $(s, st);
      let i = 0, right = 0, finished = false;
      const addNext = label => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "btn btn-gold btn-sm"; b.textContent = label;
        b.addEventListener("click", () => {
          if (label.startsWith("See")) finish(); else if (label === "Restart") restart(); else { i++; draw(); }
        });
        $g("#gvWhy").appendChild(b);
      };
      const draw = () => {
        const c = CASES[i];
        $g("#gvCount").textContent = `Case ${i + 1} of ${CASES.length}`;
        $g("#gvCard").textContent = c.text;
        $g("#gvWhy").innerHTML = "";
        $g("#gvTiers").innerHTML = TIERS.map(([k, l]) => `<button type="button" class="btn btn-ghost btn-sm" data-t="${k}">${l}</button>`).join("");
        $(`#gvTiers`, st).querySelectorAll("[data-t]").forEach(b => b.addEventListener("click", () => pick(b.dataset.t)));
      };
      const pick = k => {
        const c = CASES[i];
        const ok = k === c.tier;
        if (ok) right++;
        const label = TIERS.find(t => t[0] === c.tier)[1];
        $g("#gvWhy").innerHTML = `<p><b>${ok ? "Correct." : "Not quite."}</b> The tier is <b>${label}</b>. ${esc(c.why)}</p>`;
        $g("#gvScore").textContent = `${right} of ${CASES.length}`;
        $g("#gvTiers").querySelectorAll("[data-t]").forEach(b => { b.disabled = true; b.style.opacity = b.dataset.t === c.tier ? "1" : ".5"; });
        addNext(i < CASES.length - 1 ? "Next case" : "See results");
      };
      const finish = () => {
        const passed = right >= 6;
        $g("#gvCard").textContent = `You placed ${right} of ${CASES.length} systems in the correct tier.`;
        $g("#gvTiers").innerHTML = "";
        $g("#gvWhy").innerHTML = passed
          ? "<p>Good work. Governance sorts systems by how much they can harm people, then sets rules to match.</p>"
          : "<p>Not yet. Reread the four tiers in the explanation, then try again.</p>";
        if (passed) {
          if (!finished) { finished = true; done("You sorted AI systems by risk to people, the way the EU AI Act does."); }
        } else addNext("Restart");
      };
      st.hood = () => {
        const answered = i + ($g("#gvTiers [data-t]:disabled") || !$g("#gvTiers [data-t]") ? 1 : 0);
        return `<p>There is no neural network here. The tiers come from rules that people wrote, so the "math" is a lookup table and a score.</p>
          ${TIERS.map(([k, l]) => `<code>${l}: ${CASES.slice(0, answered).filter(c => c.tier === k).length} of the systems seen so far</code>`).join("")}
          <code>your accuracy = ${right} ÷ ${answered} answered = ${answered ? Math.round(right / answered * 100) : 0}%</code>`;
      };
      const restart = () => { i = 0; right = 0; $g("#gvScore").textContent = `0 of ${CASES.length}`; draw(); };
      draw();
    }
  }
];

const lab = {
  cur: null, cleanup: null,
  explored(id) { return !!store.s.awarded["lab-" + id]; },

  render() {
    if (!this.cur) {
      try { this.cur = localStorage.getItem("nexus_lab_last") || LAB_MODELS[0].id; } catch (e) { this.cur = LAB_MODELS[0].id; }
      if (!LAB_MODELS.some(m => m.id === this.cur)) this.cur = LAB_MODELS[0].id;
    }
    this.renderPicker();
    this.open(this.cur, false);
    router.onLeave(() => this.unmount());
  },

  renderPicker() {
    const n = LAB_MODELS.filter(m => this.explored(m.id)).length;
    $("#labCount").textContent = `${n} of ${LAB_MODELS.length} experiments done`;
    $("#labMeter").style.width = (n / LAB_MODELS.length * 100) + "%";
    $("#labPicker").innerHTML = LAB_MODELS.map((m, i) => {
      const w = WINGS.find(x => x.id === m.wing);
      return `<button type="button" class="lab-card ${m.id === this.cur ? "on" : ""} ${this.explored(m.id) ? "done" : ""}" data-id="${m.id}" style="--wc:${w.color}" aria-pressed="${m.id === this.cur}">
        <span class="lab-card-ico">${icon(m.icon)}</span>
        <span class="lab-card-txt"><small>Experiment ${i + 1} · ${esc(w.short)}</small><strong>${esc(m.name)}</strong></span>
        <span class="lab-card-check" aria-label="${this.explored(m.id) ? "explored" : ""}">${this.explored(m.id) ? icon("check") : ""}</span></button>`;
    }).join("");
    $$("#labPicker .lab-card").forEach(b => b.addEventListener("click", () => { sfx.click(); this.open(b.dataset.id, true); }));
  },

  unmount() { if (this.cleanup) { this.cleanup(); this.cleanup = null; } },

  open(id, scroll) {
    this.unmount();
    this.cur = id;
    try { localStorage.setItem("nexus_lab_last", id); } catch (e) {  }
    $$("#labPicker .lab-card").forEach(b => { b.classList.toggle("on", b.dataset.id === id); b.setAttribute("aria-pressed", String(b.dataset.id === id)); });
    const m = LAB_MODELS.find(x => x.id === id), idx = LAB_MODELS.indexOf(m);
    const w = WINGS.find(x => x.id === m.wing), ch = CHAMBERS.find(c => c.id === m.chamber);
    const panel = $("#labPanel");
    panel.style.setProperty("--wc", w.color);
    panel.innerHTML = `
      <div class="lab-head">
        <span class="lab-head-ico">${icon(m.icon)}</span>
        <div><p class="eyebrow">Experiment ${idx + 1} of ${LAB_MODELS.length} · ${esc(w.short)}</p><h3>${esc(m.name)}</h3><p>${esc(m.what)}</p></div>
      </div>
      <div class="lab-goal ${this.explored(id) ? "met" : ""}" id="labGoal"><span class="lab-goal-ico">${icon(this.explored(id) ? "check" : "target")}</span><span id="labGoalText"><b>${this.explored(id) ? "Goal complete:" : "Goal (+15 gold):"}</b> ${esc(m.goal)}</span></div>
      <div class="lab-notes lab-steps">
        <div class="lab-try"><h4>Follow these steps</h4><ol>${m.tryList.map(t => `<li>${t}</li>`).join("")}</ol></div>
      </div>
      <div class="lab-stage" id="labStage"></div>
      <details class="hood" id="labHood"><summary><span>Under the hood: show the live math</span></summary><div class="hood-body" id="hoodBody"></div></details>
      <div class="lab-notes lab-why">
        <div class="lab-explain"><h4>What's happening</h4>${m.explain}
          <a class="lab-link" href="#/chamber/${ch.id}">Learn more in Lesson ${ch.num}: ${esc(ch.name)} →</a></div>
      </div>
      <div class="lab-nav">
        <button type="button" class="btn btn-ghost btn-sm" id="labPrev" ${idx === 0 ? "disabled" : ""}>← ${idx > 0 ? esc(LAB_MODELS[idx - 1].name) : ""}</button>
        <button type="button" class="btn btn-gold btn-sm" id="labNext" ${idx === LAB_MODELS.length - 1 ? "disabled" : ""}>${idx < LAB_MODELS.length - 1 ? esc(LAB_MODELS[idx + 1].name) : ""} →</button>
      </div>`;
    $("#labPrev").addEventListener("click", () => { if (idx > 0) { sfx.click(); this.open(LAB_MODELS[idx - 1].id, true); } });
    $("#labNext").addEventListener("click", () => { if (idx < LAB_MODELS.length - 1) { sfx.click(); this.open(LAB_MODELS[idx + 1].id, true); } });
    let finished = false;
    const done = msg => {
      if (finished) return;
      finished = true;
      const goal = $("#labGoal");
      if (!goal) return;
      goal.classList.add("met");
      $(".lab-goal-ico", goal).innerHTML = icon("check");
      $("#labGoalText").innerHTML = `<b>Goal complete!</b> ${esc(msg)}`;
      if (game.award("lab-" + id, 15, goal)) { sfx.fanfare(); this.renderPicker(); }
    };
    const stop = m.mount($("#labStage"), done);
    const helpers = typeof labExtras === "undefined" ? null : labExtras.attach(id, () => finished || this.explored(id));
    this.cleanup = () => { if (stop) stop(); if (helpers) helpers(); };
    if (scroll) panel.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
};
