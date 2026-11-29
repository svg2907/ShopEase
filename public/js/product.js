document.addEventListener("DOMContentLoaded", async () => {
  const target = document.getElementById("product-detail");
  const id = new URLSearchParams(location.search).get("id");
  if (!id || !/^\d+$/.test(id)) { target.textContent = "Product not found."; return; }
  try {
    const { product } = await api("/api/products/" + id);
    document.title = product.name + " | ShopEase";
    target.innerHTML = `<div class="detail-layout">
      <img class="detail-image" src="${escapeHTML(product.image_url)}" alt="${escapeHTML(product.name)}">
      <div class="detail-copy"><span class="category">${escapeHTML(product.category)}</span><h1>${escapeHTML(product.name)}</h1>
      <div class="price">${money(product.price)}</div><p>${escapeHTML(product.description)}</p>
      <button id="add-button" class="btn btn-primary" type="button">Add to cart</button>
      <p class="muted">Secure checkout · Easy ordering</p></div></div>`;
    document.getElementById("add-button").addEventListener("click", async () => {
      try {
        await api("/api/cart", { method: "POST", body: JSON.stringify({ productId: product.id, quantity: 1 }) });
        await refreshCartCount(); toast("Added to your cart.");
      } catch (error) {
        if (error.status === 401) requireLogin(); else toast(error.message, true);
      }
    });
  } catch (error) { target.textContent = error.message; }
});
