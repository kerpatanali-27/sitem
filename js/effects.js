/* =====================================================================
   STARFIELD + RAINBOW TRAIL
===================================================================== */
const ambCanvas = document.getElementById("ambientCanvas");
const actx = ambCanvas.getContext("2d");
const spkCanvas = document.getElementById("sparkleCanvas");
const sctx = spkCanvas.getContext("2d");
let W = 0, H = 0, stars = [], sparkles = [], hue = 0, comet = null;

function resizeCanvases() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  for (const c of [ambCanvas, spkCanvas]) {
    c.width = W * dpr; c.height = H * dpr;
    c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const n = Math.min(Math.floor((W * H) / 7000), 180);
  stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + 0.4, p: Math.random() * 6.3, h: 190 + Math.random() * 120 }));
}
window.addEventListener("resize", resizeCanvases);
resizeCanvases();

window.addEventListener("pointermove", (e) => {
  for (let i = 0; i < 3; i++) {
    hue = (hue + 9) % 360;
    sparkles.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6 + 0.3, life: 1, size: Math.random() * 4 + 2, hue });
  }
  if (sparkles.length > 300) sparkles.splice(0, sparkles.length - 300);
}, { passive: true });

function star(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, d = i % 2 ? r * 0.4 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.fill();
}

function loopCanvases(now) {
  const dark = theme === "dark";
  actx.clearRect(0, 0, W, H);
  for (const s of stars) {
    actx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin((now || 0) * 0.001 + s.p));
    actx.fillStyle = `hsl(${s.h}, 80%, ${dark ? 80 : 58}%)`;
    star(actx, s.x, s.y, s.r * 2);
  }
  if (!comet && Math.random() < 0.004) comet = { x: Math.random() * W, y: Math.random() * H * 0.4, life: 1 };
  if (comet) {
    actx.globalAlpha = comet.life;
    actx.strokeStyle = dark ? "#c7d2fe" : "#6366f1";
    actx.lineWidth = 1.5;
    actx.beginPath(); actx.moveTo(comet.x, comet.y); actx.lineTo(comet.x + 60, comet.y - 24); actx.stroke();
    comet.x -= 7; comet.y += 2.8; comet.life -= 0.018;
    if (comet.life <= 0) comet = null;
  }
  actx.globalAlpha = 1;

  sctx.clearRect(0, 0, W, H);
  for (let i = sparkles.length - 1; i >= 0; i--) {
    const s = sparkles[i];
    s.x += s.vx; s.y += s.vy; s.life -= 0.028;
    if (s.life <= 0) { sparkles.splice(i, 1); continue; }
    sctx.globalAlpha = s.life;
    sctx.fillStyle = `hsl(${s.hue}, 95%, 60%)`;
    star(sctx, s.x, s.y, s.size * s.life + 1);
  }
  requestAnimationFrame(loopCanvases);
}
loopCanvases();
