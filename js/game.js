/* =====================================================================
   PIXEL BATTLE: KNIGHT vs ORC WAVES, GOLD, UPGRADE, HP, ARROW RAIN
===================================================================== */
const bCanvas = document.getElementById("pixelBattle");
const bctx = bCanvas.getContext("2d");
bctx.imageSmoothingEnabled = false;
const BW = bCanvas.width, GY = 72, HERO_X = 40, ARROW_CD = 15;
const hpBtn = $("hpBtn");
let maxHp = 100, hpCost = 25, kills = 0, rainKills = 0, rainTimer = 0;
let best = Number(store.get("battle_best")) || 1;
const unlocked = new Set((store.get("battle_ach") || "").split(",").filter(Boolean));
function unlock(key) {
  if (unlocked.has(key)) return;
  unlocked.add(key);
  store.set("battle_ach", [...unlocked].join(","));
  toast("🏅 " + t("ach", { v: t(key) }), "success");
  if (typeof launchConfetti === "function") launchConfetti(window.innerWidth - 180, window.innerHeight - 160, 48);
}
const arrowBtn = document.getElementById("arrowRainBtn");
const upgradeBtn = document.getElementById("upgradeBtn");

let orcs = [], allies = [], arrows = [], sparks = [], floats = [], shake = 0;
const STARS = Array.from({ length: 45 }, () => ({ x: Math.random() * BW, y: Math.random() * 56, p: Math.random() * 6 }));
let frame = 0, wave = 1, gold = 0, hp = 100, damage = 1, upgradeCost = 30;
let arrowCooldown = 0, toSpawn = 0, spawnTimer = 0, breakTimer = 0;
let heroSwing = 0, heroCooldown = 0, over = false;

function updateHud() {
  $("waveHud").textContent = t("waveLabel", { w: wave });
  $("bestHud").textContent = t("best", { w: best });
  $("goldHud").textContent = "🪙 " + gold;
  $("hpText").textContent = "❤️ " + hp;
  $("hpText").title = t("hpLabel");
  const ratio = hp / maxHp;
  $("hpFill").style.width = ratio * 100 + "%";
  $("hpFill").style.background = ratio > 0.5 ? "#10b981" : ratio > 0.25 ? "#eab308" : "#ef4444";
  upgradeBtn.textContent = t("upgrade", { d: damage, n: damage + 1, c: upgradeCost });
  upgradeBtn.disabled = over || gold < upgradeCost;
  hpBtn.textContent = t("hpUp", { c: hpCost });
  hpBtn.disabled = over || gold < hpCost;
  arrowBtn.disabled = over || arrowCooldown > 0;
  arrowBtn.textContent = arrowCooldown > 0 ? t("arrowCooldown", { s: Math.ceil(arrowCooldown / 60) }) : t("arrowReady");
}

function startWave() {
  const boss = wave % 5 === 0;
  toSpawn = 2 + wave;
  spawnTimer = 0;
  if (boss) {
    spawnOrc(true);
    appendTerminalLine(t("bossAlert"), "term-ok");
  }
}

const KINDS = {
  grunt:  { color: "#65a30d", scale: 1,    hp: 1, speed: 1,    gold: 8 },
  runner: { color: "#a3e635", scale: 0.8,  hp: 0.5, speed: 1.9, gold: 10 },
  brute:  { color: "#3f6212", scale: 1.3,  hp: 3, speed: 0.65, gold: 18 },
  boss:   { color: "#365314", scale: 1.65, hp: 1, speed: 0.6,  gold: 50 }
};
function spawnOrc(isBoss) {
  const r = Math.random();
  const kind = isBoss ? "boss" : wave >= 3 && r < 0.2 ? "brute" : wave >= 2 && r < 0.45 ? "runner" : "grunt";
  const k = KINDS[kind];
  const base = 1 + Math.floor((wave - 1) / 2);
  const maxHp = isBoss ? 8 + wave : Math.max(1, Math.round(base * k.hp));
  orcs.push({
    x: BW + 10, kind, isBoss: !!isBoss,
    speed: (0.28 + Math.min(wave * 0.01, 0.2)) * k.speed,
    hp: maxHp, maxHp, attack: 0, bob: Math.random() * 10
  });
}

