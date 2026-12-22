const express = require("express");
const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const appDir = __dirname;

app.use(express.json({ limit: "1mb" }));
app.use("/images", express.static(path.join(appDir, "images")));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false
});

const seedPath = path.join(appDir, "products.json");
let seedProducts = [];
try {
  if (fs.existsSync(seedPath)) seedProducts = JSON.parse(fs.readFileSync(seedPath, "utf8"));
} catch (error) {
  console.error("Could not read products.json:", error.message);
}
if (!Array.isArray(seedProducts) || !seedProducts.length) {
  seedProducts = [
    {id:1,name:"Bridal Necklace",category:"Necklace",price:12500},
    {id:2,name:"Lakshmi Gold Haram",category:"Necklace",price:18500},
    {id:3,name:"Kasu Mala",category:"Necklace",price:14500},
    {id:4,name:"Mango Necklace",category:"Necklace",price:11200},
    {id:5,name:"Ruby Necklace",category:"Necklace",price:9800},
    {id:6,name:"Pearl Necklace",category:"Necklace",price:8500}
  ];
}

function cleanProduct(product) {
  const image = product.image
    ? String(product.image).replace(/^https?:\/\/localhost(?::\d+)?/, "")
    : "";
  return {
    ...product,
    image: image || "",
    price: Number(product.price) || 0,
    weight: Number(product.weight) || 0,
    purity: product.purity || "22K"
  };
}

async function initializeDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing. Add your Neon connection string in the hosting environment.");
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS aarna_products (
      id INTEGER PRIMARY KEY,
      data JSONB NOT NULL
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS aarna_orders (
      id BIGSERIAL PRIMARY KEY,
      order_id TEXT UNIQUE NOT NULL,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const count = await pool.query("SELECT COUNT(*)::int AS count FROM aarna_products");
  if (count.rows[0].count === 0) {
    for (const raw of seedProducts) {
      const product = cleanProduct(raw);
      await pool.query(
        "INSERT INTO aarna_products (id, data) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING",
        [Number(product.id), JSON.stringify(product)]
      );
    }
    console.log("AARNA product catalogue copied into the database.");
  }
}

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_KEY;
  const supplied = req.get("x-admin-key");
  if (!expected) return res.status(503).json({ error: "Admin access is not configured." });
  if (!supplied || supplied !== expected) return res.status(401).json({ error: "Admin key is missing or incorrect." });
  next();
}
app.use("/api/admin", requireAdmin);

app.get("/", (req, res) => res.sendFile(path.join(appDir, "jewer.html")));
app.get("/my-orders.html", (req, res) => res.sendFile(path.join(appDir, "my-orders.html")));
app.get("/admin.html", (req, res) => res.sendFile(path.join(appDir, "admin.html")));

app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT data FROM aarna_products ORDER BY id");
    res.json(result.rows.map(row => row.data));
  } catch (error) {
    console.error(error);
    res.status(503).json({ error: "Product catalogue is temporarily unavailable." });
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT data FROM aarna_products WHERE id = $1", [Number(req.params.id)]);
    if (!result.rowCount) return res.status(404).json({ error: "Product not found" });
    res.json(result.rows[0].data);
  } catch (error) {
    res.status(503).json({ error: "Product is temporarily unavailable." });
  }
});

app.post("/api/cart", (req, res) => res.json({ message: "Cart request received" }));
app.post("/api/wishlist", (req, res) => res.json({ message: "Wishlist request received" }));

app.post("/api/orders", async (req, res) => {
  try {
    const nickname = String(req.body?.customer?.name || "").trim();
    const items = req.body?.items;
    if (!nickname || nickname.length > 30 || !Array.isArray(items) || items.length < 1 || items.length > 40) {
      return res.status(400).json({ error: "Enter a nickname and add products." });
    }
    const orderItems = [];
    for (const item of items) {
      const result = await pool.query("SELECT data FROM aarna_products WHERE id = $1", [Number(item.id)]);
      const product = result.rows[0]?.data;
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return res.status(400).json({ error: "Invalid product or quantity." });
      }
      orderItems.push({
        id: product.id, name: product.name, category: product.category,
        image: product.image, price: Number(product.price), weight: product.weight,
        purity: product.purity, quantity
      });
    }
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = {
      orderId: "AARNA-" + Date.now() + "-" + Math.floor(Math.random() * 900 + 100),
      customer: { name: nickname }, items: orderItems, total,
      status: "Test Order Received", payment: "TEST ONLY - NO PAYMENT",
      createdAt: new Date().toISOString()
    };
    await pool.query(
      "INSERT INTO aarna_orders (order_id, data) VALUES ($1, $2::jsonb)",
      [order.orderId, JSON.stringify(order)]
    );
    res.status(201).json({ message: "Test order saved.", order });
  } catch (error) {
    console.error("Order save failed:", error);
    res.status(503).json({ error: "Could not save the test order. Please try again later." });
  }
});

