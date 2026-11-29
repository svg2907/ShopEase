const router = require("express").Router();
const { db } = require("../database/db");

router.get("/", (req, res) => {
  const products = db.prepare("SELECT id, name, description, price, image_url, category FROM products ORDER BY id").all();
  res.json({ products });
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid product ID." });
  const product = db.prepare("SELECT id, name, description, price, image_url, category FROM products WHERE id = ?").get(id);
  if (!product) return res.status(404).json({ error: "Product not found." });
  res.json({ product });
});

module.exports = router;
