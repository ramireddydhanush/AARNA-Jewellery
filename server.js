
const express = require("express");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Basic setup
app.use(cors());
app.use(express.json());
app.use("/images", express.static(path.join(__dirname, "images")));

// Make sure images folder exists
const imagesFolder = path.join(__dirname, "images");

if (!fs.existsSync(imagesFolder)) {
  fs.mkdirSync(imagesFolder, { recursive: true });
}

// Photo upload setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesFolder);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(
      /[^a-zA-Z0-9.-]/g, "_"
    );
    cb(null, Date.now() + "-" + safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];
    cb(null, allowed.includes(file.mimetype));
  }
});

// Category images
const images = {
  Necklace: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600",
  Earrings: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600",
  Bangles: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600",
  Rings: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600",
  Temple: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=600",
  Bridal: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600"
};

// Original 40 AARNA products
const defaultProducts = [
  {id:1,name:"Bridal Necklace",category:"Necklace",price:12500},
  {id:2,name:"Lakshmi Gold Haram",category:"Necklace",price:18500},
  {id:3,name:"Kasu Mala",category:"Necklace",price:14500},
  {id:4,name:"Mango Necklace",category:"Necklace",price:11200},
  {id:5,name:"Ruby Necklace",category:"Necklace",price:9800},
  {id:6,name:"Pearl Necklace",category:"Necklace",price:8500},
  {id:7,name:"Gold Choker",category:"Necklace",price:13500},
  {id:8,name:"Temple Necklace",category:"Necklace",price:16500},
  {id:9,name:"Gold Jhumkas",category:"Earrings",price:4200},
  {id:10,name:"Chandbali Earrings",category:"Earrings",price:5500},
  {id:11,name:"Peacock Earrings",category:"Earrings",price:3900},
  {id:12,name:"Temple Earrings",category:"Earrings",price:4800},
  {id:13,name:"Ruby Earrings",category:"Earrings",price:3500},
  {id:14,name:"Hanging Earrings",category:"Earrings",price:5200},
  {id:15,name:"Gold Bangles",category:"Bangles",price:8500},
  {id:16,name:"Antique Bangles",category:"Bangles",price:6900},
  {id:17,name:"Temple Bangles",category:"Bangles",price:9200},
  {id:18,name:"Ruby Bangles",category:"Bangles",price:7500},
  {id:19,name:"Gold Kada",category:"Bangles",price:10500},
  {id:20,name:"Kundan Bangles",category:"Bangles",price:8800},
  {id:21,name:"Bridal Gold Ring",category:"Rings",price:3200},
  {id:22,name:"Ruby Ring",category:"Rings",price:2800},
  {id:23,name:"Peacock Ring",category:"Rings",price:4100},
  {id:24,name:"Temple Ring",category:"Rings",price:3600},
  {id:25,name:"Lakshmi Pendant",category:"Temple",price:6500},
  {id:26,name:"Temple Haram",category:"Temple",price:17500},
  {id:27,name:"Temple Jhumka",category:"Temple",price:7200},
  {id:28,name:"Temple Choker",category:"Temple",price:12000},
  {id:29,name:"Bridal Vaddanam",category:"Bridal",price:22000},
  {id:30,name:"Maang Tikka",category:"Bridal",price:4500},
  {id:31,name:"Nethi Chutti",category:"Bridal",price:5200},
  {id:32,name:"Jada Billalu",category:"Bridal",price:6800},
  {id:33,name:"Gold Vanki",category:"Bridal",price:7800},
  {id:34,name:"Nose Ring",category:"Bridal",price:2200},
  {id:35,name:"Gold Anklets",category:"Bridal",price:3900},
  {id:36,name:"Hathphool",category:"Bridal",price:5800},
  {id:37,name:"Gold Waist Belt",category:"Bridal",price:14500},
  {id:38,name:"Gold Chain",category:"Bridal",price:8200},
  {id:39,name:"Pearl Jewellery Set",category:"Bridal",price:11000},
  {id:40,name:"Bridal Jewellery Set",category:"Bridal",price:25000}
];

