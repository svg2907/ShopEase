document.addEventListener("DOMContentLoaded", loadCart);
async function loadCart() {
  const root = document.getElementById("cart-content");
  try {
    const cart = await api("/api/cart");
    await refreshCartCount();
    if (!cart.items.length) {
      root.innerHTML = '<div class="empty-state"><h2>Your cart is empty</h2><p class="muted">Find something you'll love.</p><a class="btn btn-primary" href="/">Browse products</a></div>';
      return;
    }
    root.innerHTML = `<div class="cart-layout"><div class="cart-items">${cart.items.map(item => `
      <article class="cart-item"><img src="${escapeHTML(item.image_url)}" alt="${escapeHTML(item.name)}">
      <div><h3>${escapeHTML(item.name)}</h3><p>${money(item.price)} each</p>
      <div class="cart-actions"><label class="muted" for="qty-${item.product_id}">Qty</label><input id="qty-${item.product_id}" type="number" min="1" max="99" value="${item.quantity}" data-quantity="${item.product_id}"><button class="text-button" data-remove="${item.product_id}">Remove</button></div></div>
      <span class="price">${money(item.subtotal)}</span></article>`).join("")}</div>
      <aside class="summary-card"><h2>Order summary</h2><div class="summary-row"><span>Subtotal</span><span>${money(cart.total)}</span></div><div class="summary-row"><span>Shipping</span><span>Free</span></div><div class="summary-row total"><span>Total</span><span>${money(cart.total)}</span></div><a class="btn btn-primary btn-full" href="/checkout.html">Continue to checkout</a></aside></div>`;
    root.querySelectorAll("[data-quantity]").forEach(input => input.addEventListener("change", async () => {
      const quantity = Number(input.value);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) { toast("Quantity must be between 1 and 99.", true); return loadCart(); }
      try { await api("/api/cart/" + input.dataset.quantity, { method: "PATCH", body: JSON.stringify({ quantity }) }); loadCart(); }
      catch (error) { toast(error.message, true); }
    }));
    root.querySelectorAll("[data-remove]").forEach(button => button.addEventListener("click", async () => {
      try { await api("/api/cart/" + button.dataset.remove, { method: "DELETE" }); toast("Item removed."); loadCart(); }
      catch (error) { toast(error.message, true); }
    }));
  } catch (error) {
    if (error.status === 401) requireLogin(); else root.textContent = error.message;
  }
}
