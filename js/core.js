const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
};
let lang = store.get("portfolio_lang") === "en" ? "en" : "tr";
let theme = store.get("portfolio_theme") === "dark" ? "dark" : "light";
let musicPlaying = false;
const t = (key, vars = {}) => T[key][lang === "tr" ? 0 : 1].replace(/\{(\w)\}/g, (m, n) => (n in vars ? vars[n] : m));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function toast(msg, kind = "") {
  const d = document.createElement("div");
  d.className = "toast" + (kind ? ` toast-${kind}` : "");
  d.textContent = msg;
  const dismiss = () => {
    if (d.dataset.gone) return;
    d.dataset.gone = "1";
    d.classList.add("toast-out");
    setTimeout(() => d.remove(), 290);
  };
  d.addEventListener("click", dismiss);
  $("toasts").appendChild(d);
  setTimeout(dismiss, 3200);
}
function applyTheme(next) {
  theme = next;
  store.set("portfolio_theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
  const ico = $("themeIcon");
  if (ico) ico.textContent = theme === "dark" ? "🌙" : "☀️";
}
