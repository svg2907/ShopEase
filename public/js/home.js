document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("product-grid");
  try {
    const { products } = await api("/api/products");
    grid.innerHTML = products.map(product => `
      <article class="product-card">
        <a href="/product.html?id=${product.id}"><img src="${escapeHTML(product.image_url)}" alt="${escapeHTML(product.name)}" loading="lazy"></a>
        <div class="product-info"><span class="category">${escapeHTML(product.category)}</span>
          <h3>${escapeHTML(product.name)}</h3>
          <div class="product-bottom"><span class="price">${money(product.price)}</span><a class="small-link" href="/product.html?id=${product.id}">View details →</a></div>
        </div>
      </article>`).join("");
  } catch (error) { grid.textContent = error.message; }
});
