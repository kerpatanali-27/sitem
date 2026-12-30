/* ===== Certificates & Projects ===== */
const CERTS = [
  { name: "Introduction to Cybersecurity Awareness", issuer: "HP LIFE", pdf: "siber.pdf", img: "assets/cert-siber.png", idKey: "serial", id: "d9a599fe-364b-41c5-b458-87c890c47e2b" },
  { name: "AI for Beginners", issuer: "HP LIFE", pdf: "ai.pdf", img: "assets/cert-ai.png", idKey: "serial", id: "a8ccd346-03a5-4931-bf08-0a34c6e0266b" },
  { name: "Introduction to Generative AI", issuer: "Google Cloud Skills", idKey: "badgeId", id: "30453621" }
];
const BADGE_SVG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 424 300"><rect width="424" height="300" fill="#f8fafc"/><path d="M212 30l100 58v116l-100 58-100-58V88z" fill="#1e293b" stroke="#38bdf8" stroke-width="8"/><g fill="#fff" font-family="sans-serif" text-anchor="middle" font-weight="700"><text x="212" y="120" font-size="14" fill="#7dd3fc">Google Cloud Skills</text><text x="212" y="155" font-size="22">Generative AI</text><text x="212" y="182" font-size="14">Introduction</text><text x="212" y="212" font-size="12" fill="#94a3b8">ID 30453621</text></g></svg>');

function renderCerts() {
  $("certsGrid").innerHTML = CERTS.map((c, i) => `
    <article class="cert-card">
      <div class="cert-preview">
        <img src="${c.img || BADGE_SVG}" alt="${c.name}">
        <button class="cert-zoom" type="button" data-i="${i}" title="${t("zoom")}" aria-label="${c.name} — ${t("zoom")}"></button>
      </div>
      <div class="cert-body">
        <div class="cert-name">${c.name}</div>
        <div class="cert-issuer">${c.issuer}</div>
        <span class="cert-status">${t("done")}</span>
        <div class="cert-meta">${t("date")}: 19.12.2026<br>${t(c.idKey)}: ${c.id}</div>
        <a class="cert-link" href="${c.pdf || BADGE_URL}" target="_blank" rel="noopener noreferrer">${t(c.pdf ? "openPdf" : "verify")}</a>
      </div>
    </article>`).join("");
  if (typeof bindTiltCards === "function") bindTiltCards($("certsGrid"));
  if (typeof renderHeroFan === "function") renderHeroFan();
}

const CUSTOM_TEXTS = {
  tr: {
    p4Title: "Timsah Hukuk Bürosu",
    p4Desc: "Tazminat hesaplayıcı, içtihat arşivi ve randevu sistemi içeren kurumsal hukuk sitesi.",
    p4Modal: "İstanbul Ümraniye merkezli hukuk bürosu için geliştirilen; kıdem/ihbar tazminatı hesaplama aracı, Yargıtay kararları, KVKK bilgilendirme modülü, çift dil (TR/EN) ve çevrim içi randevu formu barındıran modern web platformu.",
    p5Title: "Yeni Şeyler Geliyor...",
    p5Desc: "Yakında yayına alınacak yeni web, otomasyon ve yazılım projeleri üzerinde çalışıyorum.",
    p5Modal: "Yeni fikirler, modern arayüzler ve farklı yazılım araçları şu an geliştirme aşamasında. Çok yakında burada!"
  },
  en: {
    p4Title: "Timsah Law Firm",
    p4Desc: "Corporate law firm website featuring a severance calculator, case law archive, and booking.",
    p4Modal: "A modern bilingual (TR/EN) web platform developed for an Istanbul-based law firm, complete with an interactive severance/notice pay calculator, Supreme Court precedents, KVKK compliance modal, and online appointment booking.",
    p5Title: "New Things Coming Soon...",
    p5Desc: "Currently working on upcoming web, automation, and software projects.",
    p5Modal: "Fresh ideas, modern interfaces, and new software tools are currently in development. Stay tuned!"
  }
};

