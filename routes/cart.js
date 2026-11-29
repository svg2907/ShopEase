const router = require("express").Router();
const { db } = require("../database/db");
const { requireAuth } = require("../middleware/auth");
router.use(requireAuth);

function getCart(userId) {
  const items = db.prepare(`
    SELECT p.id AS product_id, p.name, p.price, p.image_url, c.quantity,
           ROUND(p.price * c.quantity, 2) AS subtotal
    FROM cart_items c JOIN products p ON p.id = c.product_id
    WHERE c.user_id = ? ORDER BY c.id DESC
  `).all(userId);
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, total: Number(total.toFixed(2)) };
}

router.get("/", (req, res) => res.json(getCart(req.user.id)));

router.post("/", (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);
  if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)
    return res.status(400).json({ error: "Choose a valid product and quantity (1–99)." });
  if (!db.prepare("SELECT id FROM products WHERE id = ?").get(productId))
    return res.status(404).json({ error: "Product not found." });

  const existing = db.prepare("SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?").get(req.user.id, productId);
  if (existing) {
    const nextQuantity = existing.quantity + quantity;
    if (nextQuantity > 99) return res.status(400).json({ error: "Maximum quantity per product is 99." });
    db.prepare("UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?").run(nextQuantity, req.user.id, productId);
  } else {
    db.prepare("INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)").run(req.user.id, productId, quantity);
  }
  res.json({ message: "Product added to cart.", ...getCart(req.user.id) });
});

router.patch("/:productId", (req, res) => {
  const productId = Number(req.params.productId);
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)
    return res.status(400).json({ error: "Quantity must be between 1 and 99." });
  const result = db.prepare("UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?")
    .run(quantity, req.user.id, productId);
  if (!result.changes) return res.status(404).json({ error: "Cart item not found." });
  res.json(getCart(req.user.id));
});

router.delete("/:productId", (req, res) => {
  const productId = Number(req.params.productId);
  db.prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?").run(req.user.id, productId);
  res.json({ message: "Item removed.", ...getCart(req.user.id) });
});

module.exports = router;
