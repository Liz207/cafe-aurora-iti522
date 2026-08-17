const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'postgres-service',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.get('/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/catalog', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar productos' });
  }
});

app.get('/api/catalog/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar producto' });
  }
});

app.post('/api/catalog', async (req, res) => {
  const { nombre, precio, stock, descripcion } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO products (nombre, precio, stock, descripcion) VALUES ($1, $2, $3, $4) RETURNING *',
      [nombre, precio, stock, descripcion]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

app.put('/api/catalog/:id', async (req, res) => {
  const { nombre, precio, stock, descripcion } = req.body;
  try {
    const result = await pool.query(
      'UPDATE products SET nombre=$1, precio=$2, stock=$3, descripcion=$4 WHERE id=$5 RETURNING *',
      [nombre, precio, stock, descripcion, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar producto' });
  }
});

app.delete('/api/catalog/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM products WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ message: 'Producto eliminado', producto: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Catalog API corriendo en puerto ${PORT}`));
