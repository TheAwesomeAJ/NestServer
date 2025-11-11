// Handles Stripe webhook events and inserts into DB1
const express = require('express');
const bodyParser = require('body-parser');
const Stripe = require('stripe');
const config = require('../config/config');
const { Transaction } = require('./db');

const stripe = Stripe(config.STRIPE_SECRET);
const app = express();

// Use raw body parser only for /webhook
app.post('/webhook', bodyParser.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, config.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Only handle relevant events
  const relevantEvents = [
    'payment_intent.succeeded',
    'charge.refunded',
    'invoice.payment_failed',
    'payout.paid',
  ];
  if (relevantEvents.includes(event.type)) {
    const data = event.data.object;
    await Transaction.upsert({
      id: data.id,
      created: new Date(data.created * 1000),
      amount: data.amount,
      currency: data.currency,
      fee: data.fee || 0,
      status: data.status || event.type,
      customer_id: data.customer || null,
      metadata: data.metadata || {},
    });
  }
  res.status(200).send('OK');
});

// Other routes can use bodyParser.json() if needed

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Stripe webhook server running on port ${PORT}`);
});