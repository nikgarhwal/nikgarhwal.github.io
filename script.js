// =====================================================================
// ONARIMA AI · script.js (v6)
// Lines starting with // are notes for you; the browser ignores them.
//  1. Start-up (marks that JavaScript works, so animations may hide content)
//  2. Theme and calm-motion switches
//  3. Header menus (mega menu, phone menu)
//  4. Capability cards and detail pop-ups
//  5. Agent trace demo
//  6. Nari's eyes follow the mouse
//  8. Scroll effects (reveal, phase line)
//  9. Forms (contact opens email app, newsletter placeholder)
// 10. The 3D brain (Three.js, loaded only when needed)
// =====================================================================
"use strict";

// ---------- 1. Start-up ----------
const root = document.documentElement;
root.classList.add("js-ready");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = () => root.dataset.motion === "reduced";
const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// ---------- 2. Theme and calm motion ----------
const themeBtn = $("#themeToggle");
const motionBtn = $("#motionToggle");
function syncButtons() {
  const light = root.dataset.theme === "light";
  themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  motionBtn.setAttribute("aria-pressed", String(calm()));
  $('meta[name="theme-color"]').setAttribute("content", light ? "#f5f5f8" : "#07070c");
}
themeBtn.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  save("theme", root.dataset.theme);
  syncButtons();
  if (window.brain) window.brain.setTheme(root.dataset.theme);
});
motionBtn.addEventListener("click", () => {
  root.dataset.motion = calm() ? "full" : "reduced";
  save("motion", root.dataset.motion);
  syncButtons();
});
syncButtons();

