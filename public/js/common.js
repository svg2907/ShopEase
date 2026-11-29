const API = "";
const money = value => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value);
async function api(url, options = {}) {
  const response = await fetch(API + url, {
    ...options,
    credentials: "same-origin",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) }
  });
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong.");
    error.status = response.status;
    throw error;
  }
  return data;
}
function toast(message, isError = false) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.className = "toast show" + (isError ? " error" : "");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
async function refreshHeader() {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  const nav = document.getElementById("user-nav");
  if (nav) {
    try {
      const { user } = await api("/api/auth/me");
      nav.innerHTML = `<span class="nav-user"><a href="/orders.html">Hi, ${escapeHTML(user.name.split(" ")[0])}</a><button id="logout-button" type="button">Log out</button></span>`;
      document.getElementById("logout-button").addEventListener("click", async () => {
        await api("/api/auth/logout", { method: "POST" });
        location.href = "/";
      });
    } catch {
      nav.innerHTML = '<a href="/login.html">Sign in</a>';
    }
  }
  refreshCartCount();
}
async function refreshCartCount() {
  const el = document.getElementById("cart-count");
  if (!el) return;
  try {
    const data = await api("/api/cart");
    el.textContent = data.items.reduce((sum, item) => sum + item.quantity, 0);
  } catch { el.textContent = "0"; }
}
function requireLogin() {
  if (!location.pathname.endsWith("login.html")) {
    location.href = "/login.html?next=" + encodeURIComponent(location.pathname + location.search);
  }
}
document.addEventListener("DOMContentLoaded", refreshHeader);
