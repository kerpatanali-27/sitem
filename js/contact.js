/* ===== Contact ===== */
async function copyEmail(e) {
  if (!CONFIG.email) return toast(t("noEmail"), "error");
  try {
    await navigator.clipboard.writeText(CONFIG.email);
    document.querySelectorAll(".copy-email").forEach((b) => {
      b.classList.add("is-copied");
      setTimeout(() => b.classList.remove("is-copied"), 1900);
    });
    const r = e?.currentTarget?.getBoundingClientRect();
    if (typeof showCheckmark === "function") showCheckmark(t("copied"));
    if (typeof launchConfetti === "function") launchConfetti(r ? r.left + r.width / 2 : window.innerWidth / 2, r ? r.top : window.innerHeight * 0.4, 36);
    toast(t("copied"), "success");
  } catch (_) { toast(t("copyFail", { v: CONFIG.email }), "error"); }
}
document.querySelectorAll(".copy-email").forEach((b) => b.addEventListener("click", copyEmail));
$("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!CONFIG.email) return toast(t("noEmail"), "error");
  const nameEl = $("cName"), emailEl = $("cEmail"), msgEl = $("cMsg");
  const invalid = [
    !nameEl.value.trim() && nameEl,
    (!emailEl.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) && emailEl,
    !msgEl.value.trim() && msgEl
  ].filter(Boolean);
  if (invalid.length) {
    invalid.forEach((el) => { if (typeof shakeEl === "function") shakeEl(el); });
    toast(t("formErr"), "error");
    invalid[0].focus();
    return;
  }
  const name = nameEl.value.trim();
  const body = `${msgEl.value}\n\n${name} <${emailEl.value.trim()}>`;
  if ($("cCopyAlso")?.checked) {
    try { await navigator.clipboard.writeText(body); } catch (_) {}
  }
  if (typeof showCheckmark === "function") showCheckmark(t("formSent"));
  if (typeof launchConfetti === "function") launchConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 70);
  toast(t("formSent"), "success");
  setTimeout(() => {
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(t("formSubject", { v: name }))}&body=${encodeURIComponent(body)}`;
  }, 650);
});
