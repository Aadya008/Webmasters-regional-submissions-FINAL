"use strict";
/* Nexus Citadel enhancements (vanilla JavaScript, no frameworks).
   Loaded after script.js and lab.js. It wraps the existing objects, so the
   original game code stays as the user wrote it.
   Adds: search, Spanish interface, pop-up glossary terms, quiz links back to
   scrolls, quiz review checklist, review deck, rank-based battle timer, lesson
   sources in battle, spam filter and 3D network lab models, animated explainer,
   and motion effects. */

const Enh = {
  nums: ["1", "2", "3"],
  lang() { return store.s && store.s.lang === "es" ? "es" : "en"; },
  t(s) { return Enh.lang() === "es" && Enh.ES[s] ? Enh.ES[s] : s; },
  review() { if (!Array.isArray(store.s.review)) store.s.review = []; return store.s.review; },
  stripHtml(h) { return h.replace(/<[^>]+>/g, " "); },
  escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
};

/* ---------- Spanish interface strings (exact text as shown on screen) ---------- */
Enh.ES = {
  "Quiz: get 3 of 4 right": "Cuestionario: acierta 3 de 4",
  "Defeat Vortigrax to unlock your certificate": "Derrota a Vortigrax para desbloquear tu certificado",
  "Welcome, traveler! Start with Lesson 1, the Gatehouse.": "¡Te damos la bienvenida! Empieza con la lección 1, la portería.",
  "Take your time. Every knight starts as a beginner.": "Tómate tu tiempo. Todos los caballeros empiezan como principiantes.",
  "You are ready, knight. Every question comes from a lesson you have already finished.": "Estás listo, caballero. Cada pregunta viene de una lección que ya terminaste.",
  "The Dragon of False Information circles the keep. This is the final quiz, in the form of a battle. Answer questions about AI correctly to strike him.": "El Dragón de la Información Falsa rodea la torre. Este es el cuestionario final, en forma de batalla. Responde bien las preguntas sobre IA para golpearlo.",
  "You get at least one question from each lesson.": "Recibes al menos una pregunta de cada lección.",
  "A correct answer hits the dragon. Three in a row hit extra hard.": "Una respuesta correcta golpea al dragón. Tres seguidas golpean más fuerte.",
  "A wrong answer, or running out of time, breaks one of your three shields. You can always try again.": "Una respuesta incorrecta, o quedarte sin tiempo, rompe uno de tus tres escudos. Siempre puedes intentarlo de nuevo.",
  "If you miss a quiz question, it will show up here so you can practice it.": "Si fallas una pregunta, aparecerá aquí para que puedas practicarla.",
  "Quiz questions you missed wait here. Answer one correctly to clear it.": "Las preguntas que fallaste esperan aquí. Responde una correctamente para quitarla.",
  "Home": "Inicio",
  "Castle Map": "Mapa del castillo",
  "AI Lab": "Laboratorio de IA",
  "Lexicon": "Glosario",
  "Hall of Honors": "Salón de honores",
  "References": "Referencias",
  "References & Sources": "Referencias y fuentes",
  "Map": "Mapa",
  "Lab": "Laboratorio",
  "Honors": "Honores",
  "Sources": "Fuentes",
  "An Academy of Artificial Intelligence": "Una academia de inteligencia artificial",
  "A quest for curious minds": "Una misión para mentes curiosas",
  "Learn how AI really works.": "Aprende cómo funciona realmente la IA.",
  "Then beat the dragon.": "Luego vence al dragón.",
  "chambers": "cámaras",
  "AI Lab models": "modelos del laboratorio de IA",
  "dragon": "dragón",
  "Wing of Foundations": "Ala de los fundamentos",
  "Foundations": "Fundamentos",
  "Tools & Techniques": "Herramientas y técnicas",
  "Ethics": "Ética",
  "The Dragon's Keep": "La torre del dragón",
  "Dragon's Keep": "La torre del dragón",
  "The Gatehouse": "La portería",
  "Gatehouse": "Portería",
  "The Armory": "La armería",
  "Armory": "Armería",
  "The Training Grounds": "El campo de entrenamiento",
  "Training Grounds": "Campo de entrenamiento",
  "The Great Hall": "El gran salón",
  "Great Hall": "Gran salón",
  "The Artificer's Workshop": "El taller del artífice",
  "Artificer's Workshop": "Taller del artífice",
  "The Scriptorium": "El escritorio",
  "Scriptorium": "Escritorio",
  "The Royal Court": "La corte real",
  "Royal Court": "Corte real",
  "The Treasury Vault": "La bóveda del tesoro",
  "Treasury Vault": "Bóveda del tesoro",
  "What AI is and how machines learn": "Qué es la IA y cómo aprenden las máquinas",
  "How a computer neuron makes a decision": "Cómo una neurona artificial toma una decisión",
  "How a model learns from its mistakes": "Cómo aprende un modelo de sus errores",
  "How chatbots read and write words": "Cómo los chatbots leen y escriben palabras",
  "Choosing AI tools and asking good questions": "Cómo elegir herramientas de IA y hacer buenas preguntas",
  "Spotting AI mistakes and giving credit": "Cómo detectar errores de la IA y dar crédito",
  "Fairness and the rules for AI": "Equidad y las reglas de la IA",
  "Keeping information and honesty safe": "Proteger la información y actuar con honestidad",
  "Start here. Learn what AI really is, and how a machine can learn from examples instead of only following fixed rules.": "Empieza aquí. Aprende qué es realmente la IA y cómo una máquina puede aprender de ejemplos en vez de seguir solo reglas fijas.",
  "The Castle Map": "El mapa del castillo",
  "Rank": "Rango",
  "Enter": "Entrar",
  "Continue": "Continuar",
  "Vortigrax defeated": "Vortigrax derrotado",
  "Wing": "Ala",
  "← Previous": "← Anterior",
  "Next →": "Siguiente →",
  "Vortigrax awaits": "Vortigrax te espera",
  "Try again": "Intentar de nuevo",
  "Your shields": "Tus escudos",
  "Vortigrax prepares a lie": "Vortigrax prepara una mentira",
  "The Siege of Vortigrax": "El asedio de Vortigrax",
  "The Highest Keep": "La torre más alta",
  "Battle result": "Resultado de la batalla",
  "The AI Lab": "El laboratorio de IA",
  "See how AI works, live": "Mira cómo funciona la IA, en vivo",
  "Your progress": "Tu progreso",
  "What's happening": "Qué está pasando",
  "Goal (+15 gold):": "Meta (+15 de oro):",
  "Goal complete:": "Meta completada:",
  "Goal complete!": "¡Meta completada!",
  "Words to know": "Palabras que debes conocer",
  "All": "Todas",
  "The Hall of Honors": "El salón de honores",
  "Current rank": "Rango actual",
  "gold": "oro",
  "Certificate of Knighthood": "Certificado de caballería",
  "Name for your certificate": "Nombre para tu certificado",
  "Print certificate": "Imprimir certificado",
  "Date of knighting": "Fecha del nombramiento",
  "Peasant": "Campesino",
  "Page": "Paje",
  "Squire": "Escudero",
  "Knight": "Caballero",
  "Champion": "Campeón",
  "Guardian of the Citadel": "Guardián de la Ciudadela",
  "No missed questions": "Sin preguntas falladas",
  "Practice missed questions": "Practica las preguntas falladas",
  "Your rank": "Tu rango",
  "Higher ranks get shorter timers.": "Los rangos altos tienen tiempos más cortos.",
  "Turn": "Turno",
  "Chamber": "Cámara",
  "Study this lesson": "Estudia esta lección",
  "Review": "Repasa",
  "Scroll": "Pergamino",
  "Explain": "Explica",
  "Read the scroll": "Lee el pergamino",
  "Close": "Cerrar",
  "Well struck!": "¡Bien hecho!",
  "Not this time.": "Esta vez no.",
  "Key words:": "Palabras clave:",
  "Language: English": "Language: English",
  "Idioma: Español": "Idioma: Español",
  "Lessons": "Lecciones",
  "Glossary": "Glosario",
  "My Progress": "Mi progreso",
  "My progress": "Mi progreso",
  "Progress": "Progreso",
  "Lesson": "Lección",
  "Activity": "Actividad",
  "Quiz": "Cuestionario",
  "Read": "Leer",
  "Explore a castle, take 8 short lessons about artificial intelligence (AI), and use what you learn to beat a dragon made of false information. You do not need any experience with AI or coding.": "Explora un castillo, completa 8 lecciones cortas sobre inteligencia artificial (IA) y usa lo que aprendas para vencer a un dragón hecho de información falsa. No necesitas experiencia con IA ni con programación.",
  "See all lessons": "Ver todas las lecciones",
  "All lessons": "Todas las lecciones",
  "All lessons →": "Todas las lecciones →",
  "How each lesson works": "Cómo funciona cada lección",
  "Read three short scrolls. Each one starts with a quick summary.": "Lee tres pergaminos cortos. Cada uno empieza con un resumen rápido.",
  "Try": "Practica",
  "Practice the idea in a hands-on activity.": "Practica la idea en una actividad interactiva.",
  "Get 3 of 4 questions right to unlock the next lesson. You can retry as often as you like.": "Acierta 3 de 4 preguntas para desbloquear la siguiente lección. Puedes intentarlo las veces que quieras.",
  "Your eight lessons": "Tus ocho lecciones",
  "Take them in order. Each lesson you finish opens the next door in the castle.": "Síguelas en orden. Cada lección que terminas abre la siguiente puerta del castillo.",
  "The basics of AI": "Lo básico de la IA",
  "Using AI tools well": "Usar bien las herramientas de IA",
  "Using AI fairly and honestly": "Usar la IA con justicia y honestidad",
  "Done": "Completada",
  "Locked": "Bloqueada",
  "Ready to start": "Lista para empezar",
  "Final battle": "Batalla final",
  "Finish all eight lessons to unlock": "Termina las ocho lecciones para desbloquearla",
  "Use everything you learned to defeat Vortigrax and earn a certificate you can print.": "Usa todo lo que aprendiste para derrotar a Vortigrax y ganar un certificado que puedes imprimir.",
  "See how AI learns in 24 seconds": "Mira cómo aprende la IA en 24 segundos",
  "Tips from your royal companions": "Consejos de tus compañeros reales",
  "See your certificate": "Ver tu certificado",
  "Face the dragon": "Enfrenta al dragón",
  "Face the dragon →": "Enfrenta al dragón →",
  "The glowing door is your next lesson. Finish a lesson to unlock the one after it. The dragon waits at the end.": "La puerta que brilla es tu próxima lección. Termina una lección para desbloquear la siguiente. El dragón espera al final.",
  "Lessons finished": "Lecciones terminadas",
  "Choose a lesson": "Elige una lección",
  "Lesson complete": "Lección completada",
  "Start lesson": "Empieza la lección",
  "Continue lesson": "Continúa la lección",
  "Review lesson": "Repasa la lección",
  "Review lessons": "Repasa las lecciones",
  "How this lesson works:": "Cómo funciona esta lección:",
  "read three short scrolls, do one activity, then take a four-question quiz. Click any word with a dotted underline to see what it means.": "lee tres pergaminos cortos, haz una actividad y responde un cuestionario de cuatro preguntas. Haz clic en cualquier palabra con subrayado punteado para ver qué significa.",
  "Next: Activity →": "Siguiente: Actividad →",
  "Next: Quiz →": "Siguiente: Cuestionario →",
  "The keep is locked": "La torre está bloqueada",
  "Start the battle": "Empieza la batalla",
  "Battle again": "Lucha otra vez",
  "Back to lessons": "Vuelve a las lecciones",
  "Use a timer (turn this off for a calmer battle)": "Usa un temporizador (desactívalo para una batalla más tranquila)",
  "Choose your answer": "Elige tu respuesta",
  "Get your certificate": "Obtén tu certificado",
  "Pick an experiment, then follow the steps to see AI learn, decide, and make mistakes. You can use the lab at any time, in any order.": "Elige un experimento y sigue los pasos para ver cómo la IA aprende, decide y se equivoca. Puedes usar el laboratorio en cualquier momento y en cualquier orden.",
  "Follow these steps": "Sigue estos pasos",
  "Words from lesson:": "Palabras de la lección:",
  "Every key word from the lessons, in plain language. Click a word to see what it means.": "Todas las palabras clave de las lecciones, en lenguaje sencillo. Haz clic en una palabra para ver qué significa.",
  "You earn gold for readings, activities, and correct answers. More gold means a higher rank. Your progress saves in this browser.": "Ganas oro por lecturas, actividades y respuestas correctas. Más oro significa un rango más alto. Tu progreso se guarda en este navegador.",
  "Bonus: click the glowing gems hidden around the site. Find all ten for extra gold.": "Extra: haz clic en las gemas brillantes escondidas por el sitio. Encuentra las diez para ganar más oro.",
  "Badges": "Insignias",
  "Practice": "Práctica",
  "questions to practice": "preguntas por practicar",
  "Time per question": "Tiempo por pregunta",
  "Do the activity:": "Haz la actividad:",
  "Want to review first? See what this quiz covers": "¿Quieres repasar primero? Mira qué cubre este cuestionario",
  "Retry quiz": "Repetir el cuestionario",
  "Review the scrolls": "Repasa los pergaminos",
  "Perfect score!": "¡Puntuación perfecta!",
  "You passed the quiz!": "¡Aprobaste el cuestionario!",
  "Not quite yet": "Todavía no"
};
Enh.ESRE = [
  [/^Wing (\d)$/, m => "Ala " + m[1]],
  [/^(\d+) of 5 steps done$/, m => `${m[1]} de 5 pasos completados`],
  [/^(\d+) of (\d+) experiments done$/, m => `${m[1]} de ${m[2]} experimentos completados`],
  [/^Start Lesson (\d)( →)?$/, m => `Empieza la lección ${m[1]}${m[2] || ""}`],
  [/^Continue Lesson (\d)$/, m => `Continúa la lección ${m[1]}`],
  [/^Lesson (\d) complete$/, m => `Lección ${m[1]} completada`],
  [/^Finish Lesson (\d) to unlock this one\.$/, m => `Termina la lección ${m[1]} para desbloquear esta.`],
  [/^Next: Read (\d) →$/, m => `Siguiente: Lectura ${m[1]} →`],
  [/^Lesson (\d) · (.+)$/, m => `Lección ${m[1]} · ${Enh.ES[m[2]] || m[2]}`],
  [/^Read three short scrolls \((\d)\/3\)$/, m => `Lee tres pergaminos cortos (${m[1]}/3)`],
  [/^Experiment (\d+) · (.+)$/, m => `Experimento ${m[1]} · ${Enh.ES[m[2]] || m[2]}`],
  [/^Question (\d) of (\d)$/, m => `Pregunta ${m[1]} de ${m[2]}`]
];
/* Chamber blurbs (shown in the map panel). */
Enh.ES_BLURB = {
  "Start here. Learn what AI really is, and how a machine can learn from examples instead of only following fixed rules.": "Empieza aquí. Aprende qué es realmente la IA y cómo una máquina puede aprender de ejemplos en vez de seguir solo reglas fijas.",
  "Build the simplest piece of AI yourself: a tiny decision-maker that weighs clues and then chooses.": "Construye tú mismo la pieza de IA más simple: un pequeño decisor que sopesa pistas y luego elige.",
  "Like an archer, a model learns by missing, measuring how far off it was, and adjusting its aim.": "Como un arquero, un modelo aprende fallando, midiendo qué tan lejos estuvo y ajustando la puntería.",
  "At a long banquet table, words become numbers that can be compared. This is how chatbots read and write.": "En una larga mesa de banquete, las palabras se convierten en números que se pueden comparar. Así leen y escriben los chatbots.",
  "Learn which AI tools fit which schoolwork, how to study smarter with them, and how to ask for exactly what you need.": "Aprende qué herramientas de IA sirven para cada tarea escolar, cómo estudiar mejor con ellas y cómo pedir exactamente lo que necesitas.",
  "Some AI answers sound right but are wrong. Learn to spot mistakes, double-check sources, and give honest credit.": "Algunas respuestas de IA suenan bien pero están mal. Aprende a detectar errores, verificar fuentes y dar crédito honesto.",
  "Learn how unfair patterns can sneak into AI, how people test for them, and what the laws say.": "Aprende cómo pueden colarse patrones injustos en la IA, cómo se prueban y qué dicen las leyes.",
  "Learn which personal information to protect, how to stay safe online, and how to use AI honestly.": "Aprende qué información personal proteger, cómo mantenerte seguro en línea y cómo usar la IA con honestidad."
};

