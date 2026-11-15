/*
 * Guntur Flowers and Events - Main Application Server
 * Works locally (node server.js) and on Vercel (exports the app).
 */

require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');

const { connectDB } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./services/photoService');
const { injectGlobals } = require('./middleware/auth');

const authRoutes = require('./routes/authRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

if (process.env.VERCEL && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET must be set in Vercel environment variables');
}

// Vercel sits behind a proxy
app.set('trust proxy', 1);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(express.json({ limit: '25mb' }));

app.use(express.static(path.join(__dirname, 'public')));

// Connect to the database once (reused across requests)
let setupPromise = null;
function setup() {
  if (!setupPromise) {
    setupPromise = (async () => {
      await connectDB();
      if (process.env.SEED_DEMO_PHOTOS === 'true') {
        await seedDatabaseIfEmpty();
      }
    })();
  }
  return setupPromise;
}

app.use(async (req, res, next) => {
  try {
    await setup();
    next();
  } catch (err) {
    next(err);
  }
});

// Sessions stored in MongoDB so the admin login survives on Vercel
const sessionStore = process.env.MONGODB_URI
  ? MongoStore.create({ mongoUrl: process.env.MONGODB_URI })
  : undefined;

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'local-dev-only-secret',
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7,
      httpOnly: true,
      secure: 'auto',
      sameSite: 'lax'
    }
  })
);

app.use(injectGlobals);

app.use('/', authRoutes);
app.use('/', catalogRoutes);
app.use('/', contactRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist in our flower shop catalog.'
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).render('error', {
    title: 'System Error',
    message: 'An unexpected error occurred. Please refresh or contact shop support.'
  });
});

// Local development only. On Vercel the exported app is used instead.
if (!process.env.VERCEL) {
  setup().then(() => {
    app.listen(PORT, () => {
      console.log(`Guntur Flowers server running at http://localhost:${PORT}`);
      console.log(`Admin login: http://localhost:${PORT}/admin-login`);
    });
  });
}

module.exports = app;