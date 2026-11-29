document.addEventListener("DOMContentLoaded", async () => {
  const root = document.getElementById("orders-list");
  try {
    const { orders } = await api("/api/orders");
    if (!orders.length) { root.innerHTML = '<div class="empty-state"><h2>No orders yet</h2><p class="muted">Your placed orders will appear here.</p><a class="btn btn-primary" href="/">Start shopping</a></div>'; return; }
    root.innerHTML = orders.map(order => `<article class="order-card"><div class="order-head"><div><h3>Order #${order.id}</h3><p class="muted">${new Date(order.created_at.replace(" ", "T") + "Z").toLocaleString()}</p></div><span class="status">${escapeHTML(order.status)}</span></div><div class="order-items">${order.items.map(item => `${escapeHTML(item.product_name)} × ${item.quantity} — ${money(item.unit_price * item.quantity)}`).join("<br>")}</div><div class="summary-row total"><span>Order total</span><span>${money(order.total)}</span></div></article>`).join("");
  } catch (error) {
    if (error.status === 401) requireLogin(); else root.textContent = error.message;
  }
});