/* ---------- Translation engine ---------- */
Enh.orig = new WeakMap();
Enh.trans = function (text) {
  const key = text.trim();
  if (!key) return null;
  if (Object.prototype.hasOwnProperty.call(Enh.ES, key)) return text.replace(key, () => Enh.ES[key]);
  if (Object.prototype.hasOwnProperty.call(Enh.ES_BLURB, key)) return text.replace(key, () => Enh.ES_BLURB[key]);
  for (const [re, fn] of Enh.ESRE) {
    const m = key.match(re);
    if (m) return text.replace(key, () => fn(m));
  }
  return null;
};
Enh.translateAll = function () {
  const es = Enh.lang() === "es";
  ["header.topbar", "main", "nav.tabbar", "footer.footer"].forEach(sel => {
    const root = document.querySelector(sel);
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.parentElement && n.parentElement.closest("script, style, .parchment, .widget, #view-refs, .formula, .term"))
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    const list = [];
    while (walker.nextNode()) list.push(walker.currentNode);
    list.forEach(n => {
      const cur = n.nodeValue;
      const rec = Enh.orig.get(n);
      const en = rec && (cur === rec.en || cur === rec.es) ? rec.en : cur;
      const tr = es ? Enh.trans(en) : null;
      const out = tr !== null ? tr : en;
      if (cur !== out) n.nodeValue = out;
      Enh.orig.set(n, { en, es: out });
    });
  });
  document.documentElement.lang = es ? "es" : "en";
  Enh.syncLangButtons();
};
Enh.scheduleTranslate = (() => {
  let pending = false;
  return () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; Enh.translateAll(); });
  };
})();
Enh.setLang = function (l) {
  store.s.lang = l; store.save();
  Enh.translateAll();
};
Enh.syncLangButtons = function () {
  const es = Enh.lang() === "es";
  const b = $("#langBtn");
  if (b) { b.textContent = es ? "EN" : "ES"; b.setAttribute("aria-label", es ? "Switch to English" : "Cambiar a español"); b.title = es ? "Switch to English" : "Cambiar a español"; }
  const m = $("#langMenuBtn");
  if (m) m.textContent = es ? "Language: English" : "Idioma: Español";
};

