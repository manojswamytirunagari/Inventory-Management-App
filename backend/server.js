require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { body, validationResult } = require("express-validator");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// File upload setup
const upload = multer({ dest: "uploads/" });

// PostgreSQL pool setup using environment variables
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  ssl: { rejectUnauthorized: false }, // required for Render
});

// Test DB connection
pool
  .connect()
  .then((client) => {
    console.log("✅ Connected to PostgreSQL");
    client.release();
  })
  .catch((err) => console.error(" PostgreSQL connection error:", err));

// ------------------
// Initialize tables if not exist
// ------------------
async function initTables() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        unit TEXT,
        category TEXT,
        brand TEXT,
        stock INTEGER NOT NULL,
        status TEXT,
        image TEXT
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS inventory_history (
        id SERIAL PRIMARY KEY,
        product_id INTEGER REFERENCES products(id),
        old_quantity INTEGER,
        new_quantity INTEGER,
        change_date TIMESTAMP DEFAULT NOW(),
        user_info TEXT
      )
    `);

    console.log(" Tables checked/created successfully");
  } catch (err) {
    console.error(" Error creating tables:", err);
  }
}
initTables();

// ------------------
// Routes
// ------------------
app.get("/", (req, res) => {
  res.json({ message: "Inventory Management Backend Running" });
});

// Get all products
app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Add new product
app.post(
  "/api/products",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("stock").isInt({ min: 0 }).withMessage("Stock must be a number"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, unit, category, brand, stock, status, image } = req.body;

    try {
      const dup = await pool.query("SELECT * FROM products WHERE name=$1", [name]);
      if (dup.rows.length)
        return res.status(400).json({ error: "Product name already exists" });

      const result = await pool.query(
        "INSERT INTO products (name, unit, category, brand, stock, status, image) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id",
        [name, unit, category, brand, stock, status, image]
      );

      res.json({ message: "Product added successfully", id: result.rows[0].id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Database error" });
    }
  }
);

// Update product
app.put("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const { name, unit, category, brand, stock, status, image } = req.body;

  try {
    const dup = await pool.query("SELECT * FROM products WHERE name=$1 AND id<>$2", [name, id]);
    if (dup.rows.length)
      return res.status(400).json({ error: "Product name already exists" });

    const oldRes = await pool.query("SELECT stock FROM products WHERE id=$1", [id]);
    const oldStock = oldRes.rows[0] ? oldRes.rows[0].stock : 0;

    await pool.query(
      "UPDATE products SET name=$1, unit=$2, category=$3, brand=$4, stock=$5, status=$6, image=$7 WHERE id=$8",
      [name, unit, category, brand, stock, status, image, id]
    );

    if (oldStock !== stock) {
      await pool.query(
        "INSERT INTO inventory_history (product_id, old_quantity, new_quantity, change_date) VALUES ($1,$2,$3,NOW())",
        [id, oldStock, stock]
      );
    }

    res.json({ message: "Product updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Delete product
app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM products WHERE id=$1", [id]);
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get inventory history
app.get("/api/products/:id/history", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "SELECT * FROM inventory_history WHERE product_id=$1 ORDER BY change_date DESC",
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// ------------------
// Start server
// ------------------
app.listen(PORT, () => console.log(` Server running on port ${PORT}`));