// ---------- 3. Header menus ----------
const burger = $("#burger");
const navLinks = $("#navLinks");
const megaWrap = $(".has-mega");
const megaBtn = $(".mega-trigger");
function setMenu(open) {
  navLinks.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
}
function setMega(open) {
  megaWrap.classList.toggle("open", open);
  megaBtn.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
megaBtn.addEventListener("click", () => setMega(!megaWrap.classList.contains("open")));
navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) { setMenu(false); setMega(false); } });
document.addEventListener("click", (e) => { if (!e.target.closest(".has-mega")) setMega(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { setMega(false); setMenu(false); } });

// ---------- 4. Capability cards and their detail pop-ups ----------
// "What you get" opens a pop-up (a native <dialog>, so Esc and keyboard focus work for free).
$$("[data-open]").forEach((btn) => {
  const dlg = document.getElementById(btn.dataset.open);
  btn.addEventListener("click", () => dlg.showModal());
});
$$(".cap-dialog").forEach((dlg) => {
  $(".dlg-close", dlg).addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // click outside closes
  $(".dlg-cta", dlg).addEventListener("click", () => dlg.close());
});
// Links that name a capability scroll to its card and briefly highlight it
$$("[data-goto]").forEach((a) => a.addEventListener("click", () => {
  const card = document.getElementById("cap-" + a.dataset.goto);
  if (!card) return;
  card.classList.remove("flash");
  setTimeout(() => card.classList.add("flash"), 450);
}));
// A soft light follows the pointer across each card
$$(".cap-card").forEach((card) => card.addEventListener("pointermove", (e) => {
  const r = card.getBoundingClientRect();
  card.style.setProperty("--mx", e.clientX - r.left + "px");
  card.style.setProperty("--my", e.clientY - r.top + "px");
}));

// ---------- 5. Agent trace demo ----------
// Each run: what the user asked, the steps (name, kind, depth, start s, duration s, tokens),
// the final answer and the scores. Numbers are illustrative.
const RUNS = [
  {
    id: "run_8f2c41",
    input: "New enquiry from Priya at Acme Finance: \"Can you automate our invoice follow-ups?\"",
    steps: [
      ["lead_followup_agent", "chain", 0, 0, 4.8, 3120],
      ["classify_intent", "llm", 1, 0.1, 0.7, 410],
      ["crm.lookup_contact", "tool", 1, 0.85, 0.5, 0],
      ["retrieve_case_studies", "retriever", 1, 1.4, 0.6, 0],
      ["draft_reply", "llm", 1, 2.05, 1.9, 2310],
      ["crm.log_activity", "tool", 1, 4.0, 0.4, 0],
      ["eval.tone_and_facts", "eval", 1, 4.42, 0.35, 400],
    ],
    output: "Reply drafted and waiting for your approval. Priya is tagged as a warm lead (finance, about 40 staff), the invoice automation case study is attached, and a follow-up task is set for Thursday.",
    cost: 0.84, score: 0.94,
    say: ["Reading the email and checking who Priya is…", "Done. I drafted the reply but a person approves it before it goes out."],
  },
  {
    id: "run_31d7a9",
    input: "What is our refund window for annual plans?",
    steps: [
      ["rag_pipeline", "chain", 0, 0, 2.9, 2240],
      ["rewrite_query", "llm", 1, 0.05, 0.45, 180],
      ["vector_search", "retriever", 1, 0.55, 0.35, 0],
      ["rerank_passages", "tool", 1, 0.92, 0.3, 0],
      ["answer_with_citations", "llm", 1, 1.25, 1.3, 1890],
      ["format_sources", "tool", 1, 2.57, 0.1, 0],
      ["eval.grounding", "eval", 1, 2.68, 0.22, 170],
    ],
    output: "Annual plans get a full refund within 30 days of purchase, and a pro-rata refund up to day 90 [policy.pdf, p.12]. Money returns to the original payment method within 7 working days [billing-faq.pdf, p.3].",
    cost: 0.41, score: 0.97,
    say: ["Searching the company documents for the right pages…", "Every sentence points to the page it came from, so you can check me."],
  },
  {
    id: "run_c90b12",
    input: "My landlord kept my security deposit after I moved out. What can I do?",
    steps: [
      ["legal_research_agent", "chain", 0, 0, 6.2, 5480],
      ["detect_jurisdiction", "llm", 1, 0.1, 0.5, 320],
      ["search_statutes", "retriever", 1, 0.65, 0.8, 0],
      ["search_case_law", "retriever", 1, 1.5, 1.1, 0],
      ["reason_and_answer", "llm", 1, 2.7, 2.6, 4720],
      ["verify_citations", "tool", 1, 5.35, 0.45, 0],
      ["eval.legal_accuracy", "eval", 1, 5.85, 0.35, 440],
    ],
    output: "Ask for the deposit back in writing, then send a legal notice with a deadline. If it is still withheld, you can file a civil suit for recovery. Check your state's rent law and the Model Tenancy Act, 2021, section 11, where your state has adopted it. General information, not legal advice.",
    cost: 1.52, score: 0.91,
    say: ["Working out which laws apply, then finding the sections…", "I checked every citation before answering. A lawyer still has the final word."],
  },
  {
    id: "run_5ae6f0",
    input: "Prepare this week's sales summary for the leadership team.",
    steps: [
      ["weekly_sales_report", "chain", 0, 0, 5.1, 2650],
      ["sql.query_sales", "tool", 1, 0.1, 1.2, 0],
      ["clean_and_aggregate", "tool", 1, 1.35, 0.6, 0],
      ["forecast_next_week", "tool", 1, 2.0, 0.9, 0],
      ["write_summary", "llm", 1, 2.95, 1.6, 2400],
      ["render_chart", "tool", 1, 4.6, 0.3, 0],
      ["eval.numbers_match", "eval", 1, 4.75, 0.3, 250],
    ],
    output: "Revenue ₹18.4 L, up 6% on last week. Pune and Jaipur led growth; the north region slipped 3% because of stock-outs. Forecast for next week: ₹19.1 L (±4%). Chart attached and shared with leadership.",
    cost: 0.62, score: 0.96,
    say: ["Pulling the numbers from the database…", "Report sent. I double-checked that every number matches the data."],
  },
];
const rowsEl = $("#traceRows");
const statusEl = $("#runStatus");
const outEl = $("#runOutput");
const sayEl = $("#nariSay");
let runToken = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const inr = (n, d = 0) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

function setStatus(state, text) {
  statusEl.className = "run-status " + state;
  statusEl.innerHTML = "";
  statusEl.append(document.createElement("i"), text);
}
function buildRow(step, total) {
  const [name, kind, depth, start, dur, tokens] = step;
  const row = document.createElement("div");
  row.className = "tr";
  row.setAttribute("role", "row");
  const cell = (cls) => { const s = document.createElement("span"); s.setAttribute("role", "cell"); if (cls) s.className = cls; row.append(s); return s; };
  const c1 = cell("step d" + depth);
  const badge = document.createElement("span"); badge.className = "kind k-" + kind; badge.textContent = kind.toUpperCase();
  const label = document.createElement("span"); label.className = "name"; label.textContent = name;
  c1.append(badge, label);
  const lane = cell("lane");
  const bar = document.createElement("i"); bar.className = "k-" + kind;
  bar.style.left = (start / total) * 100 + "%";
  bar.style.width = Math.max((dur / total) * 100, 1.5) + "%";
  lane.append(bar);
  cell("num").textContent = dur.toFixed(2) + " s";
  cell("num").textContent = tokens ? tokens.toLocaleString("en-IN") : "–";
  return row;
}
async function playRun(i) {
  const run = RUNS[i];
  const token = ++runToken;
  const fast = calm();
  const total = run.steps[0][4];
  const tokens = run.steps[0][5];
  $$("#scenarios [role=radio]").forEach((b, j) => { b.setAttribute("aria-checked", String(j === i)); b.tabIndex = j === i ? 0 : -1; });
  $("#runId").textContent = run.id;
  $("#runInput").textContent = run.input;
  rowsEl.innerHTML = "";
  outEl.textContent = "";
  outEl.classList.remove("typing");
  ["#mLatency", "#mTokens", "#mCost", "#mScore"].forEach((s) => ($(s).textContent = "–"));
  sayEl.textContent = run.say[0];
  setStatus("running", "running");
  const rows = run.steps.map((s) => buildRow(s, total));
  rows.forEach((r) => rowsEl.append(r));
  const t0 = performance.now();
  // show each step when its start time arrives (0.45 s of animation per 1 s of run time)
  for (let k = 0; k < rows.length; k++) {
    if (!fast) await wait(k === 0 ? 120 : Math.max(140, (run.steps[k][3] - run.steps[k - 1][3]) * 450));
    if (token !== runToken) return;
    rows[k].classList.add("in");
    if (!fast) $("#runTotal").textContent = Math.min(total, ((performance.now() - t0) / 450)).toFixed(2) + " s";
  }
  if (!fast) await wait(500);
  if (token !== runToken) return;
  $("#runTotal").textContent = total.toFixed(2) + " s";
  setStatus("done", "success");
  // type the answer
  if (fast) outEl.textContent = run.output;
  else {
    outEl.classList.add("typing");
    for (let c = 0; c <= run.output.length; c += 3) {
      if (token !== runToken) return;
      outEl.textContent = run.output.slice(0, c);
      await wait(14);
    }
    outEl.textContent = run.output;
    outEl.classList.remove("typing");
  }
  $("#mLatency").textContent = total.toFixed(1) + " s";
  $("#mTokens").textContent = tokens.toLocaleString("en-IN");
  $("#mCost").textContent = inr(run.cost, 2);
  $("#mScore").textContent = run.score.toFixed(2);
  sayEl.textContent = run.say[1];
}
const radios = $$("#scenarios [role=radio]");
radios.forEach((b, i) => {
  b.addEventListener("click", () => playRun(i));
  b.addEventListener("keydown", (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); const n = (i + d + radios.length) % radios.length; radios[n].focus(); playRun(n); }
  });
});
// Start the first run the first time the section scrolls into view
new IntersectionObserver((entries, obs) => {
  if (entries[0].isIntersecting) { playRun(0); obs.disconnect(); }
}, { threshold: 0.35 }).observe($(".trace-app"));

