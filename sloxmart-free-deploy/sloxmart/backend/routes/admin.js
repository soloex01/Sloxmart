const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret';

function requireAdmin(req, res, next){
  const auth = req.headers.authorization;
  if(!auth) return res.status(401).json({error:'No auth'});
  const token = auth.split(' ')[1];
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    if(!payload.is_admin) return res.status(403).json({error:'Not admin'});
    req.user = payload;
    next();
  }catch(e){ return res.status(401).json({error:'Invalid token'}) }
}

router.get('/products', requireAdmin, (req,res)=>{
  const rows = db.prepare('SELECT * FROM products').all();
  res.json(rows.map(r=>({...r,price:(r.price_cents/100).toFixed(2)})));
});

router.post('/products', requireAdmin, (req,res)=>{
  const { name, description, price, image, stock } = req.body;
  if(!name) return res.status(400).json({error:'name required'});
  const cents = Math.round((parseFloat(price)||0)*100);
  const info = db.prepare('INSERT INTO products (name,description,price_cents,image,stock) VALUES (?,?,?,?,?)').run(name,description,cents,image||'',stock||0);
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
  p.price = (p.price_cents/100).toFixed(2);
  res.json(p);
});

router.put('/products/:id', requireAdmin, (req,res)=>{
  const id = req.params.id;
  const { name, description, price, image, stock } = req.body;
  const cents = Math.round((parseFloat(price)||0)*100);
  db.prepare('UPDATE products SET name=?,description=?,price_cents=?,image=?,stock=? WHERE id=?').run(name,description,cents,image||'',stock||0,id);
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  p.price = (p.price_cents/100).toFixed(2);
  res.json(p);
});

router.delete('/products/:id', requireAdmin, (req,res)=>{
  const id = req.params.id;
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ success: true });
});

// Upload endpoint: accepts multipart/form-data with 'file' and uploads to S3 if configured.
router.post('/upload', requireAdmin, upload.single('file'), async (req, res) => {
  try{
    if(!req.file) return res.status(400).json({error:'No file'});
    const s3Bucket = process.env.S3_BUCKET;
    if(s3Bucket && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY){
      const s3 = new AWS.S3({ region: process.env.AWS_REGION || 'us-east-1' });
      const key = `products/${uuidv4()}-${req.file.originalname}`;
      await s3.putObject({
        Bucket: s3Bucket,
        Key: key,
        Body: req.file.buffer,
        ACL: 'public-read',
        ContentType: req.file.mimetype
      }).promise();
      const url = `https://${s3Bucket}.s3.amazonaws.com/${key}`;
      return res.json({ url });
    } else {
      // fallback: return data URL (useful for local dev). Convert buffer to base64 data URI.
      const base64 = req.file.buffer.toString('base64');
      const url = `data:${req.file.mimetype};base64,${base64}`;
      return res.json({ url, note: 'S3 not configured, returned data URL' });
    }
  }catch(e){
    console.error(e);
    res.status(500).json({error:'upload failed'});
  }
});

module.exports = router;
