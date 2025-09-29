const express = require('express');
const router = express.Router();
const db = require('../db');
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET || 'sk_test_PLACEHOLDER');

// Create an order and optionally start checkout session
router.post('/', async (req, res) => {
  const { cart_token, items, create_checkout } = req.body;
  if(!items || !items.length) return res.status(400).json({error:'no items'});
  const total = items.reduce((s,i)=> s + (i.price_cents||0) * (i.quantity||1), 0);
  try{
    let stripe_session = null;
    if(create_checkout){
      const line_items = items.map(it => ({
        price_data: {
          currency: 'usd',
          product_data: { name: it.name },
          unit_amount: it.price_cents
        },
        quantity: it.quantity
      }));
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items,
        mode: 'payment',
        success_url: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/success?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/cancel'
      });
      stripe_session = session.id;
    }
    const info = db.prepare('INSERT INTO orders (cart_token,total_cents,stripe_session_id) VALUES (?,?,?)').run(cart_token||null, total, stripe_session);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(info.lastInsertRowid);
    res.json({ order, checkout_url: stripe_session ? ('https://checkout.stripe.com/pay/' + stripe_session) : null });
  }catch(e){
    console.error(e);
    res.status(500).json({error:'order error'});
  }
});

router.get('/:id', (req,res)=>{
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if(!order) return res.status(404).json({error:'not found'});
  res.json(order);
});

module.exports = router;
