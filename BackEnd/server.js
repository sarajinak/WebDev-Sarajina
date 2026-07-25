const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const pool = require("./database/db");
const userRoute = require("./route/userRoute");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", userRoute);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

app.get("/", (req, res) => {
  console.log("Server is running");
  res.send("The backend is running");
});

app.get("/db-config", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM students");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query(
      "SELECT id, email, password, role FROM users WHERE email = $1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "User not found" });
    }

    const user = result.rows[0];
    res.status(200).json({
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        role: user.role || "user",
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error during login" });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/products", upload.single("image"), async (req, res) => {
  try {
    const { name, price, category } = req.body;
    const imageFilename = req.file ? req.file.filename : null;

    if (!name || !price || !imageFilename) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const result = await pool.query(
      "INSERT INTO products (name, price, category, image) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, Number(price), category, imageFilename]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error saving product:", error);
    res.status(500).json({ message: "Failed to save product" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const getQuery = "SELECT image FROM products WHERE id = $1";
    const result = await pool.query(getQuery, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const imageName = result.rows[0].image;
    await pool.query("DELETE FROM products WHERE id = $1", [id]);
    if (imageName && !imageName.startsWith("http")) {
      const filePath = path.join(__dirname, "uploads", imageName);
      fs.unlink(filePath, (err) => {
        if (err) console.error("Could not delete file:", err);
      });
    }
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({ error: err.message });
  }
});

let announcementMessage = "";

app.get("/api/announcement", (req, res) => {
  res.json({ message: announcementMessage });
});

app.post("/api/announcement", (req, res) => {
  const { message } = req.body;
  if (typeof message === "string") {
    announcementMessage = message;
    return res.json({ message: "Updated successfully", announcementMessage });
  }
  res.status(400).json({ error: "Invalid message format" });
});

app.get("/api/orders", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM orders ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching orders:", err);
    res.status(500).json({ message: "Server error fetching orders" });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { tableNumber, customer, items, total, description } = req.body;

    const result = await pool.query(
      `INSERT INTO orders (table_number, customer, items, total, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [tableNumber || "N/A", customer || "Guest User", items || "No items", total || 0, description || ""]
    );

    res.status(201).json({ message: "Order placed successfully!", order: result.rows[0] });
  } catch (err) {
    console.error("Error placing order:", err);
    res.status(500).json({ message: "Server error placing order" });
  }
});

app.delete("/api/orders/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM orders WHERE id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ message: "Order deleted successfully" });
  } catch (error) {
    console.error("Error deleting order:", error);
    res.status(500).json({ message: "Error deleting order" });
  }
});
const PORT = process.env.PORT || 8000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;