const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const products = require('./routes/products');
const checkout = require('./routes/checkout');
const auth = require('./routes/auth');
const admin = require('./routes/admin');
const cart = require('./routes/cart');
const orders = require('./routes/orders');

const app = express();
app.use(cors({ origin: true }));
app.use(bodyParser.json({ limit: '10mb' }));

app.use('/api/products', products);
app.use('/api/checkout', checkout);
app.use('/api/auth', auth);
app.use('/api/admin', admin);
app.use('/api/cart', cart);
app.use('/api/orders', orders);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log('Backend listening on', port));