function burst(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    sparks.push({ x, y, vx: (Math.random() - 0.5) * 2.1, vy: -Math.random() * 1.9 - 0.4, life: 18, color });
  }
}

function hitOrc(o, amount, byArrow = false) {
  if (o.hp <= 0) return;
  if (!byArrow && Math.random() < 0.15) { amount *= 2; shake = 8; floats.push({ x: o.x, y: GY - 30, text: "KRİT " + amount, color: "#facc15", life: 40 }); }
  else floats.push({ x: o.x, y: GY - 24, text: "-" + amount, color: "#f8fafc", life: 30 });
  o.hp -= amount;
  burst(o.x, GY - 8, "#4d7c0f", 5);
  if (o.hp <= 0) {
    orcs.splice(orcs.indexOf(o), 1);
    gold += KINDS[o.kind].gold;
    burst(o.x, GY - 12, "#facc15", 8);
    sfx("coin");
    kills++;
    const total = (Number(store.get("battle_kills")) || 0) + 1;
    store.set("battle_kills", total);
    unlock("achFirst");
    if (total >= 50) unlock("achFifty");
    if (byArrow && ++rainKills >= 3) unlock("achArrow");
    updateHud();
  } else {
    sfx("hit");
  }
}

function swingSword() {
  if (over || heroCooldown > 0) return;
  heroSwing = 12;
  heroCooldown = 28;
  sfx("swing");
  orcs.filter((o) => o.x - HERO_X < 20).forEach((o) => hitOrc(o, damage));
}

function resetGame() {
  orcs = []; allies = []; arrows = []; sparks = []; floats = []; shake = 0;
  wave = 1; gold = 0; maxHp = 100; hpCost = 25; kills = 0; hp = maxHp; damage = 1; upgradeCost = 30;
  arrowCooldown = 0; heroSwing = 0; heroCooldown = 0; breakTimer = 0; over = false;
  startWave();
  updateHud();
}

// Terminaldeki "spawn" komutu için yardımcı şövalyeler
function spawnKnight() {
  if (over || allies.length >= 6) return;
  allies.push({ x: 30 - allies.length * 3, speed: 0.85, swing: 0, bob: Math.random() * 10 });
}

bCanvas.addEventListener("click", () => { if (over) resetGame(); else swingSword(); });

arrowBtn.addEventListener("click", () => {
  if (over || arrowCooldown > 0) return;
  arrowCooldown = ARROW_CD * 60;
  rainKills = 0;
  for (let i = 0; i < 24; i++) {
    arrows.push({ x: 48 + Math.random() * (BW - 54), y: -Math.random() * 48, vy: 2.8 + Math.random() * 1.4 });
  }
  sfx("arrows");
  updateHud();
});

upgradeBtn.addEventListener("click", () => {
  if (over || gold < upgradeCost) return;
  gold -= upgradeCost;
  damage++;
  upgradeCost = Math.round(upgradeCost * 1.6);
  burst(HERO_X, GY - 14, "#facc15", 14);
  sfx("upgrade");
  appendTerminalLine(t("upgraded", { d: damage }), "term-ok");
  updateHud();
});

hpBtn.addEventListener("click", () => {
  if (over || gold < hpCost) return;
  gold -= hpCost;
  maxHp += 25;
  hp = Math.min(maxHp, hp + 25);
  hpCost = Math.round(hpCost * 1.5);
  sfx("upgrade");
  appendTerminalLine(t("hpUpgraded", { d: maxHp }), "term-ok");
  updateHud();
});

