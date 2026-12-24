// backend/src/controllers/stripe.controller.js
// Stripe webhook: confirms orders after successful payment_intent.succeeded

const Stripe = require('stripe');
const { Order, TicketProduct, User } = require('../models');
const { emailQueue } = require('../jobs/queue');
const logger = require('../utils/logger');

// Created on first use: without a key the site still runs, only payments are off.
let client;
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set');
  client = client || new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
};

/**
 * POST /api/v1/stripe/webhook
 * Must be called with raw body (not JSON-parsed) — see app.js note below.
 */
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = getStripe().webhooks.constructEvent(
      req.rawBody, // raw Buffer — set in app.js with verify callback
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.warn(`Stripe webhook signature invalid: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const pi = event.data.object;
        // Find order by payment_intent_id
        const order = await Order.findOne({
          where: { payment_intent_id: pi.id },
          include: [
            { model: TicketProduct, as: 'ticketProduct' },
            { model: User, as: 'user' },
          ],
        });

        if (!order) {
          logger.warn(`Stripe webhook: order not found for PaymentIntent ${pi.id}`);
          break;
        }

        if (order.status !== 'paid') {
          await order.update({ status: 'paid' });
          logger.info(`Order ${order.id} confirmed via Stripe webhook`);

          await order.ticketProduct.increment('sold_count', { by: order.quantity });

          // Send ticket confirmation email
          try {
            await emailQueue.add({
              type: 'ticketConfirmation',
              to: order.user.email,
              data: {
                firstName: order.user.first_name,
                ticketName: order.ticketProduct.name,
                orderId: order.id,
                qrCode: order.qr_code,
                amount: `${(order.total_cents / 100).toFixed(2)} ${order.currency}`,
              },
            });
          } catch (emailErr) {
            logger.error(`Failed to send ticket email for order ${order.id}:`, emailErr);
            // Don't fail the webhook — email is non-critical
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const pi = event.data.object;
        await Order.update(
          { status: 'cancelled' },
          { where: { payment_intent_id: pi.id } }
        );
        logger.warn(`PaymentIntent ${pi.id} failed`);
        break;
      }

      case 'charge.refunded': {
        const charge = event.data.object;
        if (charge.payment_intent) {
          await Order.update(
            { status: 'refunded' },
            { where: { payment_intent_id: charge.payment_intent } }
          );
          logger.info(`Refund processed for PaymentIntent ${charge.payment_intent}`);
        }
        break;
      }

      default:
        // Ignore unhandled events
        break;
    }

    res.json({ received: true });
  } catch (err) {
    logger.error('Stripe webhook processing error:', err);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

/**
 * POST /api/v1/tickets/orders
 * Creates a Stripe PaymentIntent + Order row, returns clientSecret to frontend.
 * (This augments the existing tickets.controller.js createOrder method.)
 */
const createPaymentIntent = async (order, totalCents, currency = 'usd') => {
  const paymentIntent = await getStripe().paymentIntents.create({
    amount: totalCents,
    currency: currency.toLowerCase(),
    automatic_payment_methods: { enabled: true },
    metadata: { order_id: order.id },
  });

  await order.update({ payment_intent_id: paymentIntent.id });

  return paymentIntent.client_secret;
};

module.exports = { handleWebhook, createPaymentIntent };
