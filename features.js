"use strict";
/* Judge's quick tour, hands-on battle challenges, battle recap, companion hints,
   live lab math, and small touches of motion. Loaded after enhance.js. */

/* ---------- Hands-on battle challenges (one each for lessons 4, 6, and 7) ---------- */
const BATTLE_TASKS = [
  {
    id: "task-temp", ch: "greathall", mech: true, choices: [], correct: 0,
    attack: "Fever of False Words", desc: "Vortigrax has turned his chatbot's temperature far too high, and it is babbling nonsense.",
    q: "Drag the temperature down until \"Paris\" has at least a 95% chance. Then cast your spell.",
    why: "Low temperature makes a model pick its likeliest word. That only helps when the likeliest word is right, so you still check facts.",
    mount(box, answer) {
      const words = [["Paris", 5], ["Rome", 2.6], ["a turnip", 1.6], ["dragons", 1.2]];
      box.innerHTML = `
        <div class="task">
          <p class="task-line">“The capital of France is <b id="tkWord"></b>”</p>
          <div class="task-bars">${words.map(([w], i) => `<div class="task-bar"><span>${w}</span><span class="meter"><span id="tkB${i}"></span></span><b id="tkP${i}"></b></div>`).join("")}</div>
          <label class="lab-lbl" for="tkTemp">Temperature <b id="tkT"></b></label>
          <input type="range" id="tkTemp" min="0.2" max="2.5" step="0.05" value="2.5">
          <button type="button" class="btn btn-gold" id="tkGo">Cast the cooling spell</button>
        </div>`;
      const chance = t => { const e = words.map(([, s]) => Math.exp(s / t)), sum = e.reduce((a, b) => a + b, 0); return e.map(v => v / sum); };
      const draw = () => {
        const t = +$("#tkTemp").value, p = chance(t);
        $("#tkT").textContent = t.toFixed(2);
        p.forEach((v, i) => { $("#tkB" + i).style.width = v * 100 + "%"; $("#tkP" + i).textContent = Math.floor(v * 100) + "%"; });
        /* Shows a wrong word while the wrong words still have a real chance. */
        $("#tkWord").textContent = p[0] >= 0.95 ? "Paris." : p[0] > 0.75 ? "Paris... or Rome?" : "a turnip, or dragons!";
        return p[0];
      };
      $("#tkTemp").addEventListener("input", draw);
      $("#tkGo").addEventListener("click", () => answer(draw() >= 0.95));
      draw();
    }
  },
  {
    id: "task-cite", ch: "scriptorium", mech: true, choices: [], correct: 0,
    attack: "Scroll of Phantom Sources", desc: "Vortigrax's essay lists three sources. He made one of them up.",
    q: "Look up the sources in the royal library. Then burn the fake one.",
    why: "AI can invent sources that look perfect. Searching for each one is how you catch them.",
    mount(box, answer) {
      const src = shuffle([
        { t: "M. Alder, “Mapping the Old Kingdom Roads,” Castle Records, 2018", real: true },
        { t: "T. Rowe, “How Ravens Carry Letters,” Journal of Sky Post, 2020", real: true },
        { t: "Dr. V. Ember, “Dragons Are Never Wrong,” Annals of Perfect Truth, 2023", real: false, alt: "Dr. L. Fenn, “A Short History of Dragon Weather,” Northern Review, 2021" }
      ]);
      /* Half the time the fake has an ordinary title, so looking it up is what counts. */
      const fake = src.find(s => !s.real); if (Math.random() < 0.7) fake.t = fake.alt;
      box.innerHTML = `<div class="task task-cites">${src.map((s, i) => `
        <div class="task-card" ${s.real ? "" : "data-key"}><p>${esc(s.t)}</p><p class="task-find" aria-live="polite"></p>
          <div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" data-look="${i}">Look it up</button><button type="button" class="btn btn-ember btn-sm" data-burn="${i}">Burn as fake</button></div></div>`).join("")}</div>`;
      $$("[data-look]", box).forEach(b => b.addEventListener("click", () => {
        const s = src[+b.dataset.look]; sfx.rustle();
        const out = $(".task-find", b.closest(".task-card"));
        out.textContent = s.real ? "✓ Found: same title and author" : "✗ No record of this title or author";
        out.classList.toggle("none", !s.real);
      }));
      $$("[data-burn]", box).forEach(b => b.addEventListener("click", () => answer(!src[+b.dataset.burn].real)));
    }
  },
  {
    id: "task-bias", ch: "court", mech: true, choices: [], correct: 0,
    attack: "Rigged Tournament", desc: "Vortigrax's model picks squires. One of its decisions treats two equal riders differently.",
    q: "Each card compares two riders. Flag the unfair decision.",
    why: "Both riders had the same score, and only their village was different. Comparing matched pairs is one way to test for bias.",
    mount(box, answer) {
      const pairs = shuffle([
        { a: ["Rowan", 9, "Hillside", true], b: ["Wren", 9, "Riverside", false], bad: true },
        { a: ["Ash", 8, "Hillside", true], b: ["Linden", 8, "Riverside", true] },
        { a: ["Hazel", 4, "Hillside", false], b: ["Birch", 9, "Riverside", true] }
      ]);
      const row = r => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td><td class="${r[3] ? "yes" : "no"}">${r[3] ? "Picked" : "Rejected"}</td></tr>`;
      box.innerHTML = `<div class="task task-cites">${pairs.map((p, i) => `
        <div class="task-card" ${p.bad ? "data-key" : ""}><table><thead><tr><th scope="col">Rider</th><th scope="col">Score</th><th scope="col">Village</th><th scope="col">Result</th></tr></thead><tbody>${row(p.a)}${row(p.b)}</tbody></table>
          <button type="button" class="btn btn-ember btn-sm" data-flag="${i}">Flag as unfair</button></div>`).join("")}</div>`;
      $$("[data-flag]", box).forEach(b => b.addEventListener("click", () => answer(!!pairs[+b.dataset.flag].bad)));
    }
  }
];

/* ---------- Battle recap ---------- */
const recap = {
  build(d) {
    const hist = d.hist, wings = {};
    WINGS.forEach(w => {
      const mine = hist.filter(h => CHAMBERS[game.idx(h.ch)].wing === w.id);
      wings[w.id] = [mine.filter(h => h.right).length, mine.length];
    });
    const hits = hist.filter(h => h.right).sort((a, b) => a.secs - b.secs);
    const misses = hist.filter(h => !h.right);
    const most = misses.map(h => h.ch).sort((a, b) => misses.filter(h => h.ch === b).length - misses.filter(h => h.ch === a).length)[0];
    return {
      wings, fast: hits[0] ? { name: hits[0].name, secs: +hits[0].secs.toFixed(1) } : null,
      review: most || (hits.length ? hits[hits.length - 1].ch : null), missed: misses.length > 0
    };
  },
  show(anchor, r, titled) {
    const old = $(".recap", anchor.parentNode);
    if (old) old.remove();
    if (!r) return;
    const T = s => Enh.t(s), ch = CHAMBERS[game.idx(r.review)];
    const el = document.createElement("div");
    el.className = "recap";
    el.innerHTML = `
      ${titled ? `<h3 class="sub-title">${T("Your last victory")}</h3>` : ""}
      <div class="recap-grid">
        <div class="recap-card"><span class="hud-label">${T("Correct by wing")}</span>
          ${WINGS.map(w => { const [n, t] = r.wings[w.id]; return `<div class="recap-row" style="--wc:${w.color}"><span>${esc(T(w.short))}</span><span class="meter"><span style="width:${t ? n / t * 100 : 0}%"></span></span><b>${t ? `${n}/${t}` : "–"}</b></div>`; }).join("")}</div>
        <div class="recap-card"><span class="hud-label">${T("Fastest counter-spell")}</span>
          ${r.fast ? `<strong>${r.fast.secs} s</strong><small>${esc(r.fast.name)}</small>` : "<strong>–</strong>"}</div>
        ${ch ? `<div class="recap-card"><span class="hud-label">${T("Review next")}</span><strong class="small">${esc(ch.topic)}</strong>
          <small>${T(r.missed ? "This lesson tricked you the most." : "No misses! This one took you the longest.")}</small><a href="#/chamber/${ch.id}">${T("Open the lesson")} →</a></div>` : ""}
      </div>`;
    anchor.after(el);
  }
};

/* ---------- Companions that notice when someone is stuck ---------- */
const LAB_HINTS = {
  neuron: [["prince", "Stuck? Press Train and watch the white line move. Dotted rings mark riders the neuron still gets wrong."],
    ["princess", "If training never reaches 100%, check the Field setting. A Tangled field cannot be split by one straight line."]],
  fit: [["princess", "Move the slope first until the line tilts like the dots. Then use the starting point to slide it up or down."],
    ["prince", "The slope that fits best is close to 5 points per hour. Then make the red squares as small as you can."]],
  network: [["prince", "Pick a creature and watch the dots travel. Try Bird next, and see which hidden neurons go dark."],
    ["princess", "You need three different creatures to finish. Fire lizard is a good one, because the network is unsure."]],
  cluster: [["princess", "Press Run, then wait for the banners to stop. That means the groups are found."],
    ["prince", "You can press Run again any time. Drop new banners if the groups look odd."]],
  governance: [["princess", "Ask who could be hurt if this system made a mistake. Bigger harm means a stricter tier."],
    ["prince", "Here is a rule of thumb. Decisions about school or jobs are high risk. If people just need to be told it is AI, it is limited risk."]],
  spam: [["prince", "Label all eight training messages first. The Train button turns on when every one has a label."],
    ["princess", "Would a friend or teacher really send this message? If it pushes you to click or share a password, mark it as spam."]],
  debate: [["princess", "Look for words like always, never, or every. A careful answer usually avoids them."],
    ["prince", "Pick the rebuttal that explains why and tells you to check. Bold promises are often wrong."]]
};
companions.misses = {};
companions.say = function (who, text, link, host) {
  this.hush();
  const el = document.createElement("div");
  el.className = host ? "comp-hint inline" : "comp-hint"; el.id = "compHint";
  el.innerHTML = `<span class="ch-face" aria-hidden="true"></span><div role="status"><strong>${who === "prince" ? "Prince Aldric" : "Princess Elowen"}</strong><p></p></div><button type="button" class="tour-x" aria-label="Close hint">×</button>`;
  $("p", el).textContent = text;
  const art = $(`.comp-card[data-comp="${who}"] .comp-svg`);
  if (art) { const c = art.cloneNode(true); c.setAttribute("viewBox", "30 4 100 118"); $(".ch-face", el).appendChild(c); }
  if (link) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn btn-gold btn-sm"; b.textContent = link.label;
    b.addEventListener("click", () => { this.hush(); link.go(); });
    $("div", el).appendChild(b);
  }
  $(".tour-x", el).addEventListener("click", () => this.hush());
  (host || document.body).appendChild(el);
  sfx.tone(who === "prince" ? 660 : 880, "triangle", 0.12, 0.04);
};
companions.hush = function () { const el = $("#compHint"); if (el) el.remove(); };
/* Called for every wrong quiz answer. The second miss on one question brings a companion. */
companions.missed = function (ch, k) {
  const key = ch.id + ":" + k, n = this.misses[key] = (this.misses[key] || 0) + 1;
  if (n < 2) return;
  const s = Enh.bestScroll(ch, ch.quiz[k]);
  /* Sits under the explanation, after the quiz has drawn it. */
  setTimeout(() => { const feed = $("#qFeed"); if (feed) this.say(k % 2 ? "prince" : "princess", `This question has tricked you ${n === 2 ? "twice" : n + " times"}. That's normal! The answer is explained in ${STEP_NAMES[s]}, “${ch.scrolls[s].title}”. Read it once more, then retry the quiz.`,
    { label: `Go to ${STEP_NAMES[s]}`, go: () => { if (chamberView.ch === ch) chamberView.go(s); } }, feed); }, 0);
};