/* ---------- Search bar (top bar) ---------- */
Enh.buildIndex = function () {
  const items = [];
  const add = (group, label, sub, go, extra) => items.push(Object.assign({ group, label, sub, go }, extra || {}));
  CHAMBERS.forEach(c => {
    add("Lesson", c.name, `Lesson ${c.num} · ${c.topic}`, `#/chamber/${c.id}`, { chamber: c.id, step: 0 });
    c.scrolls.forEach((s, i) => add("Scroll", s.title, `${c.name} · Scroll ${Enh.nums[i]}`, `#/chamber/${c.id}`, { chamber: c.id, step: i }));
    add("Activity", c.trial.title, `${c.name} · Activity`, `#/chamber/${c.id}`, { chamber: c.id, step: 3 });
  });
  LEXICON.forEach(([term, def]) => add("Word", term, def.length > 80 ? def.slice(0, 80) + "…" : def, "#/lexicon", { term }));
  LAB_MODELS.forEach(m => add("Lab", m.name, m.what.length > 80 ? m.what.slice(0, 80) + "…" : m.what, "#/lab", { model: m.id }));
  [["Lessons", "#/map"], ["My Progress", "#/honors"], ["References", "#/refs"], ["Dragon's Keep", "#/dragon"], ["AI Lab", "#/lab"], ["Glossary", "#/lexicon"]]
    .forEach(([l, g]) => add("Page", l, "Go to page", g));
  return items;
};
Enh.searchIndex = null;
Enh.search = function (q) {
  if (!Enh.searchIndex) Enh.searchIndex = Enh.buildIndex();
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return Enh.searchIndex
    .map(it => {
      const L = it.label.toLowerCase(), S = (it.sub || "").toLowerCase();
      const score = L.startsWith(s) ? 3 : L.includes(s) ? 2 : S.includes(s) ? 1 : 0;
      return { it, score };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(x => x.it);
};
Enh.renderSearch = function () {
  const input = $("#siteSearch"), box = $("#ssResults");
  Enh.current = Enh.search(input.value);
  if (!input.value.trim()) { box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = Enh.current.length
    ? Enh.current.map((it, i) => `<button type="button" class="ss-item ${i === 0 ? "on" : ""}" data-i="${i}" role="option"><strong>${esc(it.label)}</strong><small>${esc(it.group)} · ${esc(it.sub)}</small></button>`).join("")
    : `<p class="ss-empty">No matches. Try a word from a lesson, such as "gradient" or "bias".</p>`;
  $$(".ss-item", box).forEach(b => b.addEventListener("mousedown", e => { e.preventDefault(); Enh.pick(+b.dataset.i); }));
};
Enh.closeSearch = function () { const box = $("#ssResults"); if (box) box.hidden = true; };
Enh.pick = function (i) {
  const it = (Enh.current || [])[i];
  if (!it) return;
  const input = $("#siteSearch");
  input.value = ""; input.blur(); Enh.closeSearch();
  if (it.chamber) {
    const go = () => { if (location.hash === it.go && chamberView.ch && chamberView.ch.id === it.chamber && it.step) chamberView.go(it.step); };
    if (location.hash === it.go) go(); else { location.hash = it.go; setTimeout(go, 140); }
  } else if (it.model) {
    location.hash = "#/lab";
    setTimeout(() => lab.open(it.model, true), 140);
  } else if (it.term) {
    location.hash = "#/lexicon";
    setTimeout(() => { const s = $("#lexSearch"); s.value = it.term; lexicon.draw(); }, 140);
  } else {
    location.hash = it.go;
  }
};
Enh.buildSearch = function () {
  const hud = $(".hud");
  if (!hud || $("#siteSearch")) return;
  const wrap = document.createElement("div");
  wrap.className = "site-search";
  wrap.innerHTML = `<label class="ss-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="siteSearch" aria-label="Search the site" placeholder="Search" autocomplete="off"></label>
    <div class="ss-results" id="ssResults" role="listbox" hidden></div>`;
  const lang = document.createElement("button");
  lang.type = "button"; lang.className = "lang-btn"; lang.id = "langBtn";
  lang.addEventListener("click", () => Enh.setLang(Enh.lang() === "es" ? "en" : "es"));
  hud.insertBefore(wrap, $(".settings"));
  hud.insertBefore(lang, wrap);
  const input = $("#siteSearch");
  input.addEventListener("input", Enh.renderSearch);
  input.addEventListener("focus", Enh.renderSearch);
  input.addEventListener("keydown", e => {
    const items = $$("#ssResults .ss-item");
    const cur = items.findIndex(b => b.classList.contains("on"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!items.length) return;
      const next = (cur + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((b, i) => b.classList.toggle("on", i === next));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const on = items[cur < 0 ? 0 : cur];
      if (on) Enh.pick(+on.dataset.i);
    } else if (e.key === "Escape") {
      input.value = ""; Enh.closeSearch(); input.blur();
    }
  });
  document.addEventListener("click", e => { if (!e.target.closest(".site-search")) Enh.closeSearch(); });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
  });
  const menu = $("#settingsMenu");
  const mb = document.createElement("button");
  mb.type = "button"; mb.id = "langMenuBtn";
  mb.addEventListener("click", () => Enh.setLang(Enh.lang() === "es" ? "en" : "es"));
  menu.insertBefore(mb, $("#resetBtn"));
};

/* ---------- Pop-up glossary terms inside scrolls ---------- */
Enh.TERMS = null;
Enh.terms = function () {
  if (Enh.TERMS) return Enh.TERMS;
  const seen = new Set(), skip = new Set(["model", "weight", "prompt"]);
  Enh.TERMS = [];
  LEXICON.forEach(([term, def]) => {
    const base = term.replace(/\s*\(.*?\)\s*/g, " ").trim();
    const key = base.toLowerCase();
    if (base.length < 4 || seen.has(key) || skip.has(key)) return;
    seen.add(key);
    Enh.TERMS.push({ key, def, re: new RegExp("\\b" + Enh.escRe(base) + "s?\\b", "i") });
  });
  return Enh.TERMS;
};
Enh.decorateTerms = function (root) {
  if (!root) return;
  const used = new Set();
  const terms = Enh.terms();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement && n.parentElement.closest("summary, .formula, h3, h4, .check, svg, .term, .widget"))
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(node => {
    let cur = node;
    for (;;) {
      let best = null;
      terms.forEach(t => {
        if (used.has(t.key)) return;
        const m = t.re.exec(cur.nodeValue);
        if (m && (!best || m.index < best.m.index)) best = { t, m };
      });
      if (!best) break;
      used.add(best.t.key);
      const rest = cur.splitText(best.m.index);
      const after = rest.splitText(best.m[0].length);
      const span = document.createElement("span");
      span.className = "term"; span.tabIndex = 0;
      span.dataset.term = best.t.key; span.dataset.def = best.t.def;
      rest.parentNode.replaceChild(span, rest);
      span.appendChild(rest);
      cur = after;
    }
  });
};
Enh.pop = null;
Enh.closePop = function () { if (Enh.pop) { Enh.pop.remove(); Enh.pop = null; } };
Enh.openPop = function (el) {
  Enh.closePop();
  const p = document.createElement("div");
  p.className = "term-pop"; p.setAttribute("role", "tooltip");
  p.innerHTML = `<b></b><p></p>`;
  p.querySelector("b").textContent = el.dataset.term.replace(/\b\w/g, c => c.toUpperCase());
  p.querySelector("p").textContent = el.dataset.def;
  document.body.appendChild(p);
  Enh.pop = p;
  const r = el.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
  const left = clamp(r.left, 12, innerWidth - pw - 12);
  let top = r.bottom + 10;
  if (top + ph > innerHeight - 12) top = Math.max(12, r.top - ph - 10);
  p.style.left = left + "px"; p.style.top = top + "px";
};

/* ---------- Quiz: "why" feedback links back to the right scroll ---------- */
Enh.bestScroll = function (ch, q) {
  const words = s => (s.toLowerCase().match(/[a-z]{5,}/g) || []);
  const target = new Set(words(q.q + " " + q.why + " " + q.choices[q.correct]));
  let best = 0, bestScore = -1;
  ch.scrolls.forEach((sc, i) => {
    const set = new Set(words(Enh.stripHtml(sc.body)));
    let s = 0;
    target.forEach(w => { if (set.has(w)) s++; });
    if (s > bestScore) { bestScore = s; best = i; }
  });
  return best;
};
Enh.watchFeedback = function () {
  const stage = $("#chStage");
  new MutationObserver(() => {
    const fb = stage.querySelector(".feedback");
    if (!fb || fb.dataset.linked) return;
    fb.dataset.linked = "1";
    const ch = chamberView.ch, qEl = stage.querySelector(".quiz-q");
    if (!ch || !qEl) return;
    const idx = ch.quiz.findIndex(q => q.q === qEl.textContent);
    if (idx < 0) return;
    const s = Enh.bestScroll(ch, ch.quiz[idx]);
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "link-back";
    btn.textContent = `${Enh.t("Review")} ${Enh.t("Scroll")} ${Enh.nums[s]}: ${ch.scrolls[s].title} →`;
    btn.addEventListener("click", () => chamberView.go(s));
    fb.appendChild(btn);
  }).observe(stage, { childList: true, subtree: true });
  stage.addEventListener("click", e => {
    const b = e.target.closest(".choice");
    if (!b || b.disabled || !chamberView.ch) return;
    const qEl = stage.querySelector(".quiz-q");
    const ch = chamberView.ch;
    const idx = qEl ? ch.quiz.findIndex(q => q.q === qEl.textContent) : -1;
    if (idx < 0) return;
    const q = ch.quiz[idx];
    const label = b.lastElementChild ? b.lastElementChild.textContent : b.textContent;
    const right = label === q.choices[q.correct];
    const list = Enh.review(), key = `${ch.id}:${idx}`, pos = list.indexOf(key);
    if (right) { if (pos >= 0) list.splice(pos, 1); }
    else if (pos < 0) list.push(key);
    store.save();
  }, true);
};

/* ---------- Chamber checklist (summary before the checkpoint) ---------- */
Enh.checklist = function (ch) {
  const stage = $("#chStage");
  const p = store.ch(ch.id);
  const rows = [
    ...ch.scrolls.map((s, i) => ({ on: !!p.read[i], text: `${Enh.t("Read")}: ${s.title}` })),
    { on: !!p.trial, text: `${Enh.t("Do the activity:")} ${ch.trial.title}` }
  ];
  const words = LEXICON.filter(([, , c]) => c === ch.id).slice(0, 8);
  const panel = document.createElement("details");
  panel.className = "panel ch-checklist";
  panel.innerHTML = `<summary>${Enh.t("Want to review first? See what this quiz covers")}</summary>
    <ul>${rows.map(r => `<li><span class="ck-box ${r.on ? "on" : ""}" aria-hidden="true"></span><span>${esc(r.text)}</span></li>`).join("")}</ul>
    <div class="ch-keywords"><span>${Enh.t("Key words:")}</span>${words.map(([t]) => `<a href="#/lexicon">${esc(t)}</a>`).join("")}</div>`;
  stage.insertBefore(panel, stage.firstChild);
};

/* ---------- Review deck (missed checkpoint questions) ---------- */
Enh.renderReviewPanel = function () {
  let panel = document.getElementById("reviewDeck");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "reviewDeck";
    panel.className = "panel review-deck";
    const anchor = document.getElementById("achGrid").previousElementSibling;
    anchor.parentNode.insertBefore(panel, anchor);
  }
  const n = Enh.review().length;
  panel.innerHTML = `<span class="hud-label">${Enh.t("Practice")}</span>
    <h3>${n ? `${n} ${Enh.t("questions to practice")}` : Enh.t("No missed questions")}</h3>
    <p>${n ? "Quiz questions you missed wait here. Answer one correctly to clear it." : "If you miss a quiz question, it will show up here so you can practice it."}</p>
    ${n ? `<div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="rvStart">${Enh.t("Practice missed questions")}</button></div>` : ""}`;
  const start = $("#rvStart", panel);
  if (start) start.addEventListener("click", Enh.runReview);
};
Enh.runReview = function () {
  const items = Enh.review().map(k => {
    const [chId, idx] = k.split(":");
    const ch = CHAMBERS[game.idx(chId)];
    return ch && ch.quiz[+idx] ? { key: k, ch, q: ch.quiz[+idx] } : null;
  }).filter(Boolean);
  if (!items.length) return;
  const order = shuffle(items);
  let i = 0, score = 0;
  const ov = document.createElement("div");
  ov.className = "rv-overlay";
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
  document.body.appendChild(ov);
  const close = () => { ov.remove(); document.removeEventListener("keydown", onKey); honors.render(); };
  const onKey = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  ov.addEventListener("click", e => { if (e.target === ov) close(); });
  const draw = () => {
    if (i >= order.length) {
      ov.innerHTML = `<div class="rv-card"><p class="eyebrow">${Enh.t("Practice")}</p><h2>${score} of ${order.length} answered correctly</h2>
        <p>Questions you missed stay here until you answer them correctly.</p>
        <div class="rv-foot"><button type="button" class="btn btn-gold" id="rvClose">${Enh.t("Close")}</button></div></div>`;
      $("#rvClose", ov).addEventListener("click", close);
      return;
    }
    const it = order[i];
    const choices = shuffle(it.q.choices.map((_, ci) => ci));
    ov.innerHTML = `<div class="rv-card">
      <p class="eyebrow">${Enh.t("Practice")} · ${i + 1} of ${order.length} · ${esc(it.ch.name)}</p>
      <h2>${esc(it.q.q)}</h2>
      <div class="choices">${choices.map((ci, n) => `<button type="button" class="choice" data-ci="${ci}"><span class="letter">${"ABCD"[n]}</span><span>${esc(it.q.choices[ci])}</span></button>`).join("")}</div>
      <div id="rvFeed"></div><div class="rv-foot" id="rvFoot"></div></div>`;
    $$(".choice", ov).forEach(b => b.addEventListener("click", () => {
      const ci = +b.dataset.ci, right = ci === it.q.correct;
      $$(".choice", ov).forEach(x => {
        x.disabled = true;
        if (+x.dataset.ci === it.q.correct) x.classList.add("right");
      });
      if (right) {
        score++; sfx.good();
        const list = Enh.review(), pos = list.indexOf(it.key);
        if (pos >= 0) list.splice(pos, 1);
        store.save();
      } else { b.classList.add("wrong"); sfx.bad(); }
      $("#rvFeed", ov).innerHTML = `<div class="feedback ${right ? "good" : "bad"}"><b>${Enh.t(right ? "Well struck!" : "Not this time.")}</b> ${esc(it.q.why)}</div>`;
      $("#rvFoot", ov).innerHTML = `<button type="button" class="btn btn-ghost btn-sm" id="rvStudy">${Enh.t("Read the scroll")}</button>
        <button type="button" class="btn btn-gold btn-sm" id="rvNext">${i < order.length - 1 ? "Next →" : "See results"}</button>`;
      $("#rvStudy", ov).addEventListener("click", () => {
        const s = Enh.bestScroll(it.ch, it.q);
        close();
        location.hash = "#/chamber/" + it.ch.id;
        setTimeout(() => { if (chamberView.ch && chamberView.ch.id === it.ch.id) chamberView.go(s); }, 140);
      });
      $("#rvNext", ov).addEventListener("click", () => { i++; draw(); });
    }));
  };
  draw();
};