// Permanent product storage
const productsFile = path.join(__dirname, "products.json");

let products;

if (fs.existsSync(productsFile)) {
  try {
    products = JSON.parse(
      fs.readFileSync(productsFile, "utf8")
    );
  } catch (error) {
    console.error("Could not read products.json:", error);
    products = defaultProducts;
  }
} else {
  products = defaultProducts;
}

products = products.map(product => ({
  ...product,
  image: product.image ||
    (product.id === 1
      ? `http://localhost:${PORT}/images/bridal-necklace.png`
      : images[product.category]),
  weight: Number(product.weight) || 0,
  purity: product.purity || "22K"
}));

function saveProducts() {
  fs.writeFileSync(
    productsFile,
    JSON.stringify(products, null, 2)
  );
}

saveProducts();

// =================================
// AARNA DEMO ORDER STORAGE
// =================================

const ordersFile = path.join(__dirname, "orders.json");

let orders = [];

if (fs.existsSync(ordersFile)) {
  try {
    orders = JSON.parse(
      fs.readFileSync(ordersFile, "utf8")
    );

    if (!Array.isArray(orders)) {
      orders = [];
    }
  } catch (error) {
    console.error("Could not read orders.json:", error);
    orders = [];
  }
}

function saveOrders() {
  fs.writeFileSync(
    ordersFile,
    JSON.stringify(orders, null, 2)
  );
}

// Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "jewer.html"));
});
app.get("/my-orders.html", (req, res) => {
  res.sendFile(path.join(__dirname, "my-orders.html"));
});
app.get("/admin.html", (req, res) => {
  res.sendFile(path.join(__dirname, "admin.html"));
});

// Get all products
app.get("/api/products", (req, res) => {
  res.json(products);
});

// Get one product
app.get("/api/products/:id", (req, res) => {
  const product = products.find(
    p => p.id === Number(req.params.id)
  );

  if (!product) {
    return res.status(404).json({
      error: "Product not found"
    });
  }

  res.json(product);
});

// Cart
app.post("/api/cart", (req, res) => {
  res.json({
    message: "Cart request received",
    product: req.body
  });
});

// Wishlist
app.post("/api/wishlist", (req, res) => {
  res.json({
    message: "Wishlist request received",
    product: req.body
  });
});

// =================================
// PLACE DEMO ORDER
// =================================

app.post("/api/orders", (req, res) => {
  const { customer, items } = req.body;

  if (
    !customer ||
    typeof customer.name !== "string" ||
    !customer.name.trim() ||
    typeof customer.mobile !== "string" ||
    !customer.mobile.trim() ||
    typeof customer.address !== "string" ||
    !customer.address.trim() ||
    !Array.isArray(items) ||
    items.length === 0
  ) {
    return res.status(400).json({
      error: "Please enter customer and order details."
    });
  }

  if (
    customer.name.length > 100 ||
    customer.mobile.length > 30 ||
    customer.address.length > 500 ||
    items.length > 40
  ) {
    return res.status(400).json({
      error: "Order details are too long."
    });
  }

  const orderItems = [];

  for (const item of items) {
    const product = products.find(
      p => p.id === Number(item.id)
    );

    const quantity = Number(item.quantity);

    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    ) {
      return res.status(400).json({
        error: "Invalid product or quantity."
      });
    }

    orderItems.push({
      id: product.id,
      name: product.name,
      category: product.category,
      image: product.image,
      price: product.price,
      weight: product.weight,
      purity: product.purity,
      quantity
    });
  }

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const order = {
    orderId: "AARNA" + Date.now(),
    customer: {
      name: customer.name.trim(),
      mobile: customer.mobile.trim(),
      address: customer.address.trim()
    },
    items: orderItems,
    total,
    status: "Demo Order Received",
    payment: "Demo Only - Not Paid",
    createdAt: new Date().toISOString()
  };

  orders.unshift(order);
  saveOrders();

  res.status(201).json({
    message: "Demo order received successfully.",
    order
  });
});

