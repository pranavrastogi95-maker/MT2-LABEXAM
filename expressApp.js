import express from "express";

const app = express();
const PORT = 4000;

app.use(express.json());

// Initial grocery store inventory (in-memory array for Part A)
const items = [
  {
    id: 1,
    name: "Basmati Rice",
    category: "Grains",
    unit: "1 kg",
    price: 120,
    stock: 50
  },
  {
    id: 2,
    name: "Toor Dal",
    category: "Pulses",
    unit: "1 kg",
    price: 160,
    stock: 5
  },
  {
    id: 3,
    name: "Butter",
    category: "Dairy",
    unit: "100 g",
    price: 56,
    stock: 30
  }
];

function isValidNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isNonNegativeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function findItemByIdParam(idParam) {
  const numericId = Number(idParam);
  if (!Number.isInteger(numericId)) {
    return { index: -1, item: null };
  }
  const index = items.findIndex((entry) => entry.id === numericId);
  return { index, item: index !== -1 ? items[index] : null };
}

// Q1. HTML responses
app.get("/", (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>FreshMart Neighbourhood Grocery Store</title>
</head>
<body>
  <h1>Welcome to FreshMart Neighbourhood Grocery Store</h1>
  <p>Your neighbourhood store for fresh groceries, grains, dairy, and daily staples.</p>
  <p><a href="/timings">Store Timings</a> | <a href="/items">View Items (JSON)</a></p>
</body>
</html>`);
});

app.get("/timings", (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Store Timings - FreshMart Neighbourhood Grocery Store</title>
</head>
<body>
  <h1>FreshMart Neighbourhood Grocery Store</h1>
  <h2>Opening Hours</h2>
  <ul>
    <li>Monday - Saturday: 7:00 AM - 10:00 PM</li>
    <li>Sunday: 8:00 AM - 9:00 PM</li>
  </ul>
  <p><a href="/">Back to Home</a></p>
</body>
</html>`);
});

// Q2. JSON responses
app.get("/items", (req, res) => {
  res.status(200).json(items);
});

// Defined before /items/:id so "low-stock" is not captured as an :id parameter
app.get("/items/low-stock", (req, res) => {
  const lowStockItems = items.filter((item) => item.stock < 10);
  res.status(200).json(lowStockItems);
});

app.get("/items/:id", (req, res) => {
  const { item } = findItemByIdParam(req.params.id);
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }
  return res.status(200).json(item);
});

// Q3. Add, update and delete items
app.post("/items", (req, res) => {
  const { id, name, category, unit, price, stock } = req.body ?? {};

  if (
    id === undefined ||
    id === null ||
    !isValidNonEmptyString(name) ||
    !isValidNonEmptyString(category) ||
    !isValidNonEmptyString(unit) ||
    price === undefined ||
    price === null ||
    stock === undefined ||
    stock === null
  ) {
    return res.status(400).json({ message: "All fields (id, name, category, unit, price, stock) are required" });
  }

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "id must be a positive integer" });
  }

  if (!isPositiveNumber(price)) {
    return res.status(400).json({ message: "price must be a positive number" });
  }

  if (!isNonNegativeNumber(stock)) {
    return res.status(400).json({ message: "stock must be a non-negative number" });
  }

  if (items.some((existing) => existing.id === id)) {
    return res.status(409).json({ message: `Item with id ${id} already exists` });
  }

  const newItem = {
    id,
    name: name.trim(),
    category: category.trim(),
    unit: unit.trim(),
    price,
    stock
  };

  items.push(newItem);
  return res.status(201).json({
    message: "Item added successfully",
    item: newItem
  });
});

app.put("/items/:id", (req, res) => {
  const { item } = findItemByIdParam(req.params.id);
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  const { name, category, unit, price, stock } = req.body ?? {};

  if (name !== undefined) {
    if (!isValidNonEmptyString(name)) {
      return res.status(400).json({ message: "name must be a non-empty string" });
    }
  }
  if (category !== undefined) {
    if (!isValidNonEmptyString(category)) {
      return res.status(400).json({ message: "category must be a non-empty string" });
    }
  }
  if (unit !== undefined) {
    if (!isValidNonEmptyString(unit)) {
      return res.status(400).json({ message: "unit must be a non-empty string" });
    }
  }
  if (price !== undefined && !isPositiveNumber(price)) {
    return res.status(400).json({ message: "price must be a positive number" });
  }
  if (stock !== undefined && !isNonNegativeNumber(stock)) {
    return res.status(400).json({ message: "stock must be a non-negative number" });
  }

  // Update allowed fields without changing id
  if (name !== undefined) item.name = name.trim();
  if (category !== undefined) item.category = category.trim();
  if (unit !== undefined) item.unit = unit.trim();
  if (price !== undefined) item.price = price;
  if (stock !== undefined) item.stock = stock;

  return res.status(200).json({
    message: "Item updated successfully",
    item
  });
});

app.delete("/items/:id", (req, res) => {
  const { index } = findItemByIdParam(req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: "Item not found" });
  }

  const [deletedItem] = items.splice(index, 1);
  return res.status(200).json({
    message: "Item deleted successfully",
    item: deletedItem
  });
});

// Q4. Unknown route handler and error-handling middleware
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
