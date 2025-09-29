const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET || 'sk_test_PLACEHOLDER');

router.post('/create-session', async (req, res) => {
  const { items } = req.body;
  if (!items || !items.length) return res.status(400).json({error:'No items'});

  const line_items = items.map(it => ({
    price_data: {
      currency: 'usd',
      product_data: { name: it.name },
      unit_amount: it.price_cents
    },
    quantity: it.quantity
  }));

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/success?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: (process.env.FRONTEND_URL || 'http://localhost:5173') + '/cancel'
    });
    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'stripe error' });
  }
});

module.exports = router;
