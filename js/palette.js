/* ===== Command palette ===== */
let paletteItems = [], paletteIndex = 0;
function commandList() {
  const go = ["About:about", "Certs:certificates", "Projects:projects", "Roadmap:roadmap", "Lab:lab", "Contact:contact"].map((s) => {
    const [k, id] = s.split(":");
    return { label: t("cmdGo", { v: t("nav" + k) }), run: () => $(id).scrollIntoView() };
  });
  return go.concat(
    { label: t("cmdLang"), run: () => applyLang(lang === "tr" ? "en" : "tr") },
    { label: t("cmdMusic"), run: () => $("musicToggle").click() },
    { label: t("cmdTerm"), run: openTerminal },
    { label: t("cmdTheme"), run: () => $("themeToggle").click() });
}
function renderPalette() {
  const q = $("paletteInput").value.toLocaleLowerCase(lang);
  paletteItems = commandList().filter((c) => c.label.toLocaleLowerCase(lang).includes(q));
  paletteIndex = Math.max(0, Math.min(paletteIndex, paletteItems.length - 1));
  $("paletteList").innerHTML = paletteItems.length
    ? paletteItems.map((c, i) => `<li role="option" data-i="${i}" aria-selected="${i === paletteIndex}">${esc(c.label)}</li>`).join("")
    : `<li class="muted">${t("cmdNone")}</li>`;
}
function openPalette() {
  closeModals();
  $("palette").classList.add("open");
  $("paletteInput").value = ""; paletteIndex = 0;
  renderPalette();
  $("paletteInput").focus();
}
function runCommand(i) { const c = paletteItems[i]; if (c) { closeModals(); c.run(); } }
$("paletteBtn").addEventListener("click", openPalette);
$("paletteInput").addEventListener("input", () => { paletteIndex = 0; renderPalette(); });
$("paletteList").addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) runCommand(+li.dataset.i); });
$("paletteInput").addEventListener("keydown", (e) => {
  const n = paletteItems.length;
  if (e.key === "Enter") { e.preventDefault(); runCommand(paletteIndex); }
  else if (n && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
    e.preventDefault();
    paletteIndex = (paletteIndex + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
    renderPalette();
    $("paletteList").children[paletteIndex].scrollIntoView({ block: "nearest" });
  }
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
  else if (e.key === "Escape") closeModals();
});
