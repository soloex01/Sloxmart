const express = require('express');
const router = express.Router();
const db = require('../db');

// Save or update cart by token
router.post('/save', (req, res) => {
  const { token, items } = req.body;
  if(!token) return res.status(400).json({error:'token required'});
  const items_json = JSON.stringify(items || []);
  const exists = db.prepare('SELECT token FROM carts WHERE token = ?').get(token);
  if(exists){
    db.prepare('UPDATE carts SET items_json=?, updated_at=CURRENT_TIMESTAMP WHERE token = ?').run(items_json, token);
  } else {
    db.prepare('INSERT INTO carts (token, items_json) VALUES (?,?)').run(token, items_json);
  }
  res.json({ success: true });
});

router.get('/:token', (req,res)=>{
  const token = req.params.token;
  const row = db.prepare('SELECT * FROM carts WHERE token = ?').get(token);
  if(!row) return res.json({ items: [] });
  res.json({ items: JSON.parse(row.items_json || '[]'), updated_at: row.updated_at });
});

module.exports = router;
