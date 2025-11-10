import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const prisma = new PrismaClient();
const app = express();

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.post("/webhook", async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Only handle certain event types
  const relevantTypes = [
    "payment_intent.succeeded",
    "charge.refunded",
    "invoice.payment_failed",
    "payout.paid",
  ];

  if (relevantTypes.includes(event.type)) {
    const data = event.data.object;
    await prisma.transaction.upsert({
      where: { id: data.id },
      update: {},
      create: {
        id: data.id,
        created: new Date(data.created * 1000),
        amount: data.amount,
        currency: data.currency,
        fee: data.fee || 0,
        status: data.status,
        customerId: data.customer || "unknown",
        metadata: data.metadata || {},
      },
    });
  }

  res.json({ received: true });
});

app.listen(3000, () => console.log("Stripe webhook listening on port 3000"));