function stepBattle() {
  frame++;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.x += s.vx; s.y += s.vy; s.vy += 0.12;
    if (--s.life <= 0) sparks.splice(i, 1);
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    floats[i].y -= 0.3;
    if (--floats[i].life <= 0) floats.splice(i, 1);
  }
  if (shake > 0) shake--;
  if (over) return;

  if (arrowCooldown > 0 && --arrowCooldown % 60 === 0) updateHud();
  if (heroSwing > 0) heroSwing--;
  if (heroCooldown > 0) heroCooldown--;

  if (toSpawn > 0 && --spawnTimer <= 0) {
    spawnOrc(false);
    toSpawn--;
    spawnTimer = Math.max(45, 110 - wave * 4);
  }
  if (!toSpawn && !orcs.length && ++breakTimer > 90) {
    breakTimer = 0;
    wave++;
    if (wave > best) { best = wave; store.set("battle_best", best); }
    hp = Math.min(maxHp, hp + 10);
    startWave();
    updateHud();
  }

  // Şövalye menzildeki orka otomatik saldırır
  if (orcs.some((o) => o.x - HERO_X < 18)) swingSword();

  for (let i = arrows.length - 1; i >= 0; i--) {
    const a = arrows[i];
    a.y += a.vy;
    if (a.y >= GY - 4) {
      burst(a.x, GY - 4, "#94a3b8", 2);
      orcs.filter((o) => Math.abs(o.x - a.x) < 9).forEach((o) => hitOrc(o, 1, true));
      arrows.splice(i, 1);
    }
  }

  for (let i = allies.length - 1; i >= 0; i--) {
    const k = allies[i];
    if (k.swing > 0) k.swing--;
    const target = orcs.find((o) => o.x - k.x > -4 && o.x - k.x < 12);
    if (!target) k.x += k.speed;
    else if (k.swing === 0) { k.swing = 26; hitOrc(target, 2); }
    if (k.x > BW + 12) allies.splice(i, 1);
  }

  for (const o of orcs) {
    if (o.x > HERO_X + 11) { o.x -= o.speed; continue; }
    if (++o.attack >= 60) {
      o.attack = 0;
      hp = Math.max(0, hp - (o.isBoss ? 18 : 6));
      burst(HERO_X, GY - 10, "#ef4444", 6);
      sfx("hurt");
      updateHud();
      if (hp === 0) { over = true; sfx("over"); updateHud(); break; }
    }
  }
}

function px(color, x, y, w, h) {
  bctx.fillStyle = color;
  bctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function drawSky() {
  const g = bctx.createLinearGradient(0, 0, 0, GY);
  g.addColorStop(0, "#0b1026"); g.addColorStop(1, "#312e81");
  px(g, 0, 0, BW, GY + 8);
  for (const s of STARS) {
    bctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.03 + s.p));
    px(s.p > 5 ? "#fde047" : "#e0e7ff", s.x, s.y, 1, 1);
  }
  bctx.globalAlpha = 1;
  const shoot = frame % 420;                       // kayan yıldız
  if (shoot < 30) for (let i = 0; i < 8; i++) px("#c7d2fe", 180 - shoot * 3 + i * 2, 6 + shoot + -i, 2, 1);
  bctx.fillStyle = "#fef9c3";
  bctx.beginPath(); bctx.arc(172, 14, 7, 0, Math.PI * 2); bctx.fill();
  bctx.fillStyle = "#151b40";
  bctx.beginPath(); bctx.arc(175, 12, 6, 0, Math.PI * 2); bctx.fill();
  for (let x = 0; x < BW; x += 4) {               // tepeler
    const h = 12 + Math.sin(x * 0.045) * 6 + Math.sin(x * 0.11) * 3;
    px("#1e1b4b", x, GY - h, 4, Math.ceil(h));
  }
}

function drawCastle() {
  px("#166534", 0, GY, BW, 2);
  px("#052e16", 0, GY + 2, BW, 6);
  px("#64748b", 2, GY - 34, 24, 34);
  px("#64748b", 5, GY - 48, 9, 14);
  px("#f43f5e", 10, GY - 56 + (Math.floor(frame / 14) % 2), 7, 3);
  px("#fbbf24", 8, GY - 42, 3, 4);
  px("#0f172a", 14, GY - 14, 9, 14);
}

