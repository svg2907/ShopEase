const router = require("express").Router();
const { db } = require("../database/db");
const { requireAuth } = require("../middleware/auth");
router.use(requireAuth);

router.post("/", (req, res) => {
  const { shippingName, address, city, postalCode, phone } = req.body || {};
  const fields = [shippingName, address, city, postalCode, phone];
  const limits = [80, 200, 80, 20, 25];
  if (fields.some((v, i) => typeof v !== "string" || !v.trim() || v.trim().length > limits[i]))
    return res.status(400).json({ error: "Please complete all shipping fields using valid lengths." });
  if (!/^[0-9+\-\s()]{7,25}$/.test(phone.trim()))
    return res.status(400).json({ error: "Enter a valid phone number." });

  const cart = db.prepare(`
    SELECT p.id AS product_id, p.name, p.price, c.quantity
    FROM cart_items c JOIN products p ON p.id = c.product_id WHERE c.user_id = ?
  `).all(req.user.id);
  if (!cart.length) return res.status(400).json({ error: "Your cart is empty." });

  const total = Number(cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));
  const placeOrder = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO orders (user_id, total, shipping_name, address, city, postal_code, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, total, shippingName.trim(), address.trim(), city.trim(), postalCode.trim(), phone.trim());
    const orderId = Number(result.lastInsertRowid);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);
    cart.forEach(item => insertItem.run(orderId, item.product_id, item.name, item.price, item.quantity));
    db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.user.id);
    return orderId;
  });

  const orderId = placeOrder();
  res.status(201).json({ message: "Your order has been placed successfully!", orderId, total });
});

router.get("/", (req, res) => {
  const orders = db.prepare("SELECT id, total, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC").all(req.user.id);
  const itemQuery = db.prepare("SELECT product_name, unit_price, quantity FROM order_items WHERE order_id = ?");
  res.json({ orders: orders.map(order => ({ ...order, items: itemQuery.all(order.id) })) });
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const order = db.prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?").get(id, req.user.id);
  if (!order) return res.status(404).json({ error: "Order not found." });
  const items = db.prepare("SELECT product_name, unit_price, quantity FROM order_items WHERE order_id = ?").all(id);
  res.json({ order, items });
});

module.exports = router;
