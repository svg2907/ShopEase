document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("checkout-form");
  const summary = document.getElementById("checkout-summary");
  const message = document.getElementById("form-message");
  try {
    const cart = await api("/api/cart");
    if (!cart.items.length) { location.href = "/cart.html"; return; }
    summary.textContent = `Order total: ${money(cart.total)} · ${cart.items.reduce((n, item) => n + item.quantity, 0)} item(s)`;
  } catch (error) {
    if (error.status === 401) requireLogin(); else message.textContent = error.message;
    return;
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    message.textContent = "";
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const result = await api("/api/orders", { method: "POST", body: JSON.stringify(data) });
      document.querySelector("main").innerHTML = `<div class="success-panel"><div class="success-icon">✓</div><p class="eyebrow">ORDER CONFIRMED</p><h1>Thank you for your order!</h1><p class="muted">${escapeHTML(result.message)}</p><p>Order number: <strong>#${result.orderId}</strong></p><h2>${money(result.total)}</h2><a class="btn btn-primary" href="/orders.html">View my orders</a> <a class="btn btn-secondary" href="/">Continue shopping</a></div>`;
      await refreshCartCount();
    } catch (error) { message.textContent = error.message; button.disabled = false; }
  });
});
