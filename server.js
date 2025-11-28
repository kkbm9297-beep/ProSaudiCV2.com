// server.js - example Node/Express for payment integration (replace keys and secure properly)
// Run: npm init -y && npm install express stripe body-parser cors
const express = require('express');
const app = express();
const cors = require('cors');
app.use(cors());
app.use(express.json());

// *** Replace with your real Stripe secret key ***
const STRIPE_SECRET_KEY = 'sk_test_REPLACE_ME';

app.post('/create-checkout-session', async (req, res) => {
  const stripe = require('stripe')(STRIPE_SECRET_KEY);
  const { price, successUrl, cancelUrl } = req.body;
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [{ price_data: { currency: 'usd', product_data: { name: 'ProSaudiCV PDF' }, unit_amount: Math.round((price||5)*100) }, quantity: 1 }],
      success_url: successUrl || 'http://localhost:3000/success',
      cancel_url: cancelUrl || 'http://localhost:3000/cancel'
    });
    res.json({ id: session.id, url: session.url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, ()=> console.log('Payment example server running on http://localhost:3000'));
