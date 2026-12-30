/* ===== Game panel & init ===== */
var gameOpen = window.innerWidth > 820;
function updateGameToggle() {
  $("battleWidget").classList.toggle("collapsed", !gameOpen);
  $("battleToggle").textContent = t(gameOpen ? "gameHide" : "gameShow");
}
function setGameOpen(open) { gameOpen = open; updateGameToggle(); }
$("battleToggle").addEventListener("click", () => setGameOpen(!gameOpen));

const tabs = [...document.querySelectorAll(".tabs a")];
const spy = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    tabs.forEach((a) => a.classList.toggle("active", a.hash === "#" + e.target.id));
    if (typeof syncNavPill === "function") syncNavPill();
  });
}, { rootMargin: "-30% 0px -60% 0px" });
tabs.forEach((a) => spy.observe(document.querySelector(a.hash)));

applyTheme(theme);
shuffle();
newCode();
applyLang(lang);
initTransitions();
appendTerminalLine(t("cliWelcome"), "term-muted");
startWave();
updateHud();
requestAnimationFrame(battleLoop);
loadGitHub();