function drawKnight(x, swing, elite, bob) {
  const y = GY + (Math.sin((frame + bob) * 0.12) > 0 ? 0 : -1);
  px("#cbd5e1", x - 2, y - 4, 2, 4);              // bacaklar
  px("#cbd5e1", x + 2, y - 4, 2, 4);
  px(elite ? "#f59e0b" : "#2563eb", x - 5, y - 11, 3, 8);  // pelerin
  px(elite ? "#fde047" : "#94a3b8", x - 3, y - 12, 8, 8);  // gövde
  px(elite ? "#fde047" : "#cbd5e1", x - 2, y - 18, 7, 6);  // miğfer
  px("#0f172a", x + 1, y - 16, 4, 1);             // vizör
  px("#ef4444", x - 1, y - 21, 3, 3);             // sorguç
  const blade = swing > 0 ? "#38bdf8" : "#f1f5f9";
  if (swing > 8) px(blade, x + 5, y - 23, 2, 13);           // kalkış
  else if (swing > 4) {                                     // çapraz savurma
    for (let i = 0; i < 6; i++) px(blade, x + 5 + i * 2, y - 16 + i, 3, 2);
  } else if (swing > 0) px(blade, x + 5, y - 8, 13, 2);     // vuruş
  else px(blade, x + 6, y - 19, 2, 10);
  px("#b45309", x + 4, y - 10, 4, 2);             // kabza
}

function drawOrc(o) {
  const s = KINDS[o.kind].scale;
  const w = Math.round(8 * s), h = Math.round(15 * s);
  const x = o.x, y = GY - h + (Math.sin((frame + o.bob) * 0.1) > 0 ? 0 : -1);
  px(KINDS[o.kind].color, x - w / 2, y, w, h);
  px("#ef4444", x - 3, y + 2, 2, 2);
  px("#f8fafc", x - 3, y + 6, 1, 2);
  px("#78350f", x - w / 2 - 3, y + (o.attack > 45 ? 0 : 5), 3, 8); // sopa
  if (o.isBoss) px("#94a3b8", x - w / 2 - 1, y + 9, w + 2, 6);
  if (o.maxHp > 1) {
    px("#0f172a", x - 8, y - 5, 16, 2);
    px("#ef4444", x - 8, y - 5, Math.max(1, Math.round(16 * o.hp / o.maxHp)), 2);
  }
}

function drawBattle() {
  bctx.clearRect(0, 0, BW, bCanvas.height);
  bctx.save();
  if (shake) bctx.translate(shake % 2 ? 1 : -1, 0);
  drawSky();
  drawCastle();
  allies.forEach((k) => drawKnight(k.x, Math.max(0, k.swing - 14), true, k.bob));
  drawKnight(HERO_X, heroSwing, false, 0);
  orcs.forEach(drawOrc);
  arrows.forEach((a) => px("#64748b", a.x, a.y, 1, 5));
  sparks.forEach((s) => px(s.color, s.x, s.y, 2, 2));
  bctx.textAlign = "center";
  bctx.font = "bold 7px monospace";
  floats.forEach((f) => { bctx.fillStyle = f.color; bctx.fillText(f.text, f.x, f.y); });
  bctx.restore();
  if (over) {
    px("rgba(15, 23, 42, 0.88)", 40, 18, 120, 36);
    bctx.textAlign = "center";
    bctx.fillStyle = "#f87171";
    bctx.font = "bold 11px monospace";
    bctx.fillText(t("gameOver"), BW / 2, 33);
    bctx.fillStyle = "#f1f5f9";
    bctx.font = "8px monospace";
    bctx.fillText(t("restart"), BW / 2, 46);
  }
}

// Sabit 60 Hz mantık: 120 Hz ekranlarda oyun iki kat hızlanmaz
let lastTime = performance.now(), lag = 0;
function battleLoop(now) {
  lag += Math.min(now - lastTime, 250);
  lastTime = now;
  while (lag >= 1000 / 60) { if (gameOpen) stepBattle(); lag -= 1000 / 60; }
  drawBattle();
  requestAnimationFrame(battleLoop);
}