/* ---------- Battle: rank difficulty and lesson sources ---------- */
Enh.TIMER_BY_RANK = [40, 36, 32, 28, 24, 20];
Enh.spellTime = () => Enh.TIMER_BY_RANK[Math.min(Enh.TIMER_BY_RANK.length - 1, game.rankInfo().idx)];
Enh.renderDiff = function () {
  const r = game.rankInfo();
  let el = $("#dgDiff");
  if (!el) {
    el = document.createElement("p");
    el.id = "dgDiff"; el.className = "dg-diff";
    const row = $(".dg-text .btn-row");
    row.parentNode.insertBefore(el, row);
  }
  el.innerHTML = `${Enh.t("Your rank")}: <strong>${esc(r.title)}</strong>. ${Enh.t("Time per question")}: <strong>${Enh.spellTime()} s</strong>. ${Enh.t("Higher ranks get shorter timers.")}`;
};
Enh.setupBattle = function () {
  dragon.startTimer = function () {
    clearInterval(this.timerId);
    const ring = $("#timerRing");
    if (!store.s.timer) { ring.hidden = true; return; }
    ring.hidden = false;
    const max = Enh.spellTime();
    this.timeMax = max;
    this.timeLeft = max;
    const arc = $("#timerArc"), num = $("#timerNum");
    const paint = () => {
      num.textContent = this.timeLeft;
      arc.style.strokeDashoffset = 106.8 * (1 - this.timeLeft / this.timeMax);
      ring.classList.toggle("low", this.timeLeft <= 8);
    };
    paint();
    this.timerId = setInterval(() => {
      this.timeLeft--;
      paint();
      if (this.timeLeft <= 5 && this.timeLeft > 0) sfx.tone(880, "square", 0.05, 0.02);
      if (this.timeLeft <= 0) { clearInterval(this.timerId); this.answer(false, null, true); }
    }, 1000);
  };
  const origStart = dragon.start;
  dragon.start = function () { this.turn = 0; origStart.call(this); };
  const origNext = dragon.next;
  dragon.next = function () {
    origNext.call(this);
    this.turn = (this.turn || 0) + 1;
    const ch = CHAMBERS[game.idx(this.current.ch)];
    let src = $("#attackSrc");
    if (!src) {
      src = document.createElement("small");
      src.id = "attackSrc"; src.className = "attack-src";
      $("#attackBanner").appendChild(src);
    }
    src.textContent = `${Enh.t("Turn")} ${this.turn} · ${Enh.t("Lesson")}: ${ch.name} (${ch.num})`;
  };
  const origAnswer = dragon.answer;
  dragon.answer = function (right, btn, timeout) {
    origAnswer.call(this, right, btn, timeout);
    if (!right && this.current) {
      const ch = CHAMBERS[game.idx(this.current.ch)];
      const a = document.createElement("a");
      a.href = `${location.pathname}#/chamber/${ch.id}`;
      a.target = "_blank"; a.rel = "noopener";
      a.textContent = ` ${Enh.t("Study this lesson")}: ${ch.name} ↗`;
      $("#battleLog").appendChild(a);
    }
  };
  const origGate = dragon.renderGate;
  dragon.renderGate = function () { origGate.call(this); Enh.renderDiff(); };
};

