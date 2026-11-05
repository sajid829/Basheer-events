/*
 * Guntur Flowers and Events - Main Application Server
 * Tech Stack: Node.js, Express, EJS, MongoDB Atlas, Cloudinary, Multer, express-session
 */

require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

// Import configuration & services
const { connectDB } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./services/photoService');
const { injectGlobals } = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/authRoutes');
const catalogRoutes = require('./routes/catalogRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Set EJS view engine and templates directory
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parsing middleware
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(express.json({ limit: '25mb' }));

// Static files (CSS, JS, images, uploaded local files)
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// Session configuration for login & admin authentication
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'guntur_flowers_dev_secret_2026',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days session
      httpOnly: true,
      secure: false // Set to true if deploying behind HTTPS
    }
  })
);

// Inject global variables to all EJS templates
app.use(injectGlobals);

// Mount application routes
app.use('/', authRoutes);
app.use('/', catalogRoutes);
app.use('/', contactRoutes);
app.use('/admin', adminRoutes);

// 404 Error handler
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page Not Found',
    message: 'The page you are looking for does not exist in our flower shop catalog.'
  });
});

// Global 500 Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).render('error', {
    title: 'System Error',
    message: 'An unexpected error occurred. Please refresh or contact shop support.'
  });
});

// Start the server and connect database
async function startServer() {
  // Connect to MongoDB Atlas (graceful fallback if offline/unconfigured)
  await connectDB();
  await seedDatabaseIfEmpty();

  app.listen(PORT, () => {
    console.log('\n=============================================================');
    console.log(`🌺  GUNTUR FLOWERS & EVENTS CATALOG SERVER ONLINE!`);
    console.log(`🌐  Local URL:        http://localhost:${PORT}`);
    console.log(`🔐  Admin Dashboard:  http://localhost:${PORT}/admin`);
    console.log(`📱  Mobile QR Ready:  Ready for smartphone scans`);
    console.log('=============================================================\n');
  });
}

startServer();
