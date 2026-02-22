import express from "express";
import pkg from "pg";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();
const { Pool } = pkg;

const app = express();
app.use(express.json());
app.use(cors());

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: process.env.POSTGRES_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

app.get("/", (_, res) => {
  res.send("Write Service Running");
});

// CREATE PRODUCT
app.post("/api/products", async (req, res) => {
  try {
    const { name, price, category, stock } = req.body;

    const result = await pool.query(
      `INSERT INTO products(name, price, category, stock)
       VALUES($1,$2,$3,$4)
       RETURNING *`,
      [name, price, category, stock]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error creating product" });
  }
});

// UPDATE PRODUCT
app.put("/api/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category, stock } = req.body;

    const result = await pool.query(
      `UPDATE products
       SET name=$1, price=$2, category=$3, stock=$4, updated_at=NOW()
       WHERE id=$5
       RETURNING *`,
      [name, price, category, stock, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Update failed" });
  }
});

// SOFT DELETE PRODUCT
app.delete("/api/products/:id", async (req, res) => {
  try {
    await pool.query(
      `UPDATE products SET deleted_at=NOW() WHERE id=$1`,
      [req.params.id]
    );

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "Delete failed" });
  }
});

app.listen(8080, () => console.log("Write service running on port 8080"));