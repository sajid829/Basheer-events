/**
 * Authentication Middleware
 * Manages access control for the private admin panel.
 * Uses fixed credentials from .env (no database user table required).
 * Customers can freely browse the catalog without any password or passcode.
 */

/**
 * Middleware: Protects Admin routes
 * Only allows users whose session has isAdmin = true.
 * Redirects to the private /admin-login URL (not visible on public site).
 */
function requireAdmin(req, res, next) {
  if (req.session && req.session.isAdmin) {
    return next();
  }
  // Store original URL so user can be redirected back after login
  req.session.returnTo = req.originalUrl;
  return res.redirect('/admin-login?alert=admin_required');
}

/**
 * Middleware: Catalog Access
 * Customers can browse the catalog completely freely.
 */
function requireCatalogAuth(req, res, next) {
  return next();
}

/**
 * Middleware: Exposes shop configuration & current path to all EJS templates
 */
function injectGlobals(req, res, next) {
  res.locals.isAdmin = Boolean(req.session && req.session.isAdmin);
  res.locals.currentPath = req.path;
  res.locals.shop = {
    name: process.env.SHOP_NAME || 'Guntur Flowers and Events',
    tagline: process.env.SHOP_TAGLINE || 'Handcrafted Garlands & Exquisite Event Decors',
    phone: process.env.SHOP_PHONE || '+91 738293 2929',
    whatsapp: process.env.SHOP_WHATSAPP || '+91 738293 2929',
    address: process.env.SHOP_ADDRESS || 'Raitu Market, NTR circle, Near Bus Stand, Thamma Ranga reddy nagar, Guntur, AP - 522001',
    mapsUrl: process.env.SHOP_MAPS_URL || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3829.5706859428756!2d80.4522744741747!3d16.29375928441871!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a4a75bc742833ef%3A0x64d050da5cd6de33!2sGUNTUR%20FLOWERS!5e0!3m2!1sen!2sin!4v1796896564616!5m2!1sen!2sin'
  };
  next();
}

module.exports = {
  requireAdmin,
  requireCatalogAuth,
  injectGlobals
};
