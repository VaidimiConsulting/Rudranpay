# RudranPay - Full Stack Fintech Platform

A modern digital payment and fintech assisted services web application built with **React (Vite) + Tailwind CSS** on frontend and **Node.js (Express) + MySQL (Sequelize)** on backend.

## 📂 Project Architecture
```text
RudranPay/
├── client/                  # Frontend React Application (Vite + Tailwind CSS)
│   ├── public/              # Static assets, .htaccess, _redirects, favicon.svg, payment-qr.png
│   ├── src/
│   │   ├── api/             # REST API client wrappers
│   │   ├── assets/          # Brand logos and bundled images
│   │   ├── components/      # Shared UI components (Navbar, Footer, QuickPayWidget, etc.)
│   │   ├── config/          # Centralized API & asset URL config
│   │   ├── data/            # Local service definitions & promo offers
│   │   └── pages/           # Public, user dashboard, and admin panel pages
│   ├── .env                 # Local development env (VITE_API_URL)
│   ├── .env.production      # Production build env
│   └── package.json
│
├── server/                  # Backend REST API (Node.js + Express + MySQL)
│   ├── config/              # Database (Sequelize) & JWT config
│   ├── controllers/         # Business logic controllers
│   ├── middlewares/         # Auth, admin RBAC, and Multer image upload middleware
│   ├── models/              # Sequelize models (User, Service, Registration, etc.)
│   ├── routes/              # Express API routes
│   ├── uploads/             # Uploaded user photos, payment proofs, and QR images
│   ├── .env                 # Server environment variables
│   ├── .env.example         # Sample server environment config
│   ├── server.js            # Express app entry point
│   └── package.json
│
├── database/
│   └── schema.sql           # Clean production MySQL schema for phpMyAdmin / Hostinger
│
├── package.json             # Root workspace helper scripts
└── README.md
```

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Database Setup (MySQL)
1. Create a MySQL database (`rudran_db` locally, or via Hostinger hPanel).
2. Import [`database/schema.sql`](database/schema.sql).
3. Configure [`server/.env`](server/.env) with your `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME`.

### 3. Run Locally
```bash
# Backend API (Port 5000)
npm run dev:server

# Frontend Dev Server (Port 5173)
npm run dev:client
```

### 4. Production Build (Hostinger)
```bash
# Configure client/.env.production if backend runs on a separate domain
npm run build:client
```
Upload the contents of `client/dist/` (including `.htaccess`) to Hostinger `public_html/`.

## 🔐 Panels & Features

### 🛡️ Admin Panel (`/admin`)
- **Overview Dashboard**: Live statistics of total revenue, citizen registrations, users, service transactions, and support tickets.
- **Citizen Registrations**: Filter by role & status, inspect uploaded photos/payment proofs, approve/reject applications.
- **Payment Settings**: Configure dynamic role fees, UPI ID, bank details, and QR code.
- **User Directory**: View users, status, and wallet balances.
- **Service Transactions**: Monitor orders and update status (`Pending`, `In Progress`, `Completed`, `Failed`).
- **Service Catalog**: Create, edit, and delete services.
- **Customer Inquiries & Grievances**: Review messages and update resolution remarks.

### 👤 User Panel (`/dashboard`)
- **Wallet Card**: Real-time wallet balance and passbook link.
- **Application Tracker**: Live tracking of submitted partner/officer registration applications.
- **Instant Digital Services**: Quick launch to top utility and payment services.
- **Passbook Stream**: Recent transactions and service status history.