/* ---------- Two new AI Lab models ---------- */
const SPAM_MSGS = [
  { t: "WINNER!! Claim your free prize card by clicking this link now", y: 1, set: "train" },
  { t: "You have been selected for a free gift. Send your password to claim it", y: 1, set: "train" },
  { t: "Limited offer: make money fast from home, click here", y: 1, set: "train" },
  { t: "Congratulations, you won a free phone. Reply with your bank details", y: 1, set: "train" },
  { t: "Are we still meeting at the library after school?", y: 0, set: "train" },
  { t: "Don't forget the chapter 4 quiz is on Thursday", y: 0, set: "train" },
  { t: "Can you send me the notes from today's lab?", y: 0, set: "train" },
  { t: "Practice at the field is moved to 4 pm", y: 0, set: "train" },
  { t: "URGENT: your account is locked. Verify now at this link", y: 1, set: "test" },
  { t: "Free cash prize waiting. Click now before it expires", y: 1, set: "test" },
  { t: "Get cheap pills and free money today, no risk", y: 1, set: "test" },
  { t: "Click here for a free trip, you won the lucky draw", y: 1, set: "test" },
  { t: "Thanks for helping with the poster, it looks great", y: 0, set: "test" },
  { t: "Mom says dinner is at 7, bring your science folder", y: 0, set: "test" },
  { t: "The bake sale raised $140 for the club", y: 0, set: "test" },
  { t: "Here is the link to the reading list from class", y: 0, set: "test" }
];
const spamTok = s => s.toLowerCase().match(/[a-z]+/g) || [];
const spamTrain = rows => {
  const m = { c1: {}, c0: {}, t1: 0, t0: 0, docs: { 1: 0, 0: 0 }, n: rows.length, V: 1 };
  const vocab = new Set();
  rows.forEach(r => {
    m.docs[r.y]++;
    spamTok(r.t).forEach(w => {
      vocab.add(w);
      const bucket = r.y ? m.c1 : m.c0;
      bucket[w] = (bucket[w] || 0) + 1;
      if (r.y) m.t1++; else m.t0++;
    });
  });
  m.V = vocab.size || 1;
  return m;
};
const spamScore = (m, text) => {
  let l1 = Math.log((m.docs[1] + 1) / (m.n + 2)), l0 = Math.log((m.docs[0] + 1) / (m.n + 2));
  const contrib = [];
  spamTok(text).forEach(w => {
    const a = Math.log(((m.c1[w] || 0) + 1) / (m.t1 + m.V));
    const b = Math.log(((m.c0[w] || 0) + 1) / (m.t0 + m.V));
    l1 += a; l0 += b;
    contrib.push({ w, d: a - b });
  });
  const p = 1 / (1 + Math.exp(l0 - l1));
  const spamW = [...new Set(contrib.filter(c => c.d > 0.3).sort((x, y) => y.d - x.d).map(c => c.w))].slice(0, 2);
  const hamW = [...new Set(contrib.filter(c => c.d < -0.3).sort((x, y) => x.d - y.d).map(c => c.w))].slice(0, 2);
  const parts = [];
  if (spamW.length) parts.push(`Spam-leaning words: ${spamW.join(", ")}`);
  if (hamW.length) parts.push(`Normal-message words: ${hamW.join(", ")}`);
  return { p, why: (parts.length ? parts.join(". ") : "No strong clues, so the score stays near 50%") + "." };
};
const SPAM_MODEL = {
  id: "spam", name: "Train a Spam Filter", icon: "quill", wing: "foundations", chamber: "training",
  what: "Label real-looking messages yourself, then watch a word-counting filter learn which messages are spam.",
  goal: "Label the 8 training messages, train the filter, then sort at least 6 of the 8 new messages correctly.",
  tryList: [
    "Read each training message and tap <b>Spam</b> or <b>Not spam</b>. The filter learns only from your labels.",
    "Press <b>Train the filter</b>. It counts which words appear in spam and which appear in normal messages.",
    "Read the new messages. Each score is the filter's chance that a message is spam, along with the words that pushed it there.",
    "Type your own message in the box and see what the filter says."
  ],
  explain: `<p>This is a <strong>Naive Bayes</strong> filter. It is one of the oldest and simplest kinds of machine learning. It does not understand sentences. It counts words.</p>
    <p>For each word, it asks how often that word shows up in spam and how often it shows up in normal messages. A message with many spam-leaning words gets a high spam score.</p>
    <p>If you label a training message wrong, the filter learns the wrong pattern. This is <strong>garbage in, garbage out</strong>. Real spam filters learn from millions of labeled emails.</p>`,
  mount(st, done) {
    const train = SPAM_MSGS.map((m, i) => Object.assign({ i }, m)).filter(m => m.set === "train");
    const test = SPAM_MSGS.map((m, i) => Object.assign({ i }, m)).filter(m => m.set === "test");
    const marks = {};
    let model = null, finished = false;
    st.innerHTML = `
      <div class="spam-wrap">
        <p class="lab-cap">Step 1: label each training message. Be accurate, because the filter learns from your labels.</p>
        <div class="spam-list" id="spTrain"></div>
        <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="spTrainBtn" disabled>Train the filter</button>
          <button type="button" class="btn btn-ghost btn-sm" id="spClear">Clear labels</button></div>
        <p class="lab-cap">Step 2: the filter sorts 8 new messages it has never seen.</p>
        <div class="spam-list" id="spTest"><p class="spam-verdict">Train the filter to see its predictions.</p></div>
        <p class="spam-verdict" id="spVerdict"></p>
        <div class="spam-try"><input id="spOwn" aria-label="Type a message to test" autocomplete="off"><button type="button" class="btn btn-ghost btn-sm" id="spOwnBtn">Check my message</button></div>
        <p class="spam-verdict" id="spOwnOut"></p>
      </div>`;
    const syncTrainBtn = () => { $("#spTrainBtn", st).disabled = train.some(m => marks[m.i] === undefined); };
    const drawTrain = () => {
      $("#spTrain", st).innerHTML = train.map(m => `
        <div class="spam-msg" data-i="${m.i}">
          <div><span class="sm-tag">TRAINING MESSAGE ${m.i + 1}</span>${esc(m.t)}</div>
          <div class="sm-btns"><button type="button" data-y="1" class="${marks[m.i] === 1 ? "on" : ""}" aria-pressed="${marks[m.i] === 1}">Spam</button><button type="button" data-y="0" class="${marks[m.i] === 0 ? "on" : ""}" aria-pressed="${marks[m.i] === 0}">Not spam</button></div>
        </div>`).join("");
      $$("#spTrain .sm-btns button", st).forEach(b => b.addEventListener("click", () => {
        marks[+b.closest(".spam-msg").dataset.i] = +b.dataset.y;
        sfx.click(); drawTrain();
      }));
      syncTrainBtn();
    };
    const drawTest = () => {
      if (!model) return;
      let right = 0;
      $("#spTest", st).innerHTML = test.map(m => {
        const r = spamScore(model, m.t);
        const ok = (r.p > 0.5) === (m.y === 1);
        if (ok) right++;
        return `<div class="spam-msg ${ok ? "right" : "wrong"}">
          <div><span class="sm-tag">NEW MESSAGE · ${r.p > 0.5 ? "PREDICTED SPAM" : "PREDICTED NOT SPAM"}</span>${esc(m.t)}</div>
          <span class="sm-score">${Math.round(r.p * 100)}% spam</span>
          <div class="sm-why">${esc(r.why)} · ${ok ? "Correct" : "Wrong"}: this message is ${m.y ? "spam" : "not spam"}.</div></div>`;
      }).join("");
      $("#spVerdict", st).textContent = `${right} of ${test.length} new messages sorted correctly.`;
      if (right >= 6 && !finished) {
        finished = true;
        done("Your filter learned from your labels and sorted most new messages correctly. Real spam filters learn this way.");
      }
    };
    $("#spTrainBtn", st).addEventListener("click", () => {
      model = spamTrain(train.map(m => ({ t: m.t, y: marks[m.i] })));
      sfx.good();
      drawTest();
    });
    $("#spClear", st).addEventListener("click", () => {
      Object.keys(marks).forEach(k => delete marks[k]);
      model = null; sfx.click(); drawTrain();
      $("#spTest", st).innerHTML = `<p class="spam-verdict">Train the filter to see its predictions.</p>`;
      $("#spVerdict", st).textContent = "";
    });
    $("#spOwnBtn", st).addEventListener("click", () => {
      const text = $("#spOwn", st).value.trim();
      if (!model) { $("#spOwnOut", st).textContent = "Train the filter first."; return; }
      if (!text) return;
      const r = spamScore(model, text);
      $("#spOwnOut", st).textContent = `The filter says ${Math.round(r.p * 100)}% spam. ${r.why}`;
    });
    drawTrain();
    return () => {};
  }
};

