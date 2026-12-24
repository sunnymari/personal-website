const source = (() => {
  const tag = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  const host = document.referrer ? new URL(document.referrer).hostname : "";
  const sites = { instagram: "instagram.com", tiktok: "tiktok.com", youtube: "youtube.com", linkedin: "linkedin.com", website: "marissacodes.com" };
  return Object.keys(sites).find(key => tag === key || host === sites[key] || host.endsWith("." + sites[key]))
    || (host || tag ? "other" : "direct");
})();

function count(event) {
  if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || navigator.webdriver) return;
  const device = matchMedia("(max-width: 800px)").matches ? "small" : "large";
  fetch("/api/link-count", {
    method: "POST", body: JSON.stringify({event, source, device}),
    headers: { "Content-Type": "application/json" }, keepalive: true,
    credentials: "omit", referrerPolicy: "origin",
  }).catch(() => {});
}

if (document.visibilityState === "visible") count("view");
else document.addEventListener("visibilitychange", () => count("view"), { once: true });
document.querySelectorAll("a[data-id]").forEach(link => {
  link.addEventListener("click", () => count(link.dataset.id));
  link.addEventListener("auxclick", e => { if (e.button === 1) count(link.dataset.id); });
});

const toast = document.querySelector(".toast");
let timer;
function message(text) {
  clearTimeout(timer);
  toast.textContent = text;
  timer = setTimeout(() => { toast.textContent = ""; }, 2400);
}

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = value;
    field.readOnly = true;
    field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;font-size:16px";
    const previous = document.activeElement;
    document.body.append(field);
    field.select();
    try { return document.execCommand("copy"); }
    catch { return false; }
    finally { field.remove(); previous?.focus({preventScroll:true}); }
  }
}
document.querySelectorAll("[data-code]").forEach(button => {
  const code = button.dataset.code;
  const label = button.querySelector("span");
  let reset;
  button.addEventListener("click", async () => {
    if (!await copy(code)) {
      window.prompt("Copy this invite code", code);
      return;
    }
    count("copy-" + button.closest(".invite").querySelector("a").dataset.id);
    clearTimeout(reset);
    label.textContent = "Copied!";
    button.classList.add("done");
    message(code + " copied");
    reset = setTimeout(() => {
      label.textContent = code;
      button.classList.remove("done");
    }, 1800);
  });
});

const share = document.querySelector("#share");
share.hidden = false;
share.addEventListener("click", async () => {
  const url = document.querySelector('link[rel="canonical"]').href;
  if (navigator.share) {
    try { await navigator.share({title: document.title, url}); count("share"); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  if (await copy(url)) { count("share"); message("Page link copied"); }
  else window.prompt("Copy this link", url);
});