// ---------- 6. Nari's eyes follow the mouse ----------
const eyes = $$(".nari-eyes");
let eyeFrame = 0;
window.addEventListener("pointermove", (e) => {
  if (eyeFrame || calm()) return;
  eyeFrame = requestAnimationFrame(() => {
    eyeFrame = 0;
    eyes.forEach((g) => {
      const r = g.closest("svg").getBoundingClientRect();
      const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 300));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 300));
      g.style.transform = `translate(${dx * 5}px, ${dy * 4}px)`;
    });
  });
}, { passive: true });

// ---------- 8. Scroll effects ----------
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); } });
}, { rootMargin: "0px 0px -8% 0px" });
$$(".reveal").forEach((el) => revealObs.observe(el));

const phases = $("#phases");
const phaseLine = $("#phaseProgress");
const phaseCards = $$(".phase");
let scrollFrame = 0;
function onScroll() {
  scrollFrame = 0;
  $("#nav").classList.toggle("scrolled", scrollY > 8);
  const r = phases.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height * 0.9)));
  phaseLine.style.strokeDashoffset = String(1 - p);
  phaseCards.forEach((c, i) => c.classList.toggle("lit", p >= i / phaseCards.length + 0.02));
}
window.addEventListener("scroll", () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(onScroll); }, { passive: true });
onScroll();

