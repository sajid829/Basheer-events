# 🌸 Guntur Flowers and Events — Digital Catalog Website

A modern, elegant, mobile-first photo catalog website built for **Guntur Flowers and Events**, a family-owned flower and event decoration shop in Guntur, Andhra Pradesh.

Customers scan a QR code at your shop counter and browse all your real work photos on their own smartphones instead of passing around staff phones!

---

## 🌟 Key Features

1. **Animated Welcome Screen (`/welcome`)**:
   - Pure CSS/JavaScript GPU-accelerated animated flower scene: gently falling white jasmine and pearl petals, floating sapphire bokeh, and swaying garden stems.
   - Elegant glassmorphism card with **3D parallax depth effect**.
   - Simple, frictionless customer experience: features shop name, short tagline, and a prominent **"Enter Collection"** button.
   - **No password or passcode required for customers** — visitors enter immediately.

2. **Home Page (`/`)**:
   - **6 Signature Category Collections**:
     1. **Flowers** *(Loose flowers, banthi, jasmine, puja offerings)*
     2. **Hair Decoration** *(Telugu bridal poola jada, veni, floral hair ornaments)*
     3. **Wedding Garlands** *(Royal rose petal twist & lotus pellikoduku malas)*
     4. **Bouquet** *(Presentation bouquets, red roses, lilies, orchids)*
     5. **Birthday Decorations** *(Ring backdrops, balloon & flower stages)*
     6. **Wedding Decoration** *(Grand Kalyana Mandapams, entry arches, stage decors)*
   - **Tasteful 3D Micro-Interactions**: Category cards gently tilt and lift in 3D on hover/tap with layered depth.
   - Staggered entrance animations on page load.
   - Built-in "Shop QR Code" modal for instant display at the checkout counter.
   - Floating WhatsApp & Direct Calling buttons for customer inquiries.

3. **Navy Blue & White Theme**:
   - Sophisticated royal navy blue primary accents (`#0f2b48`), modern sapphire highlights (`#2563eb`), crisp white card backgrounds, and silver borders.
   - Mobile-first, responsive, and lightweight.

4. **Category Gallery Pages (`/category/:slug`)**:
   - Fluid, responsive photo grid (optimized for 350+ photos).
   - 3D hover/tap elevations on photos.
   - Native lazy loading on all thumbnails.
   - AJAX "Load More" pagination (smoothly loads 60+ photos per category without full-page reloads).
   - Instant live search & sort controls (Newest, Oldest, Title A-Z).
   - Quick category switcher tabs.

5. **Fullscreen Photo Viewer (Lightbox)**:
   - **Click Expand Effect**: Smooth zoom transition from the clicked thumbnail position into fullscreen (FLIP animation).
   - **Transition Effects**: Slide, Fade, and Zoom animations when changing photos, with an interactive effect selector (or automatic Random mode).
   - **Touch & Gesture Controls**:
     - Mobile left/right swipe navigation
     - Keyboard arrow keys (Left, Right, Escape to exit)
     - Pinch-to-zoom on touchscreens & double-tap / double-click 2.5x zoom with dragging pan
     - Previous / Next navigation buttons
   - **Blurred Dynamic Background**: The background blurs the current photo in real-time.
   - **Auto-Play Slideshow**: Hands-free presentation with timer progress bar.
   - **Preloading**: Preloads next and previous high-resolution images for instant navigation.
   - **Direct WhatsApp Inquiry Button**: Pre-fills the exact photo title and category directly in WhatsApp chat so customers can ask for pricing!

6. **Contact Page (`/contact`)**:
   - Direct clickable phone calling links (`tel:`).
   - One-tap WhatsApp chat button.
   - Responsive Google Maps embed with directions.
   - Shop address, business hours (daily 5:00 AM – 10:00 PM), and consultation request form.

7. **Private Admin Panel (`/admin-login` & `/admin`)**:
   - **Zero Public Visibility**: Completely invisible to public visitors — no admin links, buttons, or badges anywhere on the public website.
   - Only reachable by staff who type the private URL: `http://localhost:3000/admin-login`
   - Only two essential management features:
     1. **Upload photos in bulk (multiple at once)**: Drag & drop multiple images, choose a category, and preview thumbnails before uploading.
     2. **Delete photos**: One-click deletion with confirmation dialog to safely remove photos from the catalog and cloud storage.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Server Framework**: Express.js
- **Template Engine**: EJS (Embedded JavaScript)
- **Image Storage & Auto-Optimization**: Cloudinary (`f_auto`, `q_auto`, responsive thumbnails)
- **Database**: MongoDB Atlas (stores photo metadata: title, category, tags, image URLs)
- **Upload Parsing**: Multer & `multer-storage-cloudinary`
- **Session Management**: `express-session`
- **Configuration**: `dotenv` (.env file)

---

## 🚀 Quick Start Guide (Beginner Friendly)

### 1. Install Dependencies
Open your terminal in this folder and run:
```bash
npm install
```

### 2. Start the Server
```bash
npm start
```

Open your browser and visit:
👉 **Welcome Screen**: [http://localhost:3000/welcome](http://localhost:3000/welcome)  
👉 **Catalog Home**: [http://localhost:3000](http://localhost:3000)  
👉 **Private Admin Portal**: [http://localhost:3000/admin-login](http://localhost:3000/admin-login)  

> 💡 **Notice**: The app is built with **Zero-Config Resilient Fallback**. If you haven't set up MongoDB Atlas or Cloudinary yet, the website automatically loads 60 curated sample flower & garland photos in local mode so you can test every feature immediately!

---

## 🔑 Admin Credentials

To access the private Admin Panel:
1. Open your browser and type the private URL: [http://localhost:3000/admin-login](http://localhost:3000/admin-login)
2. Enter your credentials:

| Field | Default Value | Notes |
|---|---|---|
| **Username** | `admin` | Configured in `.env` (`ADMIN_USERNAME`) |
| **Password** | `guntur123` | Configured in `.env` (`ADMIN_PASSWORD`) |

*(Customers never see this login; regular visitors browse freely without any passcode!)*

---

## ☁️ Connecting MongoDB Atlas & Cloudinary (Optional)

### Step 1: Connect MongoDB Atlas
1. Sign up for free at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free M0 cluster (e.g. `guntur-flowers-cluster`).
3. Under **Database Access**, create a user (e.g. `shopadmin`, password `mypassword123`).
4. Under **Network Access**, add `0.0.0.0/0` (Allow from anywhere).
5. Copy your connection string and paste it into `.env` as `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://shopadmin:mypassword123@cluster0.abcde.mongodb.net/guntur_flowers?retryWrites=true&w=majority
   ```
6. Run the seed script:
   ```bash
   npm run seed
   ```

### Step 2: Connect Cloudinary
1. Sign up for free at [cloudinary.com](https://cloudinary.com).
2. Copy your **Cloud Name**, **API Key**, and **API Secret** into `.env`.
3. Restart your server (`npm start`). Uploaded photos will now automatically store in Cloudinary with automatic WebP/AVIF format (`f_auto`) and quality compression (`q_auto`).

---

## 📱 In-Shop QR Code Setup

To display the QR code at your shop counter:
1. Click the **"Shop QR"** button in the top navigation bar.
2. Save or print the counter QR code.
3. When customers scan it, they see the animated welcome screen and tap **"Enter Collection"** to browse your portfolio instantly on their phone!

Happy Floristry! 🌺
