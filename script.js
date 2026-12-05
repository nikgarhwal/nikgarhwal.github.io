// script.js = the INTERACTION on the site.
// Lines starting with // are comments (notes for you, ignored by the browser).

const root = document.documentElement;

// ---------- 1. Light / dark theme switch ----------
// The chosen theme is saved in the browser (localStorage) so it is remembered next visit.
document.getElementById("themeToggle").addEventListener("click", () => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) {}
  if (window.brainSetTheme) window.brainSetTheme(next); // recolor the 3D brain
});

// ---------- 2. Header: add a shadow once you scroll ----------
const nav = document.getElementById("nav");
window.addEventListener("scroll", () => nav.classList.toggle("scrolled", window.scrollY > 10), { passive: true });

// ---------- 3. Phone menu ----------
const burger = document.getElementById("burger");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
document.querySelectorAll("#navLinks a").forEach((a) => a.addEventListener("click", () => {
  nav.classList.remove("open");
  burger.setAttribute("aria-expanded", false);
}));

// ---------- 4. Live demo console ----------
const demos = [
  { task: "Reply to every new enquiry within 2 minutes and log it in our CRM",
    steps: ["Watching the inbox for new enquiries", "Drafting a personal reply with AI", "Saving the lead to Google Sheets", "Done: 14 leads handled today"],
    nari: "I never miss an email." },
  { task: "Answer customer questions using our 42 product manuals",
    steps: ["Reading and indexing 42 PDF manuals", "Building a searchable knowledge base", "Answering with the exact page cited", "Done: assistant live on your website"],
    nari: "Ask me anything about your docs!" },
  { task: "Teach an open model to write in our firm's legal style",
    steps: ["Preparing 3,000 example documents", "Fine-tuning with LoRA on Hugging Face", "Testing against real client questions", "Done: model published and ready"],
    nari: "Training makes me smarter." },
  { task: "Show me which products sell best in each city",
    steps: ["Cleaning 120,000 sales records", "Finding trends by city and month", "Building an interactive dashboard", "Done: shared with your team"],
    nari: "Numbers tell stories. I read them." }
];
const typedEl = document.getElementById("typed");
const stepsEl = document.getElementById("steps");
const bubble = document.getElementById("bubble");
const chips = document.querySelectorAll(".chip");
let current = 0, runId = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function say(text) {
  bubble.classList.add("swap");
  setTimeout(() => { bubble.textContent = text; bubble.classList.remove("swap"); }, 300);
}
async function playDemo(index) {
  const myRun = ++runId;
  const demo = demos[index];
  chips.forEach((c, i) => c.classList.toggle("active", i === index));
  typedEl.textContent = "";
  stepsEl.innerHTML = "";
  say(demo.nari);
  for (const letter of demo.task) {
    if (myRun !== runId) return;
    typedEl.textContent += letter;
    await wait(28);
  }
  await wait(400);
  for (let i = 0; i < demo.steps.length; i++) {
    if (myRun !== runId) return;
    const li = document.createElement("li");
    li.textContent = demo.steps[i];
    li.className = "work";
    stepsEl.appendChild(li);
    requestAnimationFrame(() => li.classList.add("show"));
    await wait(850);
    li.className = "done show" + (i === demo.steps.length - 1 ? " final" : "");
  }
  await wait(2600);
  if (myRun === runId) playDemo(current = (current + 1) % demos.length);
}
chips.forEach((chip) => chip.addEventListener("click", () => playDemo(current = Number(chip.dataset.demo))));
playDemo(0);

// Nari's eyes follow the mouse
const eyes = document.querySelector(".nari-spot .nari-eyes");
const nariSvg = document.querySelector(".nari-spot .nari");
window.addEventListener("mousemove", (e) => {
  const box = nariSvg.getBoundingClientRect();
  const dx = e.clientX - (box.left + box.width / 2);
  const dy = e.clientY - (box.top + box.height / 2);
  const dist = Math.hypot(dx, dy) || 1;
  eyes.style.transform = `translate(${(dx / dist) * 5}px, ${(dy / dist) * 4}px)`;
});

