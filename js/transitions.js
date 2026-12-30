/* =====================================================================
   20 MICRO-INTERACTIONS & TRANSITIONS ENGINE
   1. 3D eğilme          11. Dağılan yazı
   2. Rakam girişi       12. İskelet yükleme
   3. Yazı değişimi      13. Yazı açılışı
   4. Konfeti patlaması  14. Parlayan yazı
   5. Sıvı menü          15. Canlı parıltı
   6. Simge değişimi     16. Düğmeden menü
   7. Onay işareti       17. Bildirim
   8. Profil dalgası     18. Beğeni düğmesi
   9. Kart yelpazesi     19. Açılan ok
   10. Hata titremesi    20. Kutu işareti
===================================================================== */
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── 1. 3D Eğilme (Tilt + Glare) ─────────────────────────────────── */
function bindTiltCards(root = document) {
  if (reducedMotion()) return;
  root.querySelectorAll(".tilt-card, .project-card, .cert-card").forEach((el) => {
    if (el.dataset.tiltBound) return;
    el.dataset.tiltBound = "1";
    el.classList.add("tilt-card");
    const maxDeg = el.classList.contains("skill-card") ? 11 : 8;
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const ry = (px - 0.5) * 2 * maxDeg;
      const rx = (0.5 - py) * 2 * maxDeg;
      el.classList.add("tilting");
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      el.style.transform = `perspective(820px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
    });
    const reset = () => {
      el.classList.remove("tilting");
      el.style.transform = "";
    };
    el.addEventListener("pointerleave", reset);
    el.addEventListener("pointercancel", reset);
  });
}

/* ── 2. Rakam Girişi (Number Roll / Counter) ─────────────────────── */
function animateNumber(el, target, suffix = "", duration = 700) {
  if (!el) return;
  const end = Number(target);
  if (!Number.isFinite(end)) return;
  if (reducedMotion()) { el.textContent = end + suffix; return; }
  const start = performance.now();
  el.classList.remove("num-bump");
  void el.offsetWidth;
  el.classList.add("num-bump");
  const step = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(eased * end) + suffix;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = end + suffix;
  };
  requestAnimationFrame(step);
}
function observeNumbers() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      animateNumber(el, el.dataset.count, el.dataset.suffix || "", 820);
      io.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-count]").forEach((el) => io.observe(el));
}

/* ── 3. Yazı Değişimi (Text Swap / Morph) ────────────────────────── */
let roleIdx = 0, roleTimer = null;
function swapText(el, nextText) {
  if (!el || el.textContent === nextText) return;
  if (reducedMotion()) { el.textContent = nextText; return; }
  el.classList.remove("swap-in");
  el.classList.add("swap-out");
  setTimeout(() => {
    el.textContent = nextText;
    el.classList.remove("swap-out");
    el.classList.add("swap-in");
  }, 210);
}
function startRoleCycle() {
  clearInterval(roleTimer);
  const el = $("heroRole");
  if (!el) return;
  const list = () => t("rolesCycle").split("|");
  el.textContent = list()[roleIdx % list().length];
  roleTimer = setInterval(() => {
    if (document.hidden) return;
    roleIdx = (roleIdx + 1) % list().length;
    swapText(el, list()[roleIdx]);
  }, 3600);
}
function cycleRoleOnce() {
  const el = $("heroRole");
  if (!el) return;
  const list = t("rolesCycle").split("|");
  roleIdx = (roleIdx + 1) % list.length;
  swapText(el, list[roleIdx]);
}

/* ── 4. Konfeti Patlaması (Confetti Burst) ───────────────────────── */
const confCanvas = $("confettiCanvas");
const cctx = confCanvas ? confCanvas.getContext("2d") : null;
let confetti = [], confRunning = false;
function resizeConfetti() {
  if (!confCanvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  confCanvas.width = window.innerWidth * dpr;
  confCanvas.height = window.innerHeight * dpr;
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeConfetti();
window.addEventListener("resize", resizeConfetti);

function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.35, count = 90) {
  if (!cctx || reducedMotion()) return;
  const palette = ["#f43f5e", "#f59e0b", "#10b981", "#38bdf8", "#8b5cf6", "#fde047", "#ec4899"];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 8.5;
    confetti.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 5.2,
      w: 5 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.28,
      color: palette[i % palette.length],
      life: 1,
      decay: 0.008 + Math.random() * 0.008
    });
  }
  if (!confRunning) {
    confRunning = true;
    requestAnimationFrame(stepConfetti);
  }
}
function stepConfetti() {
  if (!cctx) return;
  cctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let i = confetti.length - 1; i >= 0; i--) {
    const p = confetti[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.22;
    p.vx *= 0.99;
    p.rot += p.vr;
    p.life -= p.decay;
    if (p.life <= 0 || p.y > window.innerHeight + 30) { confetti.splice(i, 1); continue; }
    cctx.save();
    cctx.globalAlpha = Math.max(0, p.life);
    cctx.translate(p.x, p.y);
    cctx.rotate(p.rot);
    cctx.fillStyle = p.color;
    cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    cctx.restore();
  }
  if (confetti.length) requestAnimationFrame(stepConfetti);
  else { cctx.clearRect(0, 0, window.innerWidth, window.innerHeight); confRunning = false; }
}

/* ── 5. Sıvı Menü (Liquid Sliding Nav & Lang Pills) ──────────────── */
function moveLiquidPill(pill, target, container) {
  if (!pill || !target || !container) return;
  const cr = container.getBoundingClientRect();
  const tr = target.getBoundingClientRect();
  const x = tr.left - cr.left + container.scrollLeft;
  pill.style.width = `${tr.width}px`;
  pill.style.transform = `translateX(${x}px)`;
  pill.style.opacity = "1";
}
function syncNavPill(hoverEl = null) {
  const nav = $("mainNav"), pill = $("navLiquidPill");
  const target = hoverEl || nav.querySelector("a.active") || nav.querySelector("a");
  if (target) moveLiquidPill(pill, target, nav);
}
function syncLangPill() {
  const sw = $("langSwitch"), pill = $("langPill");
  const active = sw.querySelector(".lang-btn.active");
  if (active) {
    const sr = sw.getBoundingClientRect();
    const ar = active.getBoundingClientRect();
    pill.style.width = `${ar.width}px`;
    pill.style.transform = `translateX(${ar.left - sr.left - 3}px)`;
  }
}
function initLiquidMenus() {
  const nav = $("mainNav");
  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("pointerenter", () => syncNavPill(a));
    a.addEventListener("focus", () => syncNavPill(a));
  });
  nav.addEventListener("pointerleave", () => syncNavPill());
  nav.addEventListener("scroll", () => syncNavPill(), { passive: true });
  window.addEventListener("resize", () => { syncNavPill(); syncLangPill(); });
  requestAnimationFrame(() => { syncNavPill(); syncLangPill(); });
}

/* ── 7. Onay İşareti (Blur-to-Sharp Checkmark Overlay) ───────────── */
let checkTimer = null;
function showCheckmark(caption) {
  const ov = $("checkOverlay");
  const path = ov.querySelector(".check-path");
  $("checkCaption").textContent = caption || t("checkDone");
  ov.classList.remove("show");
  if (path) { path.style.animation = "none"; void path.offsetWidth; path.style.animation = ""; }
  void ov.offsetWidth;
  ov.classList.add("show");
  clearTimeout(checkTimer);
  checkTimer = setTimeout(() => ov.classList.remove("show"), 1350);
}

/* ── 8. Profil Dalgası (Profile Avatar Wave Burst) ───────────────── */
function triggerAvatarWave() {
  const wrap = $("profileAvatar");
  if (!wrap) return;
  const r = wrap.getBoundingClientRect();
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      const ring = document.createElement("span");
      ring.className = "wave-ring burst";
      ring.style.left = `${r.left}px`;
      ring.style.top = `${r.top}px`;
      ring.style.borderColor = ["#6366f1", "#38bdf8", "#10b981"][i];
      document.body.appendChild(ring);
      setTimeout(() => ring.remove(), 900);
    }, i * 110);
  }
}

/* ── 9. Kart Yelpazesi (Hero Card Fan + Cert View Switch) ────────── */
function renderHeroFan() {
  const fan = $("heroCardFan");
  if (!fan || typeof CERTS === "undefined") return;
  fan.innerHTML = CERTS.map((c, i) => `
    <div class="fan-card" data-i="${i}" title="${esc(c.name)}">
      <img src="${c.img || BADGE_SVG}" alt="${esc(c.name)}">
      <span>${esc(c.name)}</span>
    </div>`).join("");
}
function initCardFan() {
  renderHeroFan();
  const fan = $("heroCardFan");
  if (fan) {
    fan.addEventListener("click", (e) => {
      const card = e.target.closest(".fan-card");
      if (!fan.classList.contains("spread")) { fan.classList.add("spread"); return; }
      if (card) showCert(+card.dataset.i);
      else fan.classList.remove("spread");
    });
  }
  const sw = $("certViewSwitch");
  if (sw) {
    sw.addEventListener("click", (e) => {
      const b = e.target.closest(".view-btn");
      if (!b) return;
      sw.querySelectorAll(".view-btn").forEach((x) => x.classList.toggle("active", x === b));
      $("certsGrid").classList.toggle("fan-mode", b.dataset.view === "fan");
    });
  }
}

/* ── 10. Hata Titremesi (Error Shake) ────────────────────────────── */
function shakeEl(el) {
  if (!el) return;
  el.classList.remove("shake-err");
  void el.offsetWidth;
  el.classList.add("shake-err");
  setTimeout(() => el.classList.remove("shake-err"), 520);
}

/* ── 11. Dağılan Yazı (Scattering Text) ──────────────────────────── */
function initScatterText() {
  document.querySelectorAll(".scatter-text, .scatter-text-subtle").forEach((el) => {
    const raw = el.textContent;
    el.textContent = "";
    [...raw].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "scatter-char";
      s.textContent = ch === " " ? "\u00A0" : ch;
      const sx = ((Math.random() - 0.5) * 90).toFixed(0);
      const sy = ((Math.random() - 0.5) * 58).toFixed(0);
      const sr = ((Math.random() - 0.5) * 70).toFixed(0);
      s.style.setProperty("--sx", `${sx}px`);
      s.style.setProperty("--sy", `${sy}px`);
      s.style.setProperty("--sr", `${sr}deg`);
      el.appendChild(s);
    });
    const scatter = () => {
      el.querySelectorAll(".scatter-char").forEach((s) => {
        s.style.setProperty("--sx", `${((Math.random() - 0.5) * 96).toFixed(0)}px`);
        s.style.setProperty("--sy", `${((Math.random() - 0.5) * 60).toFixed(0)}px`);
        s.style.setProperty("--sr", `${((Math.random() - 0.5) * 76).toFixed(0)}deg`);
      });
      el.classList.add("scattered");
    };
    const gather = () => el.classList.remove("scattered");
    el.addEventListener("pointerenter", scatter);
    el.addEventListener("pointerleave", gather);
    el.addEventListener("click", () => {
      scatter();
      setTimeout(gather, 680);
    });
  });
}
function triggerNameScatter() {
  const el = $("heroName");
  if (!el) return;
  el.classList.add("scattered");
  setTimeout(() => el.classList.remove("scattered"), 850);
}

/* ── 13. Yazı Açılışı (Blur-to-Sharp Reveal on Scroll) ────────────── */
function initReveal() {
  if (reducedMotion()) {
    document.querySelectorAll(".reveal-text").forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal-text").forEach((el) => io.observe(el));
}

/* ── 16. Düğmeden Menü (Quick Actions Morph Menu) ────────────────── */
function initQuickMenu() {
  const wrap = $("quickMenuWrap"), btn = $("quickMenuBtn"), panel = $("quickMenuPanel");
  if (!wrap || !btn) return;
  const setOpen = (open) => {
    wrap.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  };
  btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!wrap.classList.contains("open")); });
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  panel.addEventListener("click", (e) => {
    const item = e.target.closest("[data-qm]");
    if (!item) return;
    setOpen(false);
    const a = item.dataset.qm;
    if (a === "confetti") launchConfetti(window.innerWidth / 2, window.innerHeight * 0.28, 100);
    else if (a === "check") showCheckmark(t("checkDone"));
    else if (a === "scatter") triggerNameScatter();
    else if (a === "gh") refreshGitHubSkeleton();
    else if (a === "term") openTerminal();
    else if (a === "palette") openPalette();
  });
}

/* ── 18. Beğeni Düğmesi (Persistent Like Button) ─────────────────── */
function initLikeButton() {
  const btn = $("likeBtn"), countEl = $("likeCount");
  if (!btn || !countEl) return;
  let liked = store.get("portfolio_liked") === "1";
  let count = Number(store.get("portfolio_likes")) || 128;
  const sync = () => {
    btn.classList.toggle("liked", liked);
    btn.setAttribute("aria-pressed", String(liked));
    countEl.textContent = count;
  };
  sync();
  btn.addEventListener("click", () => {
    liked = !liked;
    count = Math.max(0, count + (liked ? 1 : -1));
    store.set("portfolio_liked", liked ? "1" : "0");
    store.set("portfolio_likes", String(count));
    sync();
    animateNumber(countEl, count, "", 320);
    if (liked) {
      btn.classList.remove("pop");
      void btn.offsetWidth;
      btn.classList.add("pop");
      const r = btn.getBoundingClientRect();
      launchConfetti(r.left + r.width / 2, r.top + r.height / 2, 34);
      toast(t("liked"), "success");
    }
  });
}

/* ── 12. Skeleton Reload Helper ──────────────────────────────────── */
function refreshGitHubSkeleton() {
  try { sessionStorage.removeItem("gh_cache"); } catch (_) {}
  $("ghCard").scrollIntoView({ behavior: "smooth", block: "center" });
  loadGitHub(true);
}

/* ── 20 Geçiş Vitrini (Interactive Hub inside #lab) ──────────────── */
const TRANSITION_ACTIONS = [
  { key: "tr1", run: () => { const c = document.querySelector(".project-card"); if (c) { c.scrollIntoView({ behavior: "smooth", block: "center" }); pulseFx(c); } } },
  { key: "tr2", run: () => { document.querySelectorAll("[data-count]").forEach((el) => animateNumber(el, el.dataset.count, el.dataset.suffix || "", 900)); $("about").scrollIntoView({ behavior: "smooth" }); } },
  { key: "tr3", run: () => { $("heroRole").scrollIntoView({ behavior: "smooth", block: "center" }); cycleRoleOnce(); pulseFx($("heroRole")); } },
  { key: "tr4", run: () => launchConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 110) },
  { key: "tr5", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); pulseFx($("mainNav")); } },
  { key: "tr6", run: () => { applyTheme(theme === "dark" ? "light" : "dark"); pulseFx($("themeToggle")); } },
  { key: "tr7", run: () => showCheckmark(t("checkDone")) },
  { key: "tr8", run: () => { $("profileAvatar").scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(triggerAvatarWave, 250); } },
  { key: "tr9", run: () => { const f = $("heroCardFan"); f.scrollIntoView({ behavior: "smooth", block: "center" }); f.classList.add("spread"); setTimeout(() => f.classList.remove("spread"), 1800); } },
  { key: "tr10", run: () => { const inp = $("crInput"); inp.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => shakeEl(inp), 200); toast(t("crBad"), "error"); } },
  { key: "tr11", run: () => { $("heroName").scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(triggerNameScatter, 280); } },
  { key: "tr12", run: refreshGitHubSkeleton },
  { key: "tr13", run: () => { const h = document.querySelector("#roadmap .timeline"); h.querySelectorAll(".reveal-text").forEach((el) => { el.classList.remove("in"); setTimeout(() => el.classList.add("in"), 180); }); h.scrollIntoView({ behavior: "smooth", block: "center" }); } },
  { key: "tr14", run: () => { $("heroName").scrollIntoView({ behavior: "smooth", block: "center" }); pulseFx($("heroName")); } },
  { key: "tr15", run: () => { const b = document.querySelector(".live-badge"); b.scrollIntoView({ behavior: "smooth", block: "center" }); pulseFx(b); } },
  { key: "tr16", run: () => { $("quickMenuWrap").classList.add("open"); $("quickMenuBtn").setAttribute("aria-expanded", "true"); window.scrollTo({ top: 0, behavior: "smooth" }); } },
  { key: "tr17", run: () => toast("🔔 " + t("tr17") + " — " + t("checkDone"), "success") },
  { key: "tr18", run: () => { const b = $("likeBtn"); b.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => b.click(), 220); } },
  { key: "tr19", run: () => { const d = document.querySelector("#lab details.accordion"); d.open = !d.open; d.scrollIntoView({ behavior: "smooth", block: "center" }); } },
  { key: "tr20", run: () => { const cb = $("pwShow"); cb.checked = !cb.checked; cb.dispatchEvent(new Event("change")); cb.closest(".fancy-check").scrollIntoView({ behavior: "smooth", block: "center" }); pulseFx(cb.closest(".fancy-check").querySelector(".check-box")); } }
];
function pulseFx(el) {
  if (!el) return;
  el.classList.remove("fx-focus");
  void el.offsetWidth;
  el.classList.add("fx-focus");
  setTimeout(() => el.classList.remove("fx-focus"), 1150);
}
function renderTransitionsHub() {
  const grid = $("trGrid");
  if (!grid) return;
  grid.innerHTML = TRANSITION_ACTIONS.map((item, i) => `
    <button type="button" class="tr-chip" data-ti="${i}">
      <span>${esc(t(item.key))}</span><span class="tr-play" aria-hidden="true">▶</span>
    </button>`).join("");
}

function initTransitions() {
  initScatterText();
  initLiquidMenus();
  initCardFan();
  initQuickMenu();
  initLikeButton();
  initReveal();
  observeNumbers();
  bindTiltCards();
  startRoleCycle();
  renderTransitionsHub();
  $("profileAvatar")?.addEventListener("click", triggerAvatarWave);
  $("trGrid")?.addEventListener("click", (e) => {
    const b = e.target.closest(".tr-chip");
    if (b) TRANSITION_ACTIONS[+b.dataset.ti].run();
  });
}
