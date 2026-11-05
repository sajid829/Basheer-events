/**
 * Authentication & Welcome Routes
 * - Welcome screen: Simple, elegant landing with "Enter Collection" button (no passwords)
 * - Admin login: Private URL (/admin-login) not linked on public site
 */

const express = require('express');
const router = express.Router();

/**
 * GET /welcome
 * Simple Welcome Screen: shop name, tagline, and "Enter Collection" button
 */
router.get('/welcome', (req, res) => {
  res.render('welcome', {
    title: 'Welcome | Guntur Flowers & Events'
  });
});

/**
 * GET /login
 * Redirects visitors to the clean welcome screen
 */
router.get('/login', (req, res) => {
  res.redirect('/welcome');
});

/**
 * GET /admin-login
 * Private Admin Login Portal (Not linked anywhere on the public website)
 */
router.get('/admin-login', (req, res) => {
  if (req.session && req.session.isAdmin) {
    return res.redirect('/admin');
  }

  const alert = req.query.alert || '';
  let notice = null;

  if (alert === 'admin_required') {
    notice = { type: 'info', text: 'Admin authentication required.' };
  } else if (alert === 'logged_out') {
    notice = { type: 'success', text: 'You have been logged out of the admin panel.' };
  }

  res.render('admin/login', {
    title: 'Admin Sign In | Guntur Flowers',
    notice
  });
});

/**
 * POST /admin-login
 * Authenticates administrator using fixed credentials from .env
 */
router.post('/admin-login', (req, res) => {
  const { username, password } = req.body;

  const envAdminUser = (process.env.ADMIN_USERNAME || '').trim();
  const envAdminPass = (process.env.ADMIN_PASSWORD || '').trim();

  // No default password: if .env is missing the values, admin login stays disabled
  if (!envAdminUser || !envAdminPass) {
    console.warn('ADMIN_USERNAME / ADMIN_PASSWORD are not set in .env - admin login is disabled');
    return res.render('admin/login', {
      title: 'Admin Sign In | Guntur Flowers',
      notice: { type: 'danger', text: 'Admin login is not configured.' }
    });
  }

  const inputUser = (username || '').trim();
  const inputPass = (password || '').trim();

  if (
    inputUser.toLowerCase() === envAdminUser.toLowerCase() &&
    inputPass === envAdminPass
  ) {
    req.session.isAdmin = true;
    const target = req.session.returnTo || '/admin';
    delete req.session.returnTo;
    return res.redirect(target);
  }

  return res.render('admin/login', {
    title: 'Admin Sign In | Guntur Flowers',
    notice: { type: 'danger', text: 'Invalid username or password. Please try again.' }
  });
});
/**
 * GET /admin/logout (and /logout)
 * Destroys admin session
 */
router.get(['/admin/logout', '/logout'], (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.warn('Error destroying session:', err);
    }
    res.redirect('/admin-login?alert=logged_out');
  });
});

module.exports = router;