// ---------- 5. Capability tabs ----------
const tabs = document.querySelectorAll(".svc-tab");
function openTab(name) {
  tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  document.querySelectorAll(".svc-panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + name));
}
tabs.forEach((tab) => tab.addEventListener("click", () => openTab(tab.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach((link) => link.addEventListener("click", () => openTab(link.dataset.goto)));

// ---------- 6. Savings calculator ----------
const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const ids = ["people", "hours", "cost", "share"];
function calculate() {
  const v = Object.fromEntries(ids.map((id) => [id, Number(document.getElementById(id).value)]));
  // hours saved per month = people × hours per week × 4.33 weeks × automated share
  const hoursSaved = v.people * v.hours * 4.33 * (v.share / 100);
  const monthly = hoursSaved * v.cost;
  document.getElementById("vPeople").textContent = v.people;
  document.getElementById("vHours").textContent = v.hours;
  document.getElementById("vCost").textContent = inr.format(v.cost);
  document.getElementById("vShare").textContent = v.share + "%";
  document.getElementById("outHours").textContent = Math.round(hoursSaved).toLocaleString("en-IN");
  document.getElementById("outMonth").textContent = inr.format(monthly);
  document.getElementById("outYear").textContent = inr.format(monthly * 12);
  // color the filled part of each slider
  ids.forEach((id) => {
    const el = document.getElementById(id);
    el.style.setProperty("--fill", ((el.value - el.min) / (el.max - el.min)) * 100 + "%");
  });
}
ids.forEach((id) => document.getElementById(id).addEventListener("input", calculate));
calculate();

// ---------- 7. Scroll reveal ----------
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ---------- 8. Scroll-linked effects: sliding words and the self-drawing process line ----------
const rows = document.querySelectorAll(".k-row");
const drawPath = document.getElementById("drawPath");
const pathBox = document.querySelector(".path-box");
drawPath.setAttribute("pathLength", "1");
function onScroll() {
  rows.forEach((row) => {
    row.style.transform = `translateX(${row.getBoundingClientRect().top * Number(row.dataset.speed)}px)`;
  });
  const box = pathBox.getBoundingClientRect();
  const progress = Math.min(Math.max((innerHeight - box.top) / (innerHeight * 0.8), 0), 1);
  drawPath.style.strokeDashoffset = 1 - progress;
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- 9. 3D tilt + glow on cards ----------
document.querySelectorAll(".tilt").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const b = card.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;   // -0.5 to 0.5
    const y = (e.clientY - b.top) / b.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    card.style.setProperty("--x", (e.clientX - b.left) + "px");
    card.style.setProperty("--y", (e.clientY - b.top) + "px");
  });
  card.addEventListener("mouseleave", () => { card.style.transform = ""; });
});

// ---------- 10. Contact form: opens the visitor's email app ----------
const BUSINESS_EMAIL = "YOUR-EMAIL@example.com"; // TODO: your real email
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const subject = encodeURIComponent("Project enquiry: " + f.service.value);
  const body = encodeURIComponent(`Name: ${f.name.value}\nEmail: ${f.email.value}\n\n${f.message.value}`);
  window.location.href = `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
});

// =====================================================================
// 11. THE 3D BRAIN (uses the Three.js library loaded in index.html)
// How it works:
//   - We place ~6,000 glowing dots on the surface of two brain-shaped halves.
//   - A wavy "fold" pattern pushes dots in and out, like the folds of a real brain.
//   - Nearby dots are joined by faint lines (the neural network).
//   - Bright sparks travel along those lines, like neurons firing.
//   - You can drag to rotate it; it also tilts slightly toward your mouse.
// =====================================================================
window.addEventListener("load", () => {
  if (!window.THREE) return; // library failed to load: the page still works without the brain
  const box = document.getElementById("brainBox");
  const canvas = document.getElementById("brain");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.1, 3.7);

  const brain = new THREE.Group();
  scene.add(brain);

  // A soft round dot texture drawn on a tiny canvas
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

  // --- Build the point positions ---
  const positions = [];
  const shade = [];          // 0..1 front-to-back, used for the color gradient
  const rand = (a, b) => a + Math.random() * (b - a);

  function foldNoise(x, y, z) {
    // overlapping waves = brain-like folds (gyri and sulci)
    return Math.sin(x * 9 + Math.sin(y * 7)) * Math.cos(y * 8 + z * 5) * 0.5 +
           Math.sin(z * 11 + x * 4) * Math.cos(x * 6 - y * 3) * 0.5;
  }

  // Cerebrum: two hemispheres
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2600; i++) {
      const u = rand(0, Math.PI * 2), v = Math.acos(rand(-1, 1));
      let x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u);
      if (x * side < -0.55) continue;                // keep the inner wall thin (midline gap)
      let r = 1 + foldNoise(x, y, z) * 0.07;
      x = x * 0.62 * r + side * 0.36;
      y = y * 0.74 * r;
      z = z * 1.0 * r;
      if (y < -0.25) y = -0.25 + (y + 0.25) * 0.55;  // flatter underside
      if (z > 0.55 && y < 0) y *= 0.8;               // shape the frontal lobe
      positions.push(x, y + 0.08, z);
      shade.push((z + 1) / 2);
    }
  }
  // Cerebellum: a small striped lobe at the back, underneath
  for (let i = 0; i < 700; i++) {
    const u = rand(0, Math.PI * 2), v = Math.acos(rand(-1, 1));
    let x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u);
    const r = 1 + Math.sin(y * 28) * 0.05;
    positions.push(x * 0.5 * r, y * 0.24 * r - 0.5, z * 0.32 * r - 0.62);
    shade.push(0.05);
  }
  // Brain stem
  for (let i = 0; i < 160; i++) {
    const a = rand(0, Math.PI * 2), h = rand(0, 1);
    positions.push(Math.cos(a) * 0.1, -0.45 - h * 0.45, Math.sin(a) * 0.1 - 0.25 - h * 0.1);
    shade.push(0.3);
  }

  const count = positions.length / 3;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const colors = new Float32Array(count * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const pointsMat = new THREE.PointsMaterial({ size: 0.04, map: dotTexture, vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true });
  brain.add(new THREE.Points(geo, pointsMat));

  // --- Neural connections: join each sampled dot to its nearest neighbours ---
  const linePos = [];
  const segments = [];
  const P = (i) => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  for (let n = 0; n < 1400; n++) {
    const i = Math.floor(Math.random() * count);
    const a = P(i);
    let found = 0;
    for (let t = 0; t < 120 && found < 2; t++) {
      const j = Math.floor(Math.random() * count);
      const b = P(j);
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d > 0.04 && d < 0.2) { linePos.push(...a, ...b); segments.push([a, b]); found++; }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({ transparent: true, depthWrite: false });
  brain.add(new THREE.LineSegments(lineGeo, lineMat));

  // --- Sparks travelling along the connections ---
  const SPARKS = 90;
  const sparkGeo = new THREE.BufferGeometry();
  const sparkPos = new Float32Array(SPARKS * 3);
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({ size: 0.09, map: dotTexture, color: 0xc8f542, transparent: true, depthWrite: false });
  brain.add(new THREE.Points(sparkGeo, sparkMat));
  const sparks = Array.from({ length: SPARKS }, () => ({ seg: segments[Math.floor(Math.random() * segments.length)], t: Math.random(), speed: rand(0.008, 0.02) }));

  // --- Colors for each theme ---
  function setTheme(theme) {
    const light = theme === "light";
    const front = new THREE.Color(light ? 0x5a48e8 : 0x9d8cff);  // iris
    const back = new THREE.Color(light ? 0x0b9c8f : 0x3fe0d0);   // aqua
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      c.copy(back).lerp(front, shade[i]);
      const k = rand(0.7, 1.15);
      colors[i * 3] = c.r * k; colors[i * 3 + 1] = c.g * k; colors[i * 3 + 2] = c.b * k;
    }
    geo.attributes.color.needsUpdate = true;
    const blend = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    pointsMat.blending = lineMat.blending = sparkMat.blending = blend;
    pointsMat.opacity = light ? 0.85 : 0.9;
    lineMat.color.set(light ? 0x5a48e8 : 0x8b7cff);
    lineMat.opacity = light ? 0.22 : 0.18;
    sparkMat.color.set(light ? 0x6a8f00 : 0xc8f542);
    [pointsMat, lineMat, sparkMat].forEach((m) => (m.needsUpdate = true));
  }
  setTheme(root.dataset.theme);
  window.brainSetTheme = setTheme;

  // --- Size the canvas to its box ---
  function resize() {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(box);
  resize();

  // --- Drag to rotate, mouse to tilt ---
  let dragging = false, lastX = 0, lastY = 0, velY = 0.004, rotX = 0.15, targetTiltX = 0, targetTiltY = 0;
  box.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; box.setPointerCapture(e.pointerId); });
  box.addEventListener("pointerup", () => (dragging = false));
  box.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    velY = (e.clientX - lastX) * 0.006;
    rotX = Math.max(-0.8, Math.min(0.8, rotX + (e.clientY - lastY) * 0.005));
    lastX = e.clientX; lastY = e.clientY;
  });
  window.addEventListener("mousemove", (e) => {
    targetTiltY = (e.clientX / innerWidth - 0.5) * 0.4;
    targetTiltX = (e.clientY / innerHeight - 0.5) * 0.25;
  });

  // --- Only animate while the brain is on screen (saves battery) ---
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(box);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const spin = new THREE.Group();
  scene.remove(brain); spin.add(brain); scene.add(spin);
  brain.rotation.y = -0.6;

  function animate(time) {
    requestAnimationFrame(animate);
    if (!visible) return;
    if (!dragging) velY += (0.004 - velY) * 0.03;      // ease back to a slow spin
    if (!reduceMotion) brain.rotation.y += velY;
    spin.rotation.x += (rotX + targetTiltX - spin.rotation.x) * 0.05;
    spin.rotation.z += (-targetTiltY * 0.3 - spin.rotation.z) * 0.05;
    brain.position.y = Math.sin(time * 0.0008) * 0.04;  // gentle breathing float
    // move sparks
    sparks.forEach((s, i) => {
      s.t += s.speed;
      if (s.t >= 1) { s.seg = segments[Math.floor(Math.random() * segments.length)]; s.t = 0; }
      const [a, b] = s.seg;
      sparkPos[i * 3] = a[0] + (b[0] - a[0]) * s.t;
      sparkPos[i * 3 + 1] = a[1] + (b[1] - a[1]) * s.t;
      sparkPos[i * 3 + 2] = a[2] + (b[2] - a[2]) * s.t;
    });
    sparkGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);
});
