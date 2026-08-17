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

const ENC_KEY = process.env.ENCRYPTION_KEY;

app.get('/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/customers', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nombre, email, pgp_sym_decrypt(identidad_cifrada, $1) AS identidad
       FROM customers ORDER BY id`,
      [ENC_KEY]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar clientes' });
  }
});

app.get('/api/customers/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, nombre, email, pgp_sym_decrypt(identidad_cifrada, $1) AS identidad
       FROM customers WHERE id = $2`,
      [ENC_KEY, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar cliente' });
  }
});

app.post('/api/customers', async (req, res) => {
  const { nombre, email, identidad } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO customers (nombre, email, identidad_cifrada)
       VALUES ($1, $2, pgp_sym_encrypt($3, $4))
       RETURNING id, nombre, email`,
      [nombre, email, identidad, ENC_KEY]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear cliente' });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  const { nombre, email, identidad } = req.body;
  try {
    const result = await pool.query(
      `UPDATE customers SET nombre=$1, email=$2, identidad_cifrada=pgp_sym_encrypt($3, $4)
       WHERE id=$5 RETURNING id, nombre, email`,
      [nombre, email, identidad, ENC_KEY, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM customers WHERE id=$1 RETURNING id, nombre', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json({ message: 'Cliente eliminado', cliente: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Customers API corriendo en puerto ${PORT}`));
