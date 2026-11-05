/**
 * Contact Routes
 * Renders the shop contact details, WhatsApp quick connect, and Google Maps embed.
 */

const express = require('express');
const router = express.Router();

/**
 * GET /contact
 * Render contact information page
 */
router.get('/contact', (req, res) => {
  res.render('contact', {
    title: 'Contact Us | Guntur Flowers & Events',
    submitted: req.query.sent === 'true'
  });
});

/**
 * POST /contact
 * Handles quick callback inquiry (redirects with confirmation)
 */
router.post('/contact', (req, res) => {
  const { name, phone, eventType, message } = req.body;
  console.log(`[New Customer Inquiry] Name: ${name}, Phone: ${phone}, Event: ${eventType}, Message: ${message}`);
  // In real use, can send SMS or email; for catalog, acknowledge and redirect
  res.redirect('/contact?sent=true');
});

module.exports = router;