// Get all orders for admin dashboard
app.get("/api/admin/orders", (req, res) => {
  res.json(orders);
});

app.get("/api/orders/track", (req, res) => {
  const mobile = String(req.query.mobile || "").replace(/\D/g, "");

  if (!/^\d{10}$/.test(mobile)) {
    return res.status(400).json({
      message: "Enter a valid 10-digit mobile number."
    });
  }

  const customerOrders = orders.filter(item =>
    String(item.customer.mobile).replace(/\D/g, "") === mobile
  );

  if (!customerOrders.length) {
    return res.status(404).json({
      message: "No orders found for this mobile number."
    });
  }

  res.json(customerOrders);
});
// Upload or change product photo
app.post("/api/admin/products/:id/photo", (req, res) => {
  upload.single("photo")(req, res, err => {
    if (err) {
      return res.status(400).json({
        error: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        error: "Please select a valid image."
      });
    }

    const product = products.find(
      p => p.id === Number(req.params.id)
    );

    if (!product) {
      return res.status(404).json({
        error: "Product not found"
      });
    }

    product.image =
      `http://localhost:${PORT}/images/${req.file.filename}`;

    saveProducts();

    res.json({
      message: "Photo uploaded successfully",
      product
    });
  });
});

// Add new product
app.post("/api/admin/products", (req, res) => {
  const { name, category, price, weight, purity } = req.body;

  if (
    !name ||
    !category ||
    !Number.isFinite(Number(price)) ||
    Number(price) <= 0
  ) {
    return res.status(400).json({
      error: "Enter valid product details"
    });
  }

  const newProduct = {
    id: Math.max(0, ...products.map(p => p.id)) + 1,
    name: String(name).trim(),
    category,
    price: Number(price),
    weight: Number(weight) || 0,
    purity: purity || "22K",
    image: images[category] || ""
  };

  products.push(newProduct);
  saveProducts();

  res.status(201).json({
    message: "Product added successfully",
    product: newProduct
  });
});

// Edit product price
app.put("/api/admin/products/:id", (req, res) => {
  const product = products.find(
    p => p.id === Number(req.params.id)
  );

  if (!product) {
    return res.status(404).json({
      error: "Product not found"
    });
  }

  const price = Number(req.body.price);

  if (!Number.isFinite(price) || price <= 0) {
    return res.status(400).json({
      error: "Invalid price"
    });
  }

  product.price = price;
  saveProducts();

  res.json({
    message: "Product updated successfully",
    product
  });
});

// Delete product
app.delete("/api/admin/products/:id", (req, res) => {
  const index = products.findIndex(
    p => p.id === Number(req.params.id)
  );

  if (index === -1) {
    return res.status(404).json({
      error: "Product not found"
    });
  }

  products.splice(index, 1);
  saveProducts();

  res.json({
    message: "Product deleted successfully"
  });
});

// Live indicative gold rates
app.get("/api/gold-rates", async (req, res) => {
  try {
    const response = await fetch(
      "https://api.gold-api.com/price/XAU"
    );

    if (!response.ok) {
      throw new Error("Gold provider unavailable");
    }

    const data = await response.json();

    const usdResponse = await fetch(
      "https://open.er-api.com/v6/latest/USD"
    );

    if (!usdResponse.ok) {
      throw new Error("Exchange rate unavailable");
    }

    const usdData = await usdResponse.json();
    const usdToInr = usdData.rates.INR;

    const price24K =
      (data.price * usdToInr) / 31.1034768;

    res.json({
      currency: "INR",
      unit: "gram",
      rates: {
        "24K": Math.round(price24K),
        "22K": Math.round(price24K * 22 / 24),
        "18K": Math.round(price24K * 18 / 24)
      },
      updatedAt: new Date().toISOString(),
      note: "Indicative spot rate. Making charges, stones and taxes are extra."
    });

  } catch (error) {
    res.status(503).json({
      error: "Live gold rate is temporarily unavailable"
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(
    `AARNA Jewellery server running on port ${PORT}`
  );
});
