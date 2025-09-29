const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM products').all();
  res.json(rows.map(r => ({...r, price: (r.price_cents/100).toFixed(2)})));
});

router.get('/:id', (req, res) => {
  const r = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!r) return res.status(404).json({error:'Not found'});
  r.price = (r.price_cents/100).toFixed(2);
  res.json(r);
});

module.exports = router;