/* ---------- AI Lab: live math panel and hints for a student who has paused ---------- */
const labExtras = {
  attach(id, isDone) {
    const stage = $("#labStage"), box = $("#labHood"), body = $("#hoodBody");
    let shown = "", idle = 0, given = 0;
    const paint = () => {
      if (!box.open || !stage.hood) return;
      const html = stage.hood();
      if (html !== shown) { shown = html; body.innerHTML = html; }
    };
    box.hidden = !stage.hood;
    box.addEventListener("toggle", () => { sfx.click(); paint(); });
    const live = setInterval(paint, 200);
    const reset = () => { idle = 0; };
    ["pointerdown", "input", "keydown"].forEach(ev => stage.addEventListener(ev, reset));
    window.addEventListener("scroll", reset, { passive: true });
    const wait = setInterval(() => {
      if (document.hidden || isDone() || given >= 2 || $("#compHint") || !$("#tour").hidden) return;
      if (++idle < 30) return;
      idle = 0; companions.say(...LAB_HINTS[id][given++]);
    }, 1000);
    return () => {
      clearInterval(live); clearInterval(wait); companions.hush();
      ["pointerdown", "input", "keydown"].forEach(ev => stage.removeEventListener(ev, reset));
      window.removeEventListener("scroll", reset);
      delete stage.hood;
    };
  }
};

