const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({error:'Missing'});
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if(!user) return res.status(401).json({error:'Invalid credentials'});
  const ok = bcrypt.compareSync(password, user.password_hash);
  if(!ok) return res.status(401).json({error:'Invalid credentials'});
  const token = jwt.sign({ id: user.id, email: user.email, is_admin: !!user.is_admin }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, email: user.email, is_admin: !!user.is_admin });
});

module.exports = router;