const NET3D_MODEL = {
  id: "net3d", name: "Rotate a Network in 3D", icon: "compass", wing: "foundations", chamber: "armory",
  what: "Turn a small neural network in three dimensions, then send a signal from the inputs to the output.",
  goal: "Drag the network through a full turn, then send one signal through it.",
  tryList: [
    "Drag the network left, right, up, or down. Only your view changes. The neurons stay where they are.",
    "Press <b>Send a signal</b>. The glowing path shows one value moving layer by layer.",
    "Press <b>Pause spin</b> if the picture moves too fast to follow.",
    "Turn the network all the way around. Rotating changes how you see the network, not what it computes."
  ],
  explain: `<p>Real networks have thousands of neurons in layers. This one has <strong>3 inputs</strong>, <strong>2 hidden layers</strong>, and <strong>1 output</strong>. Each dot is a neuron, and each line is a weight.</p>
    <p>The depth you see comes from <strong>perspective</strong>, a drawing trick. Nearer dots look bigger, and farther dots look smaller. The network itself does not change when you turn it.</p>
    <p>A <strong>signal</strong> moves from the inputs toward the output. Each neuron adds up its weighted inputs and passes on a new value. The glowing path shows one such trip.</p>`,
  mount(st, done) {
    const W = 600, H = 420;
    st.innerHTML = `
      <div class="lab-grid">
        <div class="lab-vis"><canvas class="lab-cv" aria-label="A three-dimensional neural network you can rotate by dragging"></canvas>
          <p class="lab-cap" id="n3Cap">Drag to rotate the network.</p></div>
        <div class="lab-side">
          <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="n3Send">Send a signal</button><button type="button" class="btn btn-ghost btn-sm" id="n3Spin">Pause spin</button></div>
          <div class="stats3">
            <div class="stat"><span>Rotation traveled</span><strong id="n3Turn">0°</strong></div>
            <div class="stat"><span>Signals sent</span><strong id="n3Sig">0</strong></div>
            <div class="stat"><span>Goal</span><strong id="n3Goal">Not yet</strong></div>
          </div>
        </div>
      </div>`;
    const cv = $(".lab-cv", st);
    const layers = [3, 4, 2, 1];
    const nodes = [], idx = [];
    layers.forEach((n, L) => {
      idx[L] = [];
      for (let i = 0; i < n; i++) {
        idx[L].push(nodes.length);
        nodes.push({ L, x: (L - 1.5) * 150, y: (i - (n - 1) / 2) * 78, z: Math.sin(L * 1.7 + i * 1.3) * 110, glow: 0 });
      }
    });
    const edges = [];
    for (let L = 0; L < layers.length - 1; L++) idx[L].forEach(a => idx[L + 1].forEach(b => edges.push([a, b])));
    let ax = 0.3, ay = -0.6, spin = !reduced, dragging = null, turned = 0, sig = null, sigCount = 0, sigDone = false, finished = false;
    let ctx = null, raf = null, last = 0;
    const project = (x, y, z) => {
      const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      const f = 520 / (520 + z2);
      return { x: W / 2 + x1 * f, y: H / 2 - 10 + y1 * f, f, z: z2 };
    };
    const colorOf = L => L === 0 ? LC.blue : L === layers.length - 1 ? LC.crimson : LC.gold;
    const choosePath = () => {
      const path = [];
      for (let L = 0; L < layers.length; L++) path.push(idx[L][Math.floor(Math.random() * idx[L].length)]);
      return path;
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = LC.bg; ctx.fillRect(0, 0, W, H);
      const P = nodes.map(n => project(n.x, n.y, n.z));
      edges.forEach(([a, b]) => {
        const pa = P[a], pb = P[b];
        const depth = (pa.z + pb.z) / 2;
        const alpha = clamp(0.55 - depth / 400, 0.12, 0.75);
        ctx.strokeStyle = `rgba(232,176,75,${alpha})`;
        ctx.lineWidth = 1.5 * (pa.f + pb.f) / 2;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      });
      const order = nodes.map((_, i) => i).sort((a, b) => P[b].z - P[a].z);
      order.forEach(i => {
        const p = P[i], n = nodes[i], r = 10 * p.f;
        if (n.glow > 0) {
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.2, 0, 7);
          ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7);
        ctx.fillStyle = colorOf(n.L); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = "#0b0d1c"; ctx.stroke();
      });
      if (sig) {
        const seg = Math.min(layers.length - 2, Math.floor(sig.t));
        const f = sig.t - seg;
        const A = P[sig.path[seg]], B = P[sig.path[seg + 1]];
        const x = A.x + (B.x - A.x) * f, y = A.y + (B.y - A.y) * f;
        ctx.beginPath(); ctx.arc(x, y, 9, 0, 7);
        ctx.fillStyle = "#ffffff"; ctx.shadowColor = LC.gold; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0;
      }
      const labels = [["Inputs", 0], ["Hidden layers", 1.5], ["Output", 3]];
      ctx.fillStyle = LC.text; ctx.font = "700 14px 'Alegreya Sans', sans-serif"; ctx.textAlign = "center";
      labels.forEach(([text, L]) => { const p = project((L - 1.5) * 150, 175, 0); ctx.fillText(text, p.x, p.y); });
    };
    const updateStats = () => {
      $("#n3Turn", st).textContent = Math.round(turned * 180 / Math.PI) + "°";
      $("#n3Sig", st).textContent = sigCount;
      const full = turned >= 2 * Math.PI;
      $("#n3Goal", st).textContent = finished ? "Done" : full && sigDone ? "Ready" : full ? "Send a signal" : "Turn more";
    };
    const loop = now => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      if (spin && !dragging) ay += 0.25 * dt;
      if (sig) {
        sig.t += dt * 0.9;
        const reached = Math.floor(sig.t);
        for (let k = 0; k <= reached && k < sig.path.length; k++) nodes[sig.path[k]].glow = 1;
        if (sig.t >= layers.length - 1) { sigDone = true; sig = null; updateStats(); }
      }
      nodes.forEach(n => { if (n.glow > 0) n.glow = Math.max(0, n.glow - dt * 0.6); });
      draw();
      if (!finished && turned >= 2 * Math.PI && sigDone) {
        finished = true; updateStats();
        done("You turned the network through a full circle and followed a signal from input to output.");
      }
      raf = requestAnimationFrame(loop);
    };
    const resize = () => { ctx = fitCanvas(cv, W, H); draw(); };
    cv.addEventListener("pointerdown", e => { dragging = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => {
      if (!dragging) return;
      const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
      dragging = { x: e.clientX, y: e.clientY };
      ay += dx * 0.01;
      ax = clamp(ax + dy * 0.01, -1.4, 1.4);
      turned += Math.hypot(dx, dy) * 0.01;
      updateStats();
    });
    const up = () => { dragging = null; };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    $("#n3Send", st).addEventListener("click", () => {
      if (sig) return;
      sig = { t: 0, path: choosePath() };
      sigCount++; sfx.zap(); updateStats();
      $("#n3Cap", st).textContent = "The glowing dot is a signal moving from the inputs toward the output.";
    });
    $("#n3Spin", st).addEventListener("click", e => {
      spin = !spin;
      e.currentTarget.textContent = spin ? "Pause spin" : "Start spin";
      sfx.click();
    });
    window.addEventListener("resize", resize);
    updateStats();
    requestAnimationFrame(() => { resize(); last = performance.now(); raf = requestAnimationFrame(loop); });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }
};
/* Hallucination Hunt: an AI-written paragraph whose citations are partly invented.
   All authors and journals below are fictional examples. */
