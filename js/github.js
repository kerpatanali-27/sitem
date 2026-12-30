/* ===== GitHub ===== */
let gh = { state: "loading" };
const COLORS = { JavaScript: "#eab308", HTML: "#f97316", CSS: "#8b5cf6", Python: "#3b82f6", "C#": "#10b981" };
function renderGitHub() {
  const spinning = gh.state === "loading" ? " spinning" : "";
  const head = `<div class="gh-head-row"><h3>${t("ghTitle")}</h3><button type="button" class="gh-refresh-btn${spinning}" id="ghRefreshBtn"><span class="spin-ico">↻</span> ${t("ghRefresh")}</button></div>`;
  const profile = `<a class="repo" href="https://github.com/${CONFIG.githubUser}" target="_blank" rel="noopener noreferrer"><span>@${CONFIG.githubUser}</span><small class="arrow-shift">↗</small></a>`;
  if (gh.state === "loading") {
    $("ghCard").innerHTML = head + `
      <div class="skel-wrap" aria-busy="true" aria-label="${t("ghLoading")}">
        <div class="skel w40"></div>
        <div class="skel w100"></div>
        <div class="skel w70"></div>
        <div class="skel row"></div>
        <div class="skel row"></div>
        <div class="skel row"></div>
      </div>`;
  } else if (gh.state !== "ok") {
    $("ghCard").innerHTML = head + `<p class="muted">${t(gh.state === "empty" ? "ghEmpty" : "ghFail")}</p>` + profile;
  } else {
    const total = Object.values(gh.langs).reduce((a, b) => a + b, 0);
    const list = Object.entries(gh.langs).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("ghCard").innerHTML = head + (total ? `<p class="muted">${t("ghLangs")}</p>
      <div class="lang-bar">${list.map(([n, v]) => `<span style="width:${(v / total) * 100}%;background:${COLORS[n] || "#94a3b8"}"></span>`).join("")}</div>
      <div class="legend">${list.map(([n, v]) => `<span><i style="background:${COLORS[n] || "#94a3b8"}"></i>${esc(n)} ${((v / total) * 100).toFixed(1)}%</span>`).join("")}</div>` : "")
      + gh.repos.slice(0, 4).map((r) => `<a class="repo" href="${esc(r.html_url)}" target="_blank" rel="noopener noreferrer"><span>${esc(r.name)}</span><small>${esc(r.language || "")} ${new Date(r.pushed_at).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB")}</small></a>`).join("");
  }
  const rb = $("ghRefreshBtn");
  if (rb) rb.addEventListener("click", () => {
    try { sessionStorage.removeItem("gh_cache"); } catch (_) {}
    loadGitHub(true);
  });
}
async function loadGitHub(showSkelDelay = false) {
  gh = { state: "loading" };
  renderGitHub();
  const started = performance.now();
  const api = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); };
  try {
    let data = null;
    try { data = JSON.parse(sessionStorage.getItem("gh_cache")); } catch (_) {}
    if (!data) {
      const all = await api(`https://api.github.com/users/${CONFIG.githubUser}/repos?sort=pushed&per_page=100`);
      const repos = all.filter((r) => !r.fork);
      const langs = {};
      // Limit: saatte 60 istek, bu yüzden yalnızca son 6 repo
      await Promise.all(repos.slice(0, 6).map(async (r) => {
        let l = {};
        try { l = await api(r.languages_url); } catch (_) {}
        for (const [n, v] of Object.entries(l)) langs[n] = (langs[n] || 0) + v;
      }));
      data = { count: all.length, langs, repos: repos.slice(0, 4).map(({ name, html_url, language, pushed_at }) => ({ name, html_url, language, pushed_at })) };
      try { sessionStorage.setItem("gh_cache", JSON.stringify(data)); } catch (_) {}
    }
    if (showSkelDelay) {
      const wait = Math.max(0, 750 - (performance.now() - started));
      if (wait) await new Promise((r) => setTimeout(r, wait));
    }
    gh = { state: data.repos.length ? "ok" : "empty", ...data };
    $("githubStatCard").classList.add("visible");
    if (typeof animateNumber === "function") animateNumber($("githubRepoCount"), data.count, "", 700);
    else $("githubRepoCount").textContent = data.count;
  } catch (_) {
    if (showSkelDelay) await new Promise((r) => setTimeout(r, 650));
    gh = { state: "fail" };
  }
  renderGitHub();
}