/* ---------- Judge's quick tour ---------- */
const tour = {
  from: null,
  open() { this.from = document.activeElement; $("#settingsMenu").hidden = true; $("#settingsBtn").setAttribute("aria-expanded", "false"); $("#tour").hidden = false; $("#tourClose").focus(); sfx.rustle(); this.play(); },
  /* Plays without sound. If the browser refuses, the play button is still there. */
  play() { const v = $("#tourVideo"); if (reduced) return; v.currentTime = 0; const p = v.play(); if (p) p.catch(() => {}); },
  close() { if ($("#tour").hidden) return; $("#tour").hidden = true; $("#tourVideo").pause(); if (this.from && this.from.offsetParent) this.from.focus(); },
  visit(hash, then) {
    if (location.hash === hash) router.handle(); else location.hash = hash;
    setTimeout(then, 180);
  },
  go(where) {
    this.close();
    if (!store.s.judge) { store.s.judge = true; store.save(); $("#judgeToggle").textContent = "Evaluator preview is on. Turn it off"; }
    if (where === "lab") this.visit("#/lab", () => lab.open("network", true));
    if (where === "dragon") this.visit("#/dragon", () => dragon.start());
    if (where === "cert") this.visit("#/honors", () => $("#certHeading").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }));
    if (where === "gate") ui.conquer(CHAMBERS[0], true);
  },
  init() {
    ["#tourBtn", "#tourMenuBtn"].forEach(s => $(s).addEventListener("click", () => this.open()));
    $("#tourClose").addEventListener("click", () => this.close());
    $("#judgeToggle").addEventListener("click", () => this.close());
    $$("[data-tour]").forEach(b => b.addEventListener("click", () => this.go(b.dataset.tour)));
    $("#tour").addEventListener("click", e => { if (e.target.id === "tour") this.close(); });
    $("#tour").addEventListener("keydown", e => {
      if (e.key === "Escape") this.close();
      if (e.key !== "Tab") return;
      const f = $$("button, video", $("#tour")), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
};

/* ---------- Motion: map depth, and a tilt with a glint on earned crests and badges ---------- */
const motion = {
  init() {
    if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    $("#mapSvg").addEventListener("pointermove", e => {
      const far = $("#mapSvg .m-far"), r = $("#mapSvg").getBoundingClientRect();
      if (far) far.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * -18}px, ${((e.clientY - r.top) / r.height - 0.5) * -8}px)`;
    });
    const sel = ".crest.won, .ach.won, .journey-card.is-open, .journey-card.is-done, .how-card, .lab-card";
    $("#main").addEventListener("pointermove", e => {
      const el = e.target.closest(sel);
      if (!el) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const tilt = el.matches(".crest, .ach") ? 14 : 8; /* Bigger cards turn less. */
      el.classList.add("tilting");
      el.style.transform = `perspective(700px) rotateX(${(0.5 - y) * tilt}deg) rotateY(${(x - 0.5) * tilt}deg)`;
      el.style.setProperty("--gx", x * 100 + "%"); el.style.setProperty("--gy", y * 100 + "%");
    });
    $("#main").addEventListener("pointerout", e => {
      const el = e.target.closest(sel);
      if (el && !el.contains(e.relatedTarget)) { el.style.transform = ""; el.classList.remove("tilting"); }
    });
  }
};

/* ---------- Page change: stone blocks fly up into a castle wall, then fade to the new page ---------- */
const pageTurn = {
  art: { home: "tower", map: "book", chamber: "scroll", lab: "bolt", lexicon: "quill", honors: "crown", refs: "scroll", dragon: "dragon" },
  color: { home: "#e8b04b", map: "#4d7fe0", chamber: "#4d7fe0", lab: "#3fa877", lexicon: "#8b6fd6", honors: "#f6cf7a", refs: "#8b6fd6", dragon: "#e0485f" },
  play(view) {
    const old = $(".page-turn"); if (old) old.remove();
    const el = document.createElement("div");
    el.className = "page-turn"; el.setAttribute("aria-hidden", "true"); el.style.setProperty("--pc", this.color[view] || "#e8b04b");
    /* Rows are offset by half a block, like real brickwork. */
    const cols = Math.ceil(innerWidth / 170) + 1, rows = Math.ceil(innerHeight / 100);
    let html = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wait = (rows - 1 - r) / rows * 0.12 + Math.random() * 0.08, lit = Math.random() < 0.07;
      html += `<i class="stone s${Math.floor(Math.random() * 3)}${lit ? " lit" : ""}" style="left:${(c - (r % 2) / 2) * 100 / (cols - 1)}%;top:${r * 100 / rows}%;width:${100 / (cols - 1)}%;height:${100 / rows}%;animation-delay:${wait.toFixed(3)}s;--turn:${(Math.random() * 40 - 20).toFixed(0)}deg"></i>`;
    }
    el.innerHTML = html + `<span class="pt-emblem">${icon(this.art[view] || "tower")}</span>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  },
  init() {
    if (reduced) return;
    const show = router.show;
    router.show = function (view, nav) {
      const before = $(".view.active");
      show.call(this, view, nav);
      if (before && before.id !== "view-" + view) pageTurn.play(view);
    };
  }
};

Object.assign(Enh.ES, {
  "Judge's quick tour": "Recorrido rápido para jueces",
  "For judges": "Para jueces",
  "Watch the short video, or jump straight to a part of the site. Jumping unlocks everything, and saved progress is kept.": "Mira el video corto o ve directo a una parte del sitio. Al hacerlo se desbloquea todo y se conserva el progreso guardado.",
  "Drag to turn the castle": "Arrastra para girar el castillo",
  "AI Lab: 3D neural network": "Laboratorio de IA: red neuronal en 3D",
  "Pick a creature and watch the network decide.": "Elige una criatura y mira cómo decide la red.",
  "The Vortigrax battle": "La batalla contra Vortigrax",
  "Starts right away, with questions and hands-on challenges.": "Empieza de inmediato, con preguntas y retos prácticos.",
  "See a filled-in sample.": "Mira un ejemplo ya completado.",
  "Lesson unlock scene": "Escena de desbloqueo de lección",
  "Watch the seal crack and the gate open.": "Mira cómo se rompe el sello y se abre la puerta.",
  "Unlock everything (evaluator preview)": "Desbloquear todo (vista de evaluador)",
  "Evaluator preview is on. Turn it off": "La vista de evaluador está activa. Desactívala",
  "You get one turn for each lesson. Most are questions, and three are quick hands-on challenges.": "Recibes un turno por cada lección. La mayoría son preguntas y tres son retos prácticos rápidos.",
  "Under the hood: show the live math": "Por dentro: muestra las matemáticas en vivo",
  "Your last victory": "Tu última victoria",
  "Correct by wing": "Aciertos por ala",
  "Fastest counter-spell": "Contrahechizo más rápido",
  "Review next": "Repasa ahora",
  "This lesson tricked you the most.": "Esta lección fue la que más te engañó.",
  "No misses! This one took you the longest.": "¡Sin fallos! Esta fue la que más tiempo te llevó.",
  "Open the lesson": "Abrir la lección"
});

window.addEventListener("DOMContentLoaded", () => {
  /* CSS cannot stop this kind of SVG motion, so it is switched off here for people who asked for less motion. */
  if (reduced) $$("animateMotion").forEach(a => { a.parentNode.setAttribute("transform", "translate(300,90)"); a.remove(); });
  tour.init();
  pageTurn.init();
  motion.init();
  window.addEventListener("hashchange", () => companions.hush());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) sfx.droneStop();
    else if (dragon.raf && dragon.hp > 0) sfx.drone(1 - dragon.hp / 100);
  });
});
