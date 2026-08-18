# NEXORA — Market-Ready MERN E-Commerce Platform

> "Shop Smarter. Live Better." — A full-stack marketplace with 3 roles, premium UI, and production-ready architecture.

![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![React](https://img.shields.io/badge/react-18-61DAFB)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🎭 **3-Role System** | Customer · Seller · Admin with distinct dashboards |
| ⚡ **Flash Deals** | Live countdown timers on deal products |
| 🔍 **Smart Search** | Autocomplete with product image previews |
| 🏪 **Seller Storefronts** | Seller analytics, product manager, revenue tracking |
| 🖼 **Cloud Image Upload** | Drag-and-drop product images, stored on Cloudinary |
| 📦 **Order Timeline** | Real-time step-by-step order tracker |
| ♡ **Wishlist** | Persistent wishlist synced to user account |
| 🤝 **Seller Approval** | Admin reviews and approves seller applications |
| 📊 **Admin Dashboard** | Revenue, user management, order control |
| 🛒 **Smart Cart** | DB-persisted cart with deal-price calculation |
| ⭐ **Review System** | Star ratings, verified purchase badges, distribution chart |
| 🔒 **Auth + Guards** | JWT + role-based route protection |
| 🎨 **Obsidian UI** | Dark glassmorphism, amber accents, smooth animations |

---

## 🗂 Folder Structure

```
nexora/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── cloudinary.js       # Cloudinary setup
│   ├── controllers/
│   │   ├── authController.js   # Register, login, reset
│   │   ├── productController.js# CRUD, deals, trending, recommendations
│   │   ├── uploadController.js # Product image upload → Cloudinary
│   │   └── index.js            # Orders, Cart, Reviews, User, Seller, Admin, Payment
│   ├── middleware/
│   │   ├── auth.js             # JWT protect + role guards
│   │   └── upload.js           # Multer in-memory file handling
│   ├── models/
│   │   ├── User.js             # 3-role user schema
│   │   ├── Seller.js           # Seller store profile
│   │   ├── Product.js          # Product with deals, specs, tags, images
│   │   └── index.js            # Order, Cart, Review models
│   ├── routes/                 # 10 route files
│   ├── server.js               # Express + security middleware
│   └── .env.example
│
└── frontend/
    └── src/
        ├── components/
        │   ├── ui/             # Button, Card, Badge, Spinner, Input, StarRating
        │   ├── layout/         # Navbar (search, role menu), Footer
        │   └── product/        # ProductCard (deals timer, wishlist, quick-add)
        ├── context/
        │   ├── AuthContext.jsx # Login, register, role helpers
        │   └── CartContext.jsx # Cart state + API sync
        ├── pages/
        │   ├── Home.jsx        # Hero, categories, deals, featured, trending
        │   ├── Products.jsx    # Filters, sort, search, view toggle
        │   ├── ProductDetail.jsx # Images, specs, reviews, recommendations
        │   ├── Deals.jsx       # Flash deals listing
        │   ├── auth/Auth.jsx   # 2-step register with role picker
        │   ├── customer/       # Cart, Checkout (3-step), Orders (timeline), Profile, Wishlist
        │   ├── seller/         # Seller dashboard: overview, products CRUD, orders
        │   └── admin/          # Admin: stats, orders, products, users, seller approvals
        ├── styles/globals.css  # Full CSS design system (CSS variables, animations)
        └── utils/api.js        # Axios + JWT auto-inject
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster
- A free [Cloudinary](https://cloudinary.com/users/register/free) account (for product images)
- A free [Stripe](https://dashboard.stripe.com/register) test account (for checkout)

### Setup

```bash
# 1. Clone and install all dependencies
git clone https://github.com/<your-username>/nexora.git
cd nexora
npm run install-all

# 2. Configure environment
cd backend
cp .env.example .env
# Open .env and fill in MONGO_URI, JWT_SECRET, Cloudinary + Stripe keys (see table below)
cd ..

# 3. Start both servers
npm run dev
# → Frontend: http://localhost:3000
# → Backend:  http://localhost:5000
```

### Environment Variables (`backend/.env`)

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URI` | ✅ | MongoDB Atlas connection string |
| `JWT_SECRET` | ✅ | Signs auth tokens — any random string |
| `JWT_EXPIRE` | ✅ | Token lifetime, e.g. `30d` |
| `CLOUDINARY_CLOUD_NAME` | For image uploads | From your Cloudinary dashboard |
| `CLOUDINARY_API_KEY` | For image uploads | From your Cloudinary dashboard |
| `CLOUDINARY_API_SECRET` | For image uploads | From your Cloudinary dashboard |
| `STRIPE_SECRET_KEY` | For checkout payments | From your Stripe dashboard |
| `STRIPE_PUBLISHABLE_KEY` | For checkout payments | From your Stripe dashboard |
| `CLIENT_URL` | ✅ | `http://localhost:3000` in dev |

**Never commit `.env`** — only `.env.example` (with placeholders) belongs in git.

---

## 🎭 Roles & Access

### Customer
- Browse products, search, filter by category/price/free shipping
- Add to cart, wishlist, checkout
- View order tracking timeline
- Write reviews

### Seller
- Register as seller with store name
- Await admin approval
- Add/edit/delete their own products, upload product images
- Set flash deals with countdown timers
- View store analytics (revenue, orders, low stock)

### Admin
- Full dashboard with revenue charts
- Approve or reject seller applications
- Manage all users (activate/suspend)
- Update order statuses
- Delete any product

---

## 🔌 API Reference

```
POST   /api/auth/register          Register (customer/seller)
POST   /api/auth/login             Login → JWT token
GET    /api/products               List (search, filter, sort, paginate)
GET    /api/products/deals         Flash deals
GET    /api/products/featured      Featured products
GET    /api/products/trending      Trending by views+sales
GET    /api/products/:id/recommendations
POST   /api/upload                 Upload product images (seller/admin)
GET    /api/cart                   Get user cart
POST   /api/cart                   Add to cart
POST   /api/orders                 Place order
GET    /api/orders/mine            My orders
GET    /api/reviews/:productId     Product reviews
POST   /api/reviews                Submit review
PUT    /api/wishlist/:productId    Toggle wishlist
GET    /api/seller/dashboard       Seller analytics
GET    /api/admin/dashboard        Admin stats
GET    /api/admin/sellers/pending  Pending sellers
PUT    /api/admin/sellers/:id/approve
POST   /api/payment/create-intent  Stripe payment intent
```

---

## 🎨 Design System

**Color palette:** Obsidian (dark navy) + Amber Gold accent + Electric Violet
**Typography:** Syne (display) + DM Sans (body)
**Animations:** fadeUp, shimmer skeleton, float, countdown tick
**Components:** Button, Card, Badge, Spinner, Input, StarRating, EmptyState, SectionHeader

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Context API |
| Backend | Node.js, Express 4, Mongoose |
| Database | MongoDB Atlas |
| Auth | JWT + bcrypt (salt 12) |
| Payments | Stripe (PaymentIntents) |
| Images | Cloudinary |
| Security | Helmet, CORS, Rate limiting |
| Deploy | Vercel (frontend) + Railway (backend) |

---

## 🩹 Troubleshooting

| Symptom | Fix |
|---|---|
| `MongooseError: uri ... undefined` | You forgot to create `backend/.env` from `.env.example` |
| Frontend `Can't resolve '../...'` | Check relative import depth matches the file's folder nesting |
| Product image tile missing | Add `CLOUDINARY_*` keys to `backend/.env` and restart |
| Filters (price/free shipping) don't apply | Make sure you're on the latest `Products.jsx` — filters must read from URL params |

---

## 🌐 Deploy

**Frontend → Vercel:**
```bash
cd frontend && npm run build
# Deploy /build to Vercel
```

**Backend → Railway:**
```
Set env vars in Railway dashboard
PORT is auto-assigned
```

**MongoDB → Atlas:** Free 512MB tier
**Images → Cloudinary:** Free 25GB tier
**Payments → Stripe:** Test mode → Live with business verification

---

## 📄 License

MIT