app.get("/api/admin/orders", async (req, res) => {
  try {
    const result = await pool.query("SELECT data FROM aarna_orders ORDER BY created_at DESC");
    res.json(result.rows.map(row => row.data));
  } catch (error) {
    res.status(503).json({ error: "Orders are temporarily unavailable." });
  }
});

app.get("/api/orders/track", async (req, res) => {
  const orderId = String(req.query.orderId || "").trim();
  if (!orderId || orderId.length > 60) return res.status(400).json({ message: "Enter your order ID." });
  try {
    const result = await pool.query("SELECT data FROM aarna_orders WHERE order_id = $1", [orderId]);
    if (!result.rowCount) return res.status(404).json({ message: "No test order found. Check the order ID." });
    res.json(result.rows[0].data);
  } catch (error) {
    res.status(503).json({ message: "Order tracking is temporarily unavailable." });
  }
});

// Photo uploads are disabled in this temporary free demo because the host's local
// filesystem can reset. Existing repository images remain available.
app.post("/api/admin/products/:id/photo", (req, res) => {
  res.status(503).json({ error: "Photo uploads are disabled on this temporary demo. Existing product photos are unchanged." });
});

app.post("/api/admin/products", async (req, res) => {
  const { name, category, price, weight, purity } = req.body || {};
  if (!name || !category || !Number.isFinite(Number(price)) || Number(price) <= 0) {
    return res.status(400).json({ error: "Enter valid product details" });
  }
  try {
    const result = await pool.query("SELECT COALESCE(MAX(id), 0)::int + 1 AS next_id FROM aarna_products");
    const product = cleanProduct({
      id: result.rows[0].next_id, name: String(name).trim(), category,
      price: Number(price), weight: Number(weight) || 0, purity: purity || "22K", image: ""
    });
    await pool.query("INSERT INTO aarna_products (id, data) VALUES ($1, $2::jsonb)", [product.id, JSON.stringify(product)]);
    res.status(201).json({ message: "Product added successfully", product });
  } catch (error) {
    res.status(503).json({ error: "Could not add product." });
  }
});

app.put("/api/admin/products/:id", async (req, res) => {
  const price = Number(req.body?.price);
  if (!Number.isFinite(price) || price <= 0) return res.status(400).json({ error: "Invalid price" });
  try {
    const result = await pool.query("SELECT data FROM aarna_products WHERE id = $1", [Number(req.params.id)]);
    if (!result.rowCount) return res.status(404).json({ error: "Product not found" });
    const product = { ...result.rows[0].data, price };
    await pool.query("UPDATE aarna_products SET data = $2::jsonb WHERE id = $1", [product.id, JSON.stringify(product)]);
    res.json({ message: "Product updated successfully", product });
  } catch (error) {
    res.status(503).json({ error: "Could not update product." });
  }
});

app.delete("/api/admin/products/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM aarna_products WHERE id = $1", [Number(req.params.id)]);
    if (!result.rowCount) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(503).json({ error: "Could not delete product." });
  }
});

app.get("/api/gold-rates", async (req, res) => {
  try {
    const response = await fetch("https://api.gold-api.com/price/XAU");
    if (!response.ok) throw new Error("Gold provider unavailable");
    const data = await response.json();
    const usdResponse = await fetch("https://open.er-api.com/v6/latest/USD");
    if (!usdResponse.ok) throw new Error("Exchange rate unavailable");
    const usdData = await usdResponse.json();
    const price24K = (data.price * usdData.rates.INR) / 31.1034768;
    res.json({
      currency: "INR", unit: "gram",
      rates: { "24K": Math.round(price24K), "22K": Math.round(price24K * 22 / 24), "18K": Math.round(price24K * 18 / 24) },
      updatedAt: new Date().toISOString(),
      note: "Indicative spot rate. Making charges, stones and taxes are extra."
    });
  } catch (error) {
    res.status(503).json({ error: "Live gold rate is temporarily unavailable" });
  }
});

initializeDatabase()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => console.log("AARNA demo server running on port " + PORT));
  })
  .catch(error => {
    console.error("AARNA startup failed:", error.message);
    process.exit(1);
  });