const HALLU_SOURCES = [
  { id: 1, cite: "Mara Quill-Tessaly (fictional), \"Lanterns of the Northern Archive,\" Journal of Imaginary Records, 2019", real: false, why: "The journal name is invented and the author does not exist in the sample library. Real citations can be looked up by title, author, and journal." },
  { id: 2, cite: "Oren Vale (fictional), \"Stable Patterns in Small Datasets,\" Proceedings of the Example Conference, 2021", real: true, why: "The title, author, and conference all match an entry in the sample library. Checking the details against a catalog confirmed it." },
  { id: 3, cite: "Iris Hadleigh-Bray (fictional), \"The Ninth Filter,\" Annals of Made-Up Studies, 2023", real: false, why: "The article sounds plausible, but a search by title and journal returns nothing. AI systems sometimes invent citations that look right." },
  { id: 4, cite: "Priya Anand (fictional), \"Checking the Checkers,\" Review of Sample Science, 2020", real: true, why: "The author, title, and journal all match a real entry in the sample library." }
];
const HALLU_MODEL = {
  id: "hallu", name: "Hallucination Hunt", icon: "scroll", wing: "tools", chamber: "scriptorium",
  what: "An AI wrote a short report with four citations. Some are real and some were invented. Check each source and sort them.",
  goal: "Sort all four citations correctly. Two are real and two are invented.",
  tryList: [
    "Read the AI-written paragraph. Notice the bracketed numbers that point to the citations.",
    "Press <b>Check source</b> on a citation. The sample library will say whether a matching entry exists.",
    "Mark each citation <b>Real</b> or <b>Invented</b>, then press <b>Reveal</b> to compare your answers.",
    "Think about what you would do with a real report before you trust it."
  ],
  explain: `<p>Large language models predict likely words. They do not look up facts, so they can write a citation that <strong>looks perfect and does not exist</strong>. This is called a <strong>hallucination</strong>.</p>
    <p>The fix is simple and it is your job: <strong>check every citation</strong> in a library, catalog, or database before you use it. A correct-looking title is not proof.</p>
    <p>All names and journals in this lab are fictional examples.</p>`,
  mount(st, done) {
    const marks = {};
    let revealed = false, finished = false;
    const checked = {};
    st.innerHTML = `
      <div class="hallu-wrap">
        <p class="hallu-para">A recent study showed that small datasets can still train useful models<sup>[1]</sup>. Other teams found that stable patterns matter more than size<sup>[2]</sup>. Researchers have also argued that AI filters can remove junk messages before they reach a person<sup>[3]</sup>, and that careful checking of results is essential<sup>[4]</sup>.</p>
        <div class="hallu-list">${HALLU_SOURCES.map(s => `
          <div class="hallu-item" data-id="${s.id}">
            <div><span class="sm-tag">CITATION [${s.id}]</span>${esc(s.cite)}</div>
            <div class="sm-btns">
              <button type="button" class="btn btn-ghost btn-sm" data-act="check">Check source</button>
              <button type="button" data-y="real" aria-pressed="false">Real</button>
              <button type="button" data-y="fake" aria-pressed="false">Invented</button>
            </div>
            <p class="hallu-result" aria-live="polite"></p>
          </div>`).join("")}
        </div>
        <div class="btn-row"><button type="button" class="btn btn-gold btn-sm" id="hlReveal">Reveal</button></div>
        <p class="spam-verdict" id="hlScore"></p>
      </div>`;
    const setMark = (id, v) => {
      marks[id] = v;
      $$(`.hallu-item[data-id="${id}"] .sm-btns button[data-y]`, st).forEach(b => {
        const on = b.dataset.y === v;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      });
    };
    $$(".hallu-item", st).forEach(item => {
      const id = +item.dataset.id, src = HALLU_SOURCES.find(s => s.id === id);
      item.querySelector('[data-act="check"]').addEventListener("click", () => {
        checked[id] = true; sfx.click();
        item.querySelector(".hallu-result").textContent = `Library check: ${src.real ? "a matching entry was found." : "no matching entry was found."} ${src.why}`;
      });
      item.querySelectorAll("button[data-y]").forEach(b => b.addEventListener("click", () => {
        setMark(id, b.dataset.y); sfx.click();
      }));
    });
    $("#hlReveal", st).addEventListener("click", () => {
      if (Object.keys(marks).length < HALLU_SOURCES.length) {
        $("#hlScore", st).textContent = "Mark all four citations first.";
        return;
      }
      revealed = true;
      let right = 0;
      HALLU_SOURCES.forEach(s => {
        const ok = (marks[s.id] === "real") === s.real;
        if (ok) right++;
        const item = st.querySelector(`.hallu-item[data-id="${s.id}"]`);
        item.classList.toggle("right", ok);
        item.classList.toggle("wrong", !ok);
        item.querySelector(".hallu-result").textContent = `${ok ? "Correct." : "Not quite."} ${s.why}`;
      });
      $("#hlScore", st).textContent = `${right} of ${HALLU_SOURCES.length} correct.`;
      if (right === HALLU_SOURCES.length && !finished) {
        finished = true; sfx.good();
        done("You checked every citation and separated real sources from invented ones.");
      } else sfx.bad();
    });
    return () => {};
  }
};

/* Debate the Dragon: Vortigrax makes a claim. The student picks the rebuttal
   that is backed by a real lesson concept. */
const DEBATE_ROUNDS = [
  { claim: "A computer model is just a fixed list of rules, so it cannot make mistakes it wasn't programmed for.", choices: [
      { t: "Models learn patterns from examples, so they can make new kinds of mistakes that no rule predicted.", ok: true },
      { t: "Models are always correct because computers do not make arithmetic errors.", ok: false },
      { t: "Models only repeat the exact examples they saw during training.", ok: false } ] },
  { claim: "If a model is 95% accurate, you should trust it for every decision.", choices: [
      { t: "Accuracy depends on the task and the cost of mistakes, and you should check results on new data.", ok: true },
      { t: "Any score above 90% proves the model is fair.", ok: false },
      { t: "Accuracy never matters once a model has been trained.", ok: false } ] },
  { claim: "If an AI answer includes a citation, the citation must be real.", choices: [
      { t: "Models can invent citations that look correct, so each source needs checking in a library or database.", ok: true },
      { t: "Citations are always verified by the AI before it writes them.", ok: false },
      { t: "Citations only appear when the model has searched the internet.", ok: false } ] }
];
const DEBATE_MODEL = {
  id: "debate", name: "Debate the Dragon", icon: "dragon", wing: "ethics", chamber: "court",
  what: "Vortigrax makes claims about AI. Answer each one with a rebuttal that a careful reasoner would accept.",
  goal: "Win all three rounds by choosing the rebuttal that is actually supported.",
  tryList: [
    "Read Vortigrax's claim carefully. Look for words such as <b>always</b>, <b>never</b>, or <b>proves</b>.",
    "Choose the rebuttal that is true and specific. Confident-sounding wrong answers are common.",
    "After each round, read the explanation and connect it to a lesson in the Castle."
  ],
  explain: `<p>Strong arguments about AI avoid absolute words. A model can be useful and still make mistakes. Checking on <strong>new data</strong> and knowing the <strong>cost of mistakes</strong> are the core habits of careful evaluation.</p>
    <p>This is also how you should argue with an AI chatbot: ask it for evidence, and check that evidence yourself.</p>`,
  mount(st, done) {
    let round = 0, wins = 0, finished = false;
    const draw = () => {
      if (round >= DEBATE_ROUNDS.length) {
        st.innerHTML = `<div class="debate"><p class="debate-claim">Vortigrax retreats to his keep. You won ${wins} of ${DEBATE_ROUNDS.length} rounds.</p>
          <div class="btn-row"><button type="button" class="btn btn-ghost btn-sm" id="dbAgain">Debate again</button></div></div>`;
        $("#dbAgain", st).addEventListener("click", () => { round = 0; wins = 0; draw(); });
        if (wins === DEBATE_ROUNDS.length && !finished) { finished = true; done("You beat Vortigrax in every round with supported rebuttals."); }
        return;
      }
      const r = DEBATE_ROUNDS[round], order = shuffle(r.choices.map((c, i) => i));
      st.innerHTML = `<div class="debate">
        <p class="eyebrow">Round ${round + 1} of ${DEBATE_ROUNDS.length}</p>
        <p class="debate-claim"><b>Vortigrax claims:</b> “${esc(r.claim)}”</p>
        <div class="choices">${order.map((ci, n) => `<button type="button" class="choice" data-ci="${ci}"><span class="letter">${"ABC"[n]}</span><span>${esc(r.choices[ci].t)}</span></button>`).join("")}</div>
        <p class="spam-verdict" id="dbOut"></p></div>`;
      $$(".choice", st).forEach(b => b.addEventListener("click", () => {
        const c = r.choices[+b.dataset.ci];
        $$(".choice", st).forEach(x => { x.disabled = true; if (r.choices[+x.dataset.ci].ok) x.classList.add("right"); });
        if (c.ok) { wins++; sfx.good(); b.classList.add("right"); } else { sfx.bad(); b.classList.add("wrong"); }
        $("#dbOut", st).innerHTML = `<b>${c.ok ? "The dragon concedes." : "The dragon laughs."}</b> ${c.ok ? "This rebuttal is specific and supported." : "This answer is wrong or too absolute."}`;
        const next = document.createElement("button");
        next.type = "button"; next.className = "btn btn-gold btn-sm"; next.textContent = round < DEBATE_ROUNDS.length - 1 ? "Next round →" : "See the result";
        next.addEventListener("click", () => { round++; draw(); });
        $("#dbOut", st).appendChild(document.createElement("br"));
        $("#dbOut", st).appendChild(next);
      }));
    };
    draw();
    return () => {};
  }
};
LAB_MODELS.push(SPAM_MODEL, NET3D_MODEL, HALLU_MODEL, DEBATE_MODEL);

/* ---------- Animated explainer (video-style, drawn live on a canvas) ---------- */
Enh.PTS = [[.14, .28, 0], [.22, .44, 0], [.31, .18, 0], [.38, .36, 0], [.12, .58, 0], [.45, .12, 0], [.30, .56, 0],
  [.58, .62, 1], [.66, .44, 1], [.74, .70, 1], [.84, .52, 1], [.62, .80, 1], [.90, .82, 1], [.50, .48, 1]];
