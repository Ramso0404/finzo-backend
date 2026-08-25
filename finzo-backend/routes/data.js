const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

/* ================= MOVIMIENTOS ================= */

router.get('/movimientos', async (req, res) => {
  const result = await pool.query(
    'select * from movimientos where user_id = $1 order by fecha desc, created_at desc',
    [req.userId]
  );
  res.json(result.rows);
});

router.post('/movimientos', async (req, res) => {
  const { descripcion, tipo, categoria, monto, fecha } = req.body;
  if (!descripcion || !tipo || !categoria || !monto || !fecha) {
    return res.status(400).json({ error: 'Faltan datos del movimiento.' });
  }
  if (!['ingreso', 'gasto-fijo', 'gasto-variable'].includes(tipo)) {
    return res.status(400).json({ error: 'Tipo de movimiento inválido.' });
  }
  if (Number(monto) <= 0) {
    return res.status(400).json({ error: 'El monto debe ser mayor a 0.' });
  }
  const result = await pool.query(
    `insert into movimientos (user_id, descripcion, tipo, categoria, monto, fecha)
     values ($1,$2,$3,$4,$5,$6) returning *`,
    [req.userId, descripcion, tipo, categoria, monto, fecha]
  );
  res.status(201).json(result.rows[0]);
});

router.delete('/movimientos/:id', async (req, res) => {
  await pool.query('delete from movimientos where id = $1 and user_id = $2', [req.params.id, req.userId]);
  res.json({ ok: true });
});

/* ================= TARJETAS ================= */

router.get('/tarjetas', async (req, res) => {
  const result = await pool.query('select * from tarjetas where user_id = $1 order by created_at desc', [req.userId]);
  res.json(result.rows);
});

router.post('/tarjetas', async (req, res) => {
  const { banco, alias, ultimos, limite, saldo, dia_pago, aviso_dias } = req.body;
  if (!banco || !ultimos || !limite || !dia_pago) {
    return res.status(400).json({ error: 'Faltan datos de la tarjeta.' });
  }
  const result = await pool.query(
    `insert into tarjetas (user_id, banco, alias, ultimos, limite, saldo, dia_pago, aviso_dias)
     values ($1,$2,$3,$4,$5,$6,$7,$8) returning *`,
    [req.userId, banco, alias || '', ultimos, limite, saldo || 0, dia_pago, aviso_dias || 5]
  );
  res.status(201).json(result.rows[0]);
});

router.patch('/tarjetas/:id', async (req, res) => {
  const { saldo } = req.body;
  const result = await pool.query(
    'update tarjetas set saldo = $1 where id = $2 and user_id = $3 returning *',
    [saldo, req.params.id, req.userId]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'Tarjeta no encontrada.' });
  res.json(result.rows[0]);
});

router.delete('/tarjetas/:id', async (req, res) => {
  await pool.query('delete from tarjetas where id = $1 and user_id = $2', [req.params.id, req.userId]);
  res.json({ ok: true });
});

/* ================= METAS ================= */

router.get('/metas', async (req, res) => {
  const result = await pool.query('select * from metas where user_id = $1 order by created_at desc', [req.userId]);
  res.json(result.rows);
});

router.post('/metas', async (req, res) => {
  const { nombre, objetivo, actual } = req.body;
  if (!nombre || !objetivo) {
    return res.status(400).json({ error: 'Faltan datos de la meta.' });
  }
  const result = await pool.query(
    'insert into metas (user_id, nombre, objetivo, actual) values ($1,$2,$3,$4) returning *',
    [req.userId, nombre, objetivo, actual || 0]
  );
  res.status(201).json(result.rows[0]);
});

router.patch('/metas/:id', async (req, res) => {
  const { actual } = req.body;
  const result = await pool.query(
    'update metas set actual = $1 where id = $2 and user_id = $3 returning *',
    [actual, req.params.id, req.userId]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: 'Meta no encontrada.' });
  res.json(result.rows[0]);
});

router.delete('/metas/:id', async (req, res) => {
  await pool.query('delete from metas where id = $1 and user_id = $2', [req.params.id, req.userId]);
  res.json({ ok: true });
});

module.exports = router;