// ---------- 9. Forms ----------
const BUSINESS_EMAIL = "YOUR-EMAIL@example.com"; // TODO: your real business email
$("#contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const subject = encodeURIComponent(`Project enquiry: ${f.get("service")}`);
  const body = encodeURIComponent(`Name: ${f.get("name")}\nEmail: ${f.get("email")}\n\n${f.get("message")}`);
  window.location.href = `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
});
$("#newsForm").addEventListener("submit", (e) => {
  e.preventDefault(); // TODO: connect a newsletter service
  e.target.querySelector("button").textContent = "Subscribed ✓";
});

// ---------- 10. The 3D brain ----------
// About 6,000 glowing points shaped like a brain, joined by faint "synapse" lines,
// with bright signals travelling along them. Each of the 7 regions stands for a capability:
// hover a capability below the brain and its region lights up.
const brainBox = $("#brainBox");
const capLinks = $$("#capIndex a");
const REGION_NAMES = ["AI STRATEGY · FRONTAL", "LLM AND RAG · LANGUAGE", "AGENTS · MOTOR", "CONVERSATIONAL · TEMPORAL", "MACHINE LEARNING · VISUAL", "DATA AND BI · CEREBELLUM", "MLOPS · BRAIN STEM"];
let userRegion = null, autoRegion = -1;
function showRegion(r) {
  capLinks.forEach((a) => a.classList.toggle("on", +a.dataset.region === r));
  $("#hudRegion").textContent = r == null || r < 0 ? "ALL REGIONS" : REGION_NAMES[r];
  if (window.brain) window.brain.setRegion(r);
}
capLinks.forEach((a) => {
  a.addEventListener("pointerenter", () => { userRegion = +a.dataset.region; showRegion(userRegion); });
  a.addEventListener("focus", () => { userRegion = +a.dataset.region; showRegion(userRegion); });
  a.addEventListener("pointerleave", () => { userRegion = null; showRegion(null); });
  a.addEventListener("blur", () => { userRegion = null; showRegion(null); });
});
// Gently cycle through regions so visitors see the link between brain and capabilities
setInterval(() => {
  if (userRegion != null || calm() || document.hidden) return;
  autoRegion = autoRegion >= 6 ? -1 : autoRegion + 1;
  showRegion(autoRegion < 0 ? null : autoRegion);
}, 2600);

function loadThree() {
  if (window.THREE) return Promise.resolve();
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = brainBox.dataset.three || "vendor/three.min.js";
    s.onload = ok; s.onerror = fail;
    document.head.append(s);
  });
}
window.addEventListener("load", () => {
  loadThree().then(initBrain).catch(() => brainBox.classList.add("no-3d"));
});

function initBrain() {
  const THREE = window.THREE;
  const canvas = $("#brain");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { brainBox.classList.add("no-3d"); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.05, 3.9);
  const spin = new THREE.Group();
  const brain = new THREE.Group();
  spin.add(brain);
  scene.add(spin);

  // soft round dot texture
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  const g = dot.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.8)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const dotTexture = new THREE.CanvasTexture(dot);

  const positions = [], shade = [], region = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const fold = (x, y, z) =>
    Math.sin(x * 9 + Math.sin(y * 7)) * Math.cos(y * 8 + z * 5) * 0.5 +
    Math.sin(z * 11 + x * 4) * Math.cos(x * 6 - y * 3) * 0.5;

  // cerebrum: two hemispheres, split into five lobes by angle around the side axis
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2600; i++) {
      const u = rand(0, Math.PI * 2), v = Math.acos(rand(-1, 1));
      let x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u);
      if (x * side < -0.55) continue;
      const a = Math.atan2(y, z) * 180 / Math.PI; // 0 = front, 90 = top, ±180 = back
      const lobe = a > -30 && a <= 40 ? 0 : a > 40 && a <= 90 ? 1 : a > 90 && a <= 140 ? 2 : a > -150 && a <= -30 ? 3 : 4;
      const r = 1 + fold(x, y, z) * 0.07;
      x = x * 0.62 * r + side * 0.36;
      y = y * 0.74 * r;
      z = z * 1.0 * r;
      if (y < -0.25) y = -0.25 + (y + 0.25) * 0.55;
      if (z > 0.55 && y < 0) y *= 0.8;
      positions.push(x, y + 0.08, z);
      shade.push((z + 1) / 2);
      region.push(lobe);
    }
  }
  // cerebellum (data and BI)
  for (let i = 0; i < 700; i++) {
    const u = rand(0, Math.PI * 2), v = Math.acos(rand(-1, 1));
    const x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u);
    const r = 1 + Math.sin(y * 28) * 0.05;
    positions.push(x * 0.5 * r, y * 0.24 * r - 0.5, z * 0.32 * r - 0.62);
    shade.push(0.05);
    region.push(5);
  }
  // brain stem (MLOps)
  for (let i = 0; i < 360; i++) {
    const a = rand(0, Math.PI * 2), h = rand(0, 1), rr = rand(0.06, 0.12);
    positions.push(Math.cos(a) * rr, -0.42 - h * 0.5, Math.sin(a) * rr - 0.22 - h * 0.12);
    shade.push(0.3);
    region.push(6);
  }

  const count = positions.length / 3;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const colors = new Float32Array(count * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const pointsMat = new THREE.PointsMaterial({ size: 0.04, map: dotTexture, vertexColors: true, transparent: true, depthWrite: false });
  brain.add(new THREE.Points(geo, pointsMat));

  // synapses: join random points to near neighbours
  const linePos = [], segments = [];
  const P = (i) => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  for (let n = 0; n < 1400; n++) {
    const i = Math.floor(Math.random() * count), a = P(i);
    let found = 0;
    for (let t = 0; t < 120 && found < 2; t++) {
      const b = P(Math.floor(Math.random() * count));
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d > 0.04 && d < 0.2) { linePos.push(...a, ...b); segments.push([a, b, region[i]]); found++; }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  brain.add(new THREE.LineSegments(lineGeo, lineMat));

  // signals travelling along synapses
  const SPARKS = 110;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(SPARKS * 3);
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ size: 0.09, map: dotTexture, transparent: true, depthWrite: false });
  brain.add(new THREE.Points(sparkGeo, sparkMat));
  const pick = (r) => {
    if (r == null || r < 0) return segments[Math.floor(Math.random() * segments.length)];
    for (let k = 0; k < 40; k++) { const s = segments[Math.floor(Math.random() * segments.length)]; if (s[2] === r) return s; }
    return segments[Math.floor(Math.random() * segments.length)];
  };
  const sparks = Array.from({ length: SPARKS }, () => ({ seg: pick(), t: Math.random(), speed: rand(0.008, 0.02) }));

  $("#hudNeurons").textContent = count.toLocaleString("en-IN");
  $("#hudSparks").textContent = SPARKS;

  // colours: base gradient, with the active region lit and the rest dimmed
  let theme = root.dataset.theme, active = null;
  function paint() {
    const light = theme === "light";
    const front = new THREE.Color(light ? 0x5a48e8 : 0x9d8cff);
    const back = new THREE.Color(light ? 0x0b9c8f : 0x3fe0d0);
    const hi = new THREE.Color(light ? 0x2f1fd6 : 0xc8f542);
    const bg = new THREE.Color(light ? 0xf5f5f8 : 0x07070c);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      c.copy(back).lerp(front, shade[i]);
      if (active != null) {
        if (region[i] === active) c.copy(hi);
        else c.lerp(bg, light ? 0.72 : 0.68);
      }
      const k = 0.78 + ((i * 9301 + 49297) % 233280) / 233280 * 0.35; // stable sparkle
      colors[i * 3] = c.r * k; colors[i * 3 + 1] = c.g * k; colors[i * 3 + 2] = c.b * k;
    }
    geo.attributes.color.needsUpdate = true;
    const blend = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    pointsMat.blending = lineMat.blending = sparkMat.blending = blend;
    pointsMat.opacity = light ? 0.85 : 0.92;
    lineMat.color.set(light ? 0x5a48e8 : 0x8b7cff);
    lineMat.opacity = active != null ? 0.08 : light ? 0.2 : 0.16;
    sparkMat.color.set(light ? 0x2f1fd6 : 0xc8f542);
    [pointsMat, lineMat, sparkMat].forEach((m) => (m.needsUpdate = true));
  }
  paint();
  window.brain = {
    setTheme(t) { theme = t; paint(); },
    setRegion(r) { active = r == null || r < 0 ? null : r; paint(); sparks.forEach((s) => { s.seg = pick(active); s.t = Math.random(); }); },
  };

  function resize() {
    const w = brainBox.clientWidth, h = brainBox.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole brain in view on narrow screens
    camera.position.z = w / h < 0.9 ? 3.9 / Math.max(0.55, w / h / 0.9) : 3.9;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(brainBox);
  resize();

  // drag to rotate (horizontal drag only on touch, so the page can still scroll)
  let dragging = false, lastX = 0, lastY = 0, velY = 0.004, rotX = 0.15, tiltX = 0, tiltY = 0;
  brainBox.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; brainBox.setPointerCapture(e.pointerId); });
  const stop = () => (dragging = false);
  brainBox.addEventListener("pointerup", stop);
  brainBox.addEventListener("pointercancel", stop);
  brainBox.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    velY = (e.clientX - lastX) * 0.006;
    rotX = Math.max(-0.8, Math.min(0.8, rotX + (e.clientY - lastY) * 0.005));
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    tiltY = (e.clientX / innerWidth - 0.5) * 0.4;
    tiltX = (e.clientY / innerHeight - 0.5) * 0.25;
  }, { passive: true });

  let onScreen = true;
  new IntersectionObserver(([e]) => (onScreen = e.isIntersecting)).observe(brainBox);
  brain.rotation.y = -0.6;

  function frame(time) {
    requestAnimationFrame(frame);
    if (!onScreen || document.hidden) return;
    const still = calm();
    if (!dragging) velY += ((still ? 0 : 0.0035) - velY) * 0.03;
    brain.rotation.y += velY;
    spin.rotation.x += (rotX + tiltX - spin.rotation.x) * 0.05;
    spin.rotation.z += (-tiltY * 0.3 - spin.rotation.z) * 0.05;
    if (!still) brain.position.y = Math.sin(time * 0.0008) * 0.035;
    for (let i = 0; i < SPARKS; i++) {
      const s = sparks[i];
      if (!still) s.t += s.speed;
      if (s.t >= 1) { s.seg = pick(active); s.t = 0; }
      const [a, b] = s.seg;
      sparkPos[i * 3] = a[0] + (b[0] - a[0]) * s.t;
      sparkPos[i * 3 + 1] = a[1] + (b[1] - a[1]) * s.t;
      sparkPos[i * 3 + 2] = a[2] + (b[2] - a[2]) * s.t;
    }
    sparkGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
