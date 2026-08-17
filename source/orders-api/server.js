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

// GET todos los pedidos con sus items
app.get('/api/orders', async (req, res) => {
  try {
    const orders = await pool.query('SELECT * FROM orders ORDER BY id');
    const ordersWithItems = await Promise.all(
      orders.rows.map(async (order) => {
        const items = await pool.query(
          `SELECT oi.id, oi.id_catalog, p.nombre, oi.cantidad, oi.subtotal
           FROM order_items oi JOIN products p ON oi.id_catalog = p.id
           WHERE oi.id_order = $1`,
          [order.id]
        );
        return { ...order, items: items.rows };
      })
    );
    res.json(ordersWithItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar pedidos' });
  }
});

// GET un pedido por id
app.get('/api/orders/:id', async (req, res) => {
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (order.rows.length === 0) return res.status(404).json({ error: 'Pedido no encontrado' });
    const items = await pool.query(
      `SELECT oi.id, oi.id_catalog, p.nombre, oi.cantidad, oi.subtotal
       FROM order_items oi JOIN products p ON oi.id_catalog = p.id
       WHERE oi.id_order = $1`,
      [req.params.id]
    );
    res.json({ ...order.rows[0], items: items.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar pedido' });
  }
});

// POST crear pedido con lista de items { id_customer, items: [{ id_catalog, cantidad }] }
app.post('/api/orders', async (req, res) => {
  const { id_customer, items } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Debe incluir al menos un item' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let total = 0;
    const itemDetails = [];

    for (const item of items) {
      const productResult = await client.query('SELECT * FROM products WHERE id = $1', [item.id_catalog]);
      if (productResult.rows.length === 0) {
        throw new Error(`Producto con id ${item.id_catalog} no encontrado`);
      }
      const product = productResult.rows[0];
      const subtotal = parseFloat(product.precio) * item.cantidad;
      total += subtotal;
      itemDetails.push({ id_catalog: item.id_catalog, cantidad: item.cantidad, subtotal });
    }

    const orderResult = await client.query(
      'INSERT INTO orders (id_customer, total) VALUES ($1, $2) RETURNING *',
      [id_customer, total]
    );
    const order = orderResult.rows[0];

    for (const item of itemDetails) {
      await client.query(
        'INSERT INTO order_items (id_order, id_catalog, cantidad, subtotal) VALUES ($1, $2, $3, $4)',
        [order.id, item.id_catalog, item.cantidad, item.subtotal]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ...order, items: itemDetails });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(400).json({ error: err.message || 'Error al crear pedido' });
  } finally {
    client.release();
  }
});

// DELETE eliminar pedido
app.delete('/api/orders/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM orders WHERE id=$1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json({ message: 'Pedido eliminado', pedido: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar pedido' });
  }
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => console.log(`Orders API corriendo en puerto ${PORT}`));
