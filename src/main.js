const STORAGE_KEY = "linkforge.links.v1";
const form = document.querySelector("#shorten-form");
const urlInput = document.querySelector("#long-url");
const shortenBtn = document.querySelector("#shorten-btn");
const statusEl = document.querySelector("#form-status");
const result = document.querySelector("#result");
const shortUrlEl = document.querySelector("#short-url");
const copyResultBtn = document.querySelector("#copy-result");
const linksList = document.querySelector("#links-list");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search");
const toast = document.querySelector("#toast");
let links = loadLinks();
let toastTimer;

function loadLinks() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter(item => item && item.shortUrl && item.originalUrl) : [];
  } catch { return []; }
}
function saveLinks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(links)); }
  catch { showToast("Could not save locally. Browser storage may be full."); }
}
function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch { return null; }
}
function domainOf(value) {
  try { return new URL(value).hostname.replace(/^www\./, ""); } catch { return value; }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2600);
}
async function shortenUrl(value) {
  const endpoint = "https://is.gd/create.php?format=simple&url=" + encodeURIComponent(value);
  const response = await fetch(endpoint);
  const text = (await response.text()).trim();
  if (!response.ok || !/^https?:\/\//i.test(text)) throw new Error(text || "The shortening service did not return a link.");
  return text;
}
function setBusy(busy) {
  shortenBtn.disabled = busy;
  shortenBtn.querySelector("span").textContent = busy ? "Forging…" : "Shorten link";
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  const parsed = safeUrl(urlInput.value.trim());
  if (!parsed) { statusEl.textContent = "Enter a valid http or https URL."; return; }
  statusEl.textContent = "Connecting to the shortening service…";
  setBusy(true);
  try {
    const shortUrl = await shortenUrl(parsed.href);
    const item = { id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), originalUrl: parsed.href, shortUrl, createdAt: new Date().toISOString() };
    links.unshift(item);
    saveLinks();
    render();
    shortUrlEl.href = shortUrl;
    shortUrlEl.textContent = shortUrl;
    result.classList.remove("hidden");
    urlInput.value = "";
    statusEl.textContent = "Your link is ready.";
    showToast("Your link has been forged.");
  } catch (error) {
    statusEl.textContent = "Could not shorten this URL.";
    showToast(error.message || "Please try again in a moment.");
  } finally { setBusy(false); }
});
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    showToast("Copied to clipboard.");
  } catch {
    const area = document.createElement("textarea");
    area.value = value; document.body.appendChild(area); area.select();
    const copied = document.execCommand("copy"); area.remove();
    showToast(copied ? "Copied to clipboard." : "Copy failed. Select the link to copy it.");
  }
}
copyResultBtn.addEventListener("click", () => copyText(shortUrlEl.href));
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
function render() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = links.filter(item => item.originalUrl.toLowerCase().includes(query) || item.shortUrl.toLowerCase().includes(query) || domainOf(item.originalUrl).toLowerCase().includes(query));
  linksList.innerHTML = visible.map(item => `
    <article class="link-row">
      <div class="link-symbol">↗</div>
      <div class="link-info"><a class="short-link" href="${escapeHtml(item.shortUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.shortUrl)}</a><span class="original-link" title="${escapeHtml(item.originalUrl)}">${escapeHtml(item.originalUrl)}</span></div>
      <div class="link-domain">${escapeHtml(domainOf(item.originalUrl))}</div>
      <time>${escapeHtml(formatDate(item.createdAt))}</time>
      <button class="row-copy" type="button" data-copy="${escapeHtml(item.shortUrl)}" aria-label="Copy short link">▣</button>
      <button class="row-delete" type="button" data-delete="${escapeHtml(item.id)}" aria-label="Delete link">×</button>
    </article>`).join("");
  emptyState.classList.toggle("hidden", visible.length > 0);
  if (!visible.length && links.length) {
    emptyState.querySelector("h3").textContent = "No matching links";
    emptyState.querySelector("p").textContent = "Try another search term.";
  } else {
    emptyState.querySelector("h3").textContent = "Your link library is empty";
    emptyState.querySelector("p").textContent = "Shorten your first URL and it will show up here.";
  }
  document.querySelector("#total-links").textContent = links.length;
  const today = new Date().toDateString();
  document.querySelector("#today-links").textContent = links.filter(item => new Date(item.createdAt).toDateString() === today).length;
  document.querySelector("#domains-count").textContent = new Set(links.map(item => domainOf(item.originalUrl))).size;
  document.querySelector("#link-count").textContent = visible.length + (visible.length === 1 ? " link" : " links");
}
linksList.addEventListener("click", event => {
  const copy = event.target.closest("[data-copy]");
  const remove = event.target.closest("[data-delete]");
  if (copy) copyText(copy.dataset.copy);
  if (remove) {
    links = links.filter(item => String(item.id) !== remove.dataset.delete);
    saveLinks(); render(); showToast("Link removed from your library.");
  }
});
searchInput.addEventListener("input", render);
document.querySelector("#clear-links").addEventListener("click", () => {
  if (!links.length) return;
  if (confirm("Clear all saved links from this browser?")) {
    links = []; saveLinks(); render(); result.classList.add("hidden"); showToast("Link history cleared.");
  }
});
render();