Enh.buildReel = function () {
  const host = $("#journey");
  if (!host || $("#reelCv")) return;
  const wrap = document.createElement("div");
  wrap.className = "wrap section";
  wrap.innerHTML = `<div class="section-head center"><h2>See how AI learns in 24 seconds</h2></div>
    <div class="panel reel">
      <canvas id="reelCv" aria-label="Animated explainer: data, a model, the loss, and gradient descent"></canvas>
      <div class="reel-cap">
        <p id="reelText"></p>
        <div class="reel-ctl"><button type="button" class="btn btn-ghost btn-sm" id="reelPlay">${reduced ? "Play" : "Pause"}</button>
          <div class="reel-dots" id="reelDots"><span></span><span></span><span></span><span></span></div></div>
      </div></div>`;
  host.parentNode.insertBefore(wrap, host.nextSibling);
  const CAPS = [
    "Step 1 · Data. Each dot is one example. Gold dots are knights, and red dots are bandits.",
    "Step 2 · Model. This model is just a line that tries to follow the dots. It starts in a random place.",
    "Step 3 · Mistakes. Bigger squares mean bigger mistakes. The total of all the mistakes is called the loss.",
    "Step 4 · Training. The computer adjusts the line a little at a time, so the loss rolls downhill until it is low."
  ];
  const W = 600, H = 360, SPAN = 6;
  const cv = $("#reelCv");
  const px = x => 50 + x * (W - 90), py = y => H - 40 - y * (H - 80);
  let ctx = null, t = 0, playing = !reduced, raf = null, last = 0, scene = -1;
  const A0 = -0.2, B0 = 0.2, A1 = -0.6, B1 = 0.85;
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = LC.bg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = LC.grid; ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(50 + i * (W - 90) / 8, 30); ctx.lineTo(50 + i * (W - 90) / 8, H - 40); ctx.stroke(); }
    ctx.strokeStyle = LC.axis; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(50, 30); ctx.lineTo(50, H - 40); ctx.lineTo(W - 40, H - 40); ctx.stroke();
    const cur = Math.floor((t % (4 * SPAN)) / SPAN), u = (t % SPAN) / SPAN;
    if (cur !== scene) {
      scene = cur;
      $("#reelText", $("#view-home")).textContent = CAPS[cur];
      $$("#reelDots span").forEach((s, i) => s.classList.toggle("on", i === cur));
    }
    const e = 0.5 - 0.5 * Math.cos(Math.PI * clamp(u, 0, 1));
    const dotAt = (x, y, col, r = 7) => { ctx.beginPath(); ctx.arc(px(x), py(y), r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = "#0b0d1c"; ctx.lineWidth = 2; ctx.stroke(); };
    const lineAt = (a, b, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.shadowColor = LC.gold; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(px(0), py(b)); ctx.lineTo(px(1), py(a + b)); ctx.stroke(); ctx.shadowBlur = 0;
    };
    if (cur === 0) {
      const k = Math.min(Enh.PTS.length, Math.floor(u * Enh.PTS.length * 1.3) + 1);
      Enh.PTS.slice(0, k).forEach(([x, y, c]) => dotAt(x, y, c ? LC.gold : LC.crimson));
    } else if (cur === 1) {
      const a = lerp(A0, A1, e), b = lerp(B0, B1, e);
      Enh.PTS.forEach(([x, y, c]) => dotAt(x, y, c ? LC.gold : LC.crimson));
      lineAt(a, b, "#fff");
    } else if (cur === 2) {
      const a = lerp(A0, A1, e), b = lerp(B0, B1, e);
      Enh.PTS.forEach(([x, y, c]) => {
        const line = a * x + b, r = y - line;
        ctx.fillStyle = "rgba(224,72,95,.28)"; ctx.strokeStyle = "rgba(224,72,95,.85)"; ctx.lineWidth = 1.5;
        const top = py(Math.max(y, line)), bot = py(Math.min(y, line));
        const side = Math.abs(bot - top);
        const sx = px(x);
        ctx.fillRect(sx, top, side, side); ctx.strokeRect(sx, top, side, side);
        dotAt(x, y, c ? LC.gold : LC.crimson, 5);
        void r;
      });
      lineAt(a, b, "#fff");
    } else {
      const f = x => (x - 0.7) * (x - 0.7) * 1.2 + 0.05;
      ctx.strokeStyle = LC.teal; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const x = i / 100; i ? ctx.lineTo(px(x), py(f(x) / 1.3)) : ctx.moveTo(px(x), py(f(x) / 1.3)); }
      ctx.stroke();
      const x = lerp(0.0, 0.7, e);
      for (let s = 0; s < 6; s++) { const xx = lerp(0.0, x, s / 6); ctx.beginPath(); ctx.arc(px(xx), py(f(xx) / 1.3), 4, 0, 7); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill(); }
      ctx.beginPath(); ctx.arc(px(x), py(f(x) / 1.3), 9, 0, 7); ctx.fillStyle = "#fff"; ctx.shadowColor = LC.gold; ctx.shadowBlur = 14; ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = LC.text; ctx.font = "700 14px 'Alegreya Sans', sans-serif"; ctx.textAlign = "left";
      ctx.fillText("loss", px(0.02), py(0.95));
      ctx.fillText("weight", px(0.8), H - 16);
    }
  };
  const loop = now => {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (playing) t += dt;
    if (ctx) frame();
    raf = requestAnimationFrame(loop);
  };
  const resize = () => { ctx = fitCanvas(cv, W, H); frame(); };
  $("#reelPlay").addEventListener("click", e => {
    playing = !playing;
    e.currentTarget.textContent = playing ? "Pause" : "Play";
    sfx.click();
  });
  window.addEventListener("resize", resize);
  requestAnimationFrame(() => { resize(); if (!reduced) { last = performance.now(); raf = requestAnimationFrame(loop); } });
};

/* ---------- Motion: scroll reveal, card hover, hero parallax ---------- */
Enh.revealIO = (typeof IntersectionObserver !== "undefined") ? new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("rv-in"); Enh.revealIO.unobserve(en.target); }
  });
}, { threshold: 0.12 }) : null;
Enh.bindReveal = function () {
  if (reduced || !Enh.revealIO) return;
  $$(".journey-card, .how-card, .wb-card, .ach, .lex-card").forEach(el => {
    if (el.dataset.rv) return;
    el.dataset.rv = "1";
    el.classList.add("rv-ready");
    Enh.revealIO.observe(el);
  });
};
Enh.bindParallax = function () {
  if (reduced) return;
  window.addEventListener("pointermove", e => {
    const scene = $("#castleScene");
    if (!scene || !$("#view-home").classList.contains("active")) return;
    const r = scene.getBoundingClientRect();
    if (!r.width) return;
    const x = (e.clientX - (r.left + r.width / 2)) / r.width;
    const y = (e.clientY - (r.top + r.height / 2)) / r.height;
    scene.style.transform = `translate(${(x * -14).toFixed(1)}px, ${(y * -10).toFixed(1)}px)`;
  }, { passive: true });
};

/* ---------- Wiring ---------- */
Enh.wrapMethods = function () {
  const origRS = chamberView.renderScroll;
  chamberView.renderScroll = function (stage, i) {
    origRS.call(this, stage, i);
    Enh.decorateTerms(stage.querySelector(".scroll-body"));
  };
  const origRender = chamberView.renderStep;
  chamberView.renderStep = function () {
    origRender.call(this);
    if (this.step === 4) Enh.checklist(this.ch);
    Enh.scheduleTranslate();
    Enh.bindReveal();
  };
  const origHonors = honors.render;
  honors.render = function () { origHonors.call(this); Enh.renderReviewPanel(); Enh.scheduleTranslate(); };
  const origLab = lab.open;
  lab.open = function (id, scroll) {
    origLab.call(this, id, scroll);
    $$("#labStage textarea, #labStage input[placeholder]").forEach(el => el.removeAttribute("placeholder"));
    Enh.scheduleTranslate();
    Enh.bindReveal();
  };
  const origLex = lexicon.draw;
  lexicon.draw = function () { origLex.call(this); Enh.scheduleTranslate(); };
};

window.addEventListener("DOMContentLoaded", () => {
  Enh.buildSearch();
  Enh.setupBattle();
  Enh.wrapMethods();
  Enh.watchFeedback();
  Enh.buildReel();
  Enh.bindParallax();
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest(".term");
    if (t) { Enh.openPop(t); return; }
    if (Enh.pop && !e.target.closest(".term-pop")) Enh.closePop();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") Enh.closePop();
    if (e.key === "Enter" && e.target.classList && e.target.classList.contains("term")) Enh.openPop(e.target);
  });
  window.addEventListener("scroll", Enh.closePop, { passive: true });
  window.addEventListener("hashchange", () => setTimeout(() => { Enh.translateAll(); Enh.bindReveal(); }, 0));
  const scheduleTargets = ["main", ".hud"].map(s => document.querySelector(s)).filter(Boolean);
  const mo = new MutationObserver(() => Enh.scheduleTranslate());
  scheduleTargets.forEach(el => mo.observe(el, { childList: true, subtree: true }));
  if (store.s.lang === "es") Enh.translateAll();
  Enh.syncLangButtons();
  Enh.bindReveal();
});