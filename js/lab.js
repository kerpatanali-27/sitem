/* ===== Password analyzer ===== */
function analyze() {
  const pw = $("pwInput").value;
  const bar = $("pwBar");
  if (!pw) { bar.style.width = "0"; $("pwResult").textContent = t("pwEmpty"); return; }
  const pool = [[/[a-z]/, 26], [/[A-Z]/, 26], [/[0-9]/, 10], [/[^a-zA-Z0-9]/, 32]].reduce((s, [re, n]) => s + (re.test(pw) ? n : 0), 0);
  const bits = Math.round(pw.length * Math.log2(pool));
  const common = /^(123456\d*|password\d*|qwerty\d*|111111|sifre\d*|abc123)$/i.test(pw) || /^(.)\1+$/.test(pw);
  const level = common || bits < 40 ? 0 : bits < 60 ? 1 : bits < 80 ? 2 : 3;
  bar.style.width = (common ? 8 : Math.min(100, bits)) + "%";
  bar.style.background = ["#ef4444", "#eab308", "#10b981", "#0ea5e9"][level];
  $("pwResult").textContent = common ? t("pwCommon") : t("pwRes", { s: t(["pwWeak", "pwMid", "pwGood", "pwGreat"][level]), e: bits, n: pw.length });
  if (common && typeof shakeEl === "function") shakeEl($("pwInput"));
}
$("pwInput").addEventListener("input", analyze);
$("pwShow").addEventListener("change", (e) => { $("pwInput").type = e.target.checked ? "text" : "password"; });

/* ===== Sorting visualizer ===== */
let values = [], comps = 0, swaps = 0, sorting = false;
function drawBars(active = [], sorted = false) {
  $("bars").innerHTML = values.map((v, i) => `<span class="${sorted ? "ok" : active.includes(i) ? "on" : ""}" style="height:${v}%"></span>`).join("");
  $("sortResult").textContent = t("sortRes", { c: comps, s: swaps });
}
function shuffle() {
  values = Array.from({ length: 24 }, () => 8 + Math.floor(Math.random() * 92));
  comps = swaps = 0;
  drawBars();
}
async function runSort() {
  if (sorting) return;
  sorting = true;
  const controls = [$("sortRun"), $("sortShuffle"), $("sortAlgo")];
  controls.forEach((c) => (c.disabled = true));
  comps = swaps = 0;
  const a = values, algo = $("sortAlgo").value;
  const wait = () => new Promise((r) => setTimeout(r, 25));
  const greater = async (i, j) => { comps++; drawBars([i, j]); await wait(); return a[i] > a[j]; };
  const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; swaps++; };
  if (algo === "bubble") {
    for (let i = 0; i < a.length - 1; i++) for (let j = 0; j < a.length - 1 - i; j++) if (await greater(j, j + 1)) swap(j, j + 1);
  } else if (algo === "selection") {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) if (await greater(min, j)) min = j;
      if (min !== i) swap(i, min);
    }
  } else {
    for (let i = 1; i < a.length; i++) for (let j = i; j > 0 && (await greater(j - 1, j)); j--) swap(j - 1, j);
  }
  drawBars([], true);
  const br = $("bars").getBoundingClientRect();
  if (typeof launchConfetti === "function") launchConfetti(br.left + br.width / 2, br.top + br.height / 2, 42);
  controls.forEach((c) => (c.disabled = false));
  sorting = false;
}
$("sortShuffle").addEventListener("click", shuffle);
$("sortRun").addEventListener("click", runSort);

/* ===== Code cracker ===== */
let secret = "", tries = [], crMsg = "";
function newCode() {
  const d = "0123456789".split("");
  secret = Array.from({ length: 4 }, () => d.splice(Math.floor(Math.random() * d.length), 1)[0]).join("");
  tries = []; crMsg = "";
  renderCracker();
}
const crDone = () => tries.includes(secret) || tries.length >= 10;
function score(g) {
  const hit = [...g].filter((c, i) => c === secret[i]).length;
  const near = [...g].filter((c) => secret.includes(c)).length - hit;
  return "🟢".repeat(hit) + "🟡".repeat(near) || "—";
}
function renderCracker() {
  $("crLog").innerHTML = tries.map((g) => `<li><code>${g}</code> ${score(g)}</li>`).join("");
  $("crStatus").textContent = tries.includes(secret) ? t("crWin", { n: tries.length })
    : tries.length >= 10 ? t("crLose", { v: secret })
    : crMsg ? t(crMsg) : t("crLeft", { n: 10 - tries.length });
}
$("crForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (crDone()) return;
  const g = $("crInput").value.trim();
  if (!/^\d{4}$/.test(g) || new Set(g).size !== 4) {
    crMsg = "crBad";
    if (typeof shakeEl === "function") shakeEl($("crInput"));
    toast(t("crBad"), "error");
  } else {
    crMsg = ""; tries.push(g); $("crInput").value = "";
    if (g === secret) {
      if (typeof showCheckmark === "function") showCheckmark(t("crWin", { n: tries.length }));
      if (typeof launchConfetti === "function") launchConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 95);
      toast(t("crWin", { n: tries.length }), "success");
    } else if (tries.length >= 10) {
      if (typeof shakeEl === "function") shakeEl($("crInput"));
      toast(t("crLose", { v: secret }), "error");
    }
  }
  renderCracker();
});
$("crNew").addEventListener("click", newCode);
