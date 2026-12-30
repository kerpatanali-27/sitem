/* =====================================================================
   8-BIT CHIPTUNE + SFX (WEB AUDIO API, NO FILES)
===================================================================== */
let audioCtx = null, masterGain = null, noiseBuf = null, musicTimer = null, step = 0, nextNoteTime = 0;
const STEP = 0.36;          // yavaş tempo
let echo = null;
// Cmaj7 - Am7 - Fmaj7 - G
const CHORDS = [[48, 64, 67, 71], [45, 60, 64, 67], [41, 57, 60, 64], [43, 59, 62, 67]];
const MELODY = [
  76,0,0,79, 0,0,74,0,  72,0,0,76, 0,0,0,0,
  69,0,72,0, 0,76,0,0,  74,0,0,71, 0,0,0,0
];
const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);

function tone(f, start, dur, type = "square", vol = 0.1, endF = 0, attack = 0.01, wet = false) {
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, start);
  if (endF) osc.frequency.exponentialRampToValueAtTime(endF, start + dur);
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(vol, start + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env); env.connect(masterGain);
  if (wet) env.connect(echo);
  osc.start(start); osc.stop(start + dur + 0.02);
}

function noise(start, dur, vol, cutoff) {
  const source = audioCtx.createBufferSource();
  const filter = audioCtx.createBiquadFilter();
  const env = audioCtx.createGain();
  source.buffer = noiseBuf;
  filter.type = "highpass";
  filter.frequency.value = cutoff;
  env.gain.setValueAtTime(vol, start);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  source.connect(filter); filter.connect(env); env.connect(masterGain);
  source.start(start); source.stop(start + dur);
}

function scheduleMusic() {
  if (nextNoteTime < audioCtx.currentTime) nextNoteTime = audioCtx.currentTime + 0.05;
  while (nextNoteTime < audioCtx.currentTime + 0.3) {
    const i = step % MELODY.length;
    const chord = CHORDS[Math.floor(i / 8)];
    if (i % 8 === 0) {
      chord.slice(1).forEach((m) => tone(freq(m), nextNoteTime, STEP * 8, "sine", 0.06, 0, 0.6));
      tone(freq(chord[0]), nextNoteTime, STEP * 6, "triangle", 0.16, 0, 0.08);
    }
    if (MELODY[i]) tone(freq(MELODY[i]), nextNoteTime, STEP * 2.5, "triangle", 0.07, 0, 0.05, true);
    if (i % 4 === 0) tone(110, nextNoteTime, 0.18, "sine", 0.18, 40);
    if (i % 4 === 2) noise(nextNoteTime, 0.05, 0.025, 7000);
    nextNoteTime += STEP;
    step++;
  }
}

function sfx(name) {
  if (!musicPlaying || !audioCtx) return;
  const t = audioCtx.currentTime;
  if (name === "swing") noise(t, 0.09, 0.18, 2500);
  else if (name === "hit") tone(220, t, 0.08, "square", 0.14, 90);
  else if (name === "crit") { tone(520, t, 0.06, "sawtooth", 0.14, 240); tone(880, t + 0.04, 0.1, "square", 0.1, 440); }
  else if (name === "coin") { tone(988, t, 0.07, "square", 0.1); tone(1319, t + 0.07, 0.14, "square", 0.1); }
  else if (name === "arrows") for (let i = 0; i < 6; i++) noise(t + i * 0.07, 0.12, 0.14, 3500);
  else if (name === "bolt") tone(760, t, 0.12, "sawtooth", 0.11, 180);
  else if (name === "freeze") [1047, 1319, 1568].forEach((f, i) => tone(f, t + i * 0.05, 0.22, "sine", 0.09));
  else if (name === "shield") [262, 392, 523].forEach((f) => tone(f, t, 0.28, "triangle", 0.09));
  else if (name === "boom") { noise(t, 0.26, 0.22, 220); tone(120, t, 0.22, "sawtooth", 0.16, 40); }
  else if (name === "boss") { tone(130, t, 0.5, "sawtooth", 0.16, 88); tone(98, t + 0.25, 0.6, "sawtooth", 0.14, 65); }
  else if (name === "wave") [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.15, "triangle", 0.12));
  else if (name === "hurt") tone(160, t, 0.22, "sawtooth", 0.18, 55);
  else if (name === "upgrade") [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.08, 0.13, "square", 0.12));
  else if (name === "over") [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.18, 0.24, "triangle", 0.25));
}

const musicToggle = document.getElementById("musicToggle");
musicToggle.addEventListener("click", () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  musicPlaying = !musicPlaying;
  musicToggle.classList.toggle("playing", musicPlaying);
  musicToggle.setAttribute("aria-pressed", String(musicPlaying));
  const mText = t(musicPlaying ? "musicOn" : "musicOff");
  if (typeof swapText === "function") swapText($("musicLabel"), mText);
  else $("musicLabel").textContent = mText;
  clearInterval(musicTimer);

  if (musicPlaying) {
    if (!audioCtx) {
      audioCtx = new AC();
      noiseBuf = audioCtx.createBuffer(1, audioCtx.sampleRate / 2, audioCtx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    // Her açışta yeni ana ses düğümü: kapatınca kuyruktaki notalar anında susar
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
    echo = audioCtx.createDelay(1);
    echo.delayTime.value = STEP * 1.5;
    const feedback = audioCtx.createGain();
    feedback.gain.value = 0.32;
    echo.connect(feedback); feedback.connect(echo); echo.connect(masterGain);
    audioCtx.resume();
    step = 0; nextNoteTime = 0;
    scheduleMusic();
    musicTimer = setInterval(scheduleMusic, 50);
  } else {
    masterGain.disconnect();
  }
});
