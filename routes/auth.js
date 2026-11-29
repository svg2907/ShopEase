const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { db } = require("../database/db");
const { requireAuth, cookieOptions } = require("../middleware/auth");

function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80)
    return res.status(400).json({ error: "Name must contain 2 to 80 characters." });
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150)
    return res.status(400).json({ error: "Enter a valid email address." });
  if (typeof password !== "string" || password.length < 8 || password.length > 100)
    return res.status(400).json({ error: "Password must be between 8 and 100 characters." });

  try {
    const hash = await bcrypt.hash(password, 12);
    const result = db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
      .run(name.trim(), email.trim().toLowerCase(), hash);
    const user = { id: Number(result.lastInsertRowid), email: email.trim().toLowerCase(), name: name.trim() };
    res.cookie("token", createToken(user), cookieOptions());
    res.status(201).json({ message: "Account created successfully.", user });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE")
      return res.status(409).json({ error: "An account with this email already exists." });
    throw error;
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string")
    return res.status(400).json({ error: "Email and password are required." });

  const user = db.prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?")
    .get(email.trim().toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return res.status(401).json({ error: "Invalid email or password." });

  res.cookie("token", createToken(user), cookieOptions());
  res.json({ message: "Login successful.", user: { id: user.id, name: user.name, email: user.email } });
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", { ...cookieOptions(), maxAge: undefined });
  res.json({ message: "Logged out successfully." });
});

router.get("/me", requireAuth, (req, res) => {
  const user = db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(req.user.id);
  if (!user) return res.status(401).json({ error: "User account not found." });
  res.json({ user });
});

module.exports = router;
