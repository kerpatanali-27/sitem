/* ===== Language ===== */
function applyLang(next) {
  lang = next;
  store.set("portfolio_lang", lang);
  document.documentElement.lang = lang;
  document.title = t("docTitle");
  $("btnTR").classList.toggle("active", lang === "tr");
  $("btnEN").classList.toggle("active", lang === "en");
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); el.setAttribute("aria-label", el.placeholder); });
  document.querySelectorAll("[data-i18n-label]").forEach((el) => { el.title = t(el.dataset.i18nLabel); el.setAttribute("aria-label", el.title); });
  const mLabel = t(musicPlaying ? "musicOn" : "musicOff");
  if (typeof swapText === "function") swapText($("musicLabel"), mLabel);
  else $("musicLabel").textContent = mLabel;
  $("pixelBattle").title = t("canvasTitle");
  renderCerts(); renderProjects(); renderGitHub(); renderCracker(); analyze(); drawBars(); updateHud(); updateGameToggle();
  if (typeof renderTransitionsHub === "function") renderTransitionsHub();
  if (typeof startRoleCycle === "function") startRoleCycle();
  if (typeof syncLangPill === "function") requestAnimationFrame(() => { syncLangPill(); syncNavPill(); });
  if (openProject !== null) showProject(openProject);
}
$("btnTR").addEventListener("click", () => applyLang("tr"));
$("btnEN").addEventListener("click", () => applyLang("en"));
$("themeToggle").addEventListener("click", () => applyTheme(theme === "dark" ? "light" : "dark"));