function getText(key) {
  const lang = document.documentElement.lang === "en" ? "en" : "tr";
  return (CUSTOM_TEXTS[lang] && CUSTOM_TEXTS[lang][key]) ? CUSTOM_TEXTS[lang][key] : t(key);
}

const TIMSAH_URL = "https://" + "timsahhukuk.vercel.app/";
const GITHUB_URL = "https://" + "https://github.com";

const PROJECTS = [
  { key: "p1", live: true, tags: ["HTML5", "CSS", "JavaScript", "Vercel"], url: SITE_URL, preview: () => `<iframe src="${SITE_URL}" title="${getText("p1Title")}" loading="lazy" sandbox="allow-scripts allow-same-origin"></iframe>` },
  { key: "p4", live: true, tags: ["HTML5", "CSS", "JavaScript", "Vercel"], url: TIMSAH_URL, preview: () => `<iframe src="${TIMSAH_URL}" title="${getText("p4Title")}" loading="lazy" sandbox="allow-scripts allow-same-origin"></iframe>` },
  { key: "p2", live: false, tags: ["HTML5", "CSS", "JavaScript", "Canvas", "Web Audio"], url: GITHUB_URL, preview: () => "index.html\n├─ css/\n├─ js/\n└─ assets/" },
  { key: "p3", live: false, tags: ["C#", "Python"], url: GITHUB_URL, preview: () => "while (learning)\n{\n    Build();\n    Test();\n}" },
  { key: "p5", live: false, tags: ["Web", "AI", "Otomasyon"], url: GITHUB_URL, preview: () => "// Yeni projeler yükleniyor...\nconst status = 'In Progress 🚀';" }
];

function renderProjects() {
  $("projectsGrid").innerHTML = PROJECTS.map((p, i) => `
    <article class="project-card" data-i="${i}">
      <div class="project-top"><span class="project-badge ${p.live ? "live" : ""}">${t(p.live ? "live" : "soon")}</span><span class="project-tech">0${i + 1}</span></div>
      <h3 class="project-title">${getText(p.key + "Title")}</h3>
      <p class="project-desc">${getText(p.key + "Desc")}</p>
      <div class="project-footer"><span class="project-tech">${p.tags.slice(0, 3).join(" • ")}</span><button class="detail-btn" type="button">${t("details")}</button></div>
    </article>`).join("");
  if (typeof bindTiltCards === "function") bindTiltCards($("projectsGrid"));
}

/* ===== Modals ===== */
let openProject = null;
function showProject(i) {
  const p = PROJECTS[i];
  openProject = i;
  $("modalBadge").textContent = t(p.live ? "live" : "soon");
  $("modalBadge").className = "project-badge" + (p.live ? " live" : "");
  $("modalTitle").textContent = getText(p.key + "Title");
  $("modalDesc").textContent = getText(p.key + "Modal");
  $("modalPreview").innerHTML = p.preview();
  $("modalTags").innerHTML = p.tags.map((x) => `<span class="skill-tag">${x}</span>`).join("");
  $("modalLink").href = p.url;
  $("modalLink").textContent = t(p.live ? "visitLive" : "visitGit");
  $("projectModal").classList.add("open");
}
function showCert(i) {
  const c = CERTS[i];
  const el = document.createElement("img");
  el.src = c.img || BADGE_SVG;
  el.alt = c.name;
  $("certModalContent").replaceChildren(el);
  $("certModalTitle").textContent = c.name;
  $("certModalLink").href = c.pdf || BADGE_URL;
  $("certModal").classList.add("open");
}
function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.remove("open"));
  $("certModalContent").replaceChildren();
  $("modalPreview").replaceChildren();
  openProject = null;
}
$("certsGrid").addEventListener("click", (e) => { const b = e.target.closest(".cert-zoom"); if (b) showCert(+b.dataset.i); });
$("projectsGrid").addEventListener("click", (e) => { const c = e.target.closest(".project-card"); if (c) showProject(+c.dataset.i); });
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
document.querySelectorAll(".modal-backdrop").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModals(); }));
