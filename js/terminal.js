/* ===== Terminal ===== */
const termOut = $("terminalOutput"), termInput = $("terminalInput");
const history = [];
let historyPos = 0;
function appendTerminalLine(text, cls = "") {
  const d = document.createElement("div");
  d.className = "term-line " + cls;
  d.textContent = text;
  termOut.appendChild(d);
  termOut.scrollTop = termOut.scrollHeight;
}
function openTerminal() { $("terminalWindow").classList.add("open"); termInput.focus(); }
$("terminalToggle").addEventListener("click", openTerminal);
$("terminalClose").addEventListener("click", () => $("terminalWindow").classList.remove("open"));
const COMMANDS = {
  help: () => appendTerminalLine(t("cliHelp")),
  about: () => appendTerminalLine(t("bio")),
  skills: () => appendTerminalLine("HTML5  CSS3  JavaScript  Python  C#  PHP  Git/GitHub"),
  certificates: () => appendTerminalLine(CERTS.map((c) => `- ${c.name} (${c.issuer}, 19.12.2026)\n  ${t(c.idKey)}: ${c.id}`).join("\n")),
  projects: () => appendTerminalLine(PROJECTS.map((p, i) => `${i + 1}. ${t(p.key + "Title")} — ${p.url}`).join("\n")),
  contact: () => appendTerminalLine([`GitHub: https://github.com/${CONFIG.githubUser}`, CONFIG.email && `Email: ${CONFIG.email}`].filter(Boolean).join("\n")),
  spawn: () => { for (let i = 0; i < 3; i++) spawnKnight(); setGameOpen(true); appendTerminalLine(t("cliSpawn"), "term-ok"); },
  clear: () => { termOut.innerHTML = ""; }
};
$("terminalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const raw = termInput.value.trim();
  termInput.value = "";
  if (!raw) return;
  history.push(raw); historyPos = history.length;
  appendTerminalLine("mehmet@cetin:~$ " + raw, "term-cmd");
  const cmd = raw.toLowerCase();
  if (Object.hasOwn(COMMANDS, cmd)) COMMANDS[cmd]();
  else {
    appendTerminalLine(t("cliUnknown", { v: raw }), "term-muted");
    if (typeof shakeEl === "function") shakeEl($("terminalWindow"));
  }
});
termInput.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  e.preventDefault();
  historyPos = Math.max(0, Math.min(history.length, historyPos + (e.key === "ArrowUp" ? -1 : 1)));
  termInput.value = history[historyPos] || "";
});
