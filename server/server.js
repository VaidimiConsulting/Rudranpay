const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const sequelize = require('./config/database');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

dotenv.config({ quiet: true });

const app = express();

// CORS configuration - Supports CORS_ORIGIN allowlist or open fallback for Hostinger/Render/Localhost
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Load Models
const User = require('./models/User');
const Service = require('./models/Service');
const Registration = require('./models/Registration');
const RequestHistory = require('./models/RequestHistory');
const ContactMessage = require('./models/ContactMessage');
const PaymentSetting = require('./models/PaymentSetting');

const dbState = {
  connected: false,
  error: null,
};

// Health check endpoints
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'RudranPay API Server',
    dbConnected: dbState.connected,
    ...(dbState.error ? { dbError: dbState.error } : {}),
  });
});
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'RudranPay API Server',
    dbConnected: dbState.connected,
    ...(dbState.error ? { dbError: dbState.error } : {}),
  });
});

// Payment settings public controller
const paymentSettingController = require('./controllers/paymentSettingController');
app.get('/api/payment-settings', paymentSettingController.getPaymentSettings);

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/registrations', require('./routes/registrationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/user', require('./routes/userRoutes'));

// Ensure uploads folder exists & serve it
const uploadsPath = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, { recursive: true });
}
app.use('/uploads', express.static(uploadsPath));

// Global error handler (including Multer upload validation errors)
app.use((err, req, res, next) => {
  if (err) {
    const status = err.name === 'MulterError' || err.message?.includes('Only image files') ? 400 : 500;
    return res.status(status).json({ message: err.message || 'Internal server error' });
  }
  next();
});

const PORT = process.env.PORT || 5000;

// Helper to seed initial admin, services & payment settings
const seedInitialData = async () => {
  try {
    // 1. Seed Admin User (only if no admin exists in the database)
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@rudran.com';
    const anyAdminExists = await User.findOne({ where: { role: 'admin' } });
    if (!anyAdminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@12345', salt);
      await User.create({
        name: 'Super Administrator',
        email: adminEmail,
        phone: '+91 99999 00000',
        password: hashedPassword,
        role: 'admin',
        walletBalance: 50000,
        status: 'active'
      });
      console.log(`✅ Default admin created: ${adminEmail} / Admin@12345`);
    }

    // 2. Seed Services if empty
    const serviceCount = await Service.count();
    if (serviceCount === 0) {
      const dummyServices = [
        { title: "Mobile Recharge", description: "Instant mobile recharge across all operators", category: "Recharge", price: 0, icon: "Smartphone" },
        { title: "DTH Recharge", description: "Recharge your DTH with instant activation", category: "Recharge", price: 0, icon: "Tv" },
        { title: "Electricity Bill", description: "Pay state and private electricity board bills", category: "Utility", price: 0, icon: "Zap" },
        { title: "Water Bill", description: "Instant municipal water supply bill payment", category: "Utility", price: 0, icon: "Droplet" },
        { title: "Credit Card Bill", description: "Fast BBPS credit card payment processing", category: "Finance", price: 0, icon: "CreditCard" },
        { title: "Flight Booking", description: "Domestic & international airline booking", category: "Travel", price: 0, icon: "Plane" },
        { title: "Fastag Recharge", description: "Instant FASTag toll wallet recharge", category: "Recharge", price: 0, icon: "Tag" },
        { title: "LPG Gas Cylinder", description: "Book and pay for LPG cylinder refills", category: "Utility", price: 0, icon: "Flame" }
      ];
      await Service.bulkCreate(dummyServices);
      console.log('✅ Default services seeded.');
    }

    // 3. Seed / Update Payment Settings with exact requested role prices & PhonePe details
    let paymentSetting = await PaymentSetting.findByPk(1);
    if (!paymentSetting) {
      paymentSetting = await PaymentSetting.create({
        id: 1,
        payeeName: 'RUDRANARAYAN RUDRAN',
        upiId: 'rudranarayan@upi',
        qrCodeImage: 'uploads/payment-qr.png',
        founderMemberFee: 830,
        fieldOfficerFee: 570,
        computerOperatorFee: 450,
        personalAssistantFee: 1200,
        bankName: 'State Bank of India',
        accountNumber: '',
        ifscCode: '',
        accountHolder: 'RUDRANARAYAN RUDRAN',
        isUpiActive: true,
        isBankActive: true,
        isCashActive: true,
        instructions: 'Scan the PhonePe QR code, complete your payment, and enter the 12-digit UTR / UPI Reference ID below.'
      });
      console.log('✅ Default payment settings initialized with requested role fees.');
    } else {
      // Ensure pricing is up to date with requested defaults if unchanged
      let updated = false;
      if (paymentSetting.founderMemberFee === 499 || !paymentSetting.founderMemberFee) {
        paymentSetting.founderMemberFee = 830;
        updated = true;
      }
      if (paymentSetting.fieldOfficerFee === 499 || !paymentSetting.fieldOfficerFee) {
        paymentSetting.fieldOfficerFee = 570;
        updated = true;
      }
      if (paymentSetting.computerOperatorFee === 499 || !paymentSetting.computerOperatorFee) {
        paymentSetting.computerOperatorFee = 450;
        updated = true;
      }
      if (paymentSetting.personalAssistantFee === 499 || !paymentSetting.personalAssistantFee) {
        paymentSetting.personalAssistantFee = 1200;
        updated = true;
      }
      if (!paymentSetting.payeeName) {
        paymentSetting.payeeName = 'RUDRANARAYAN RUDRAN';
        updated = true;
      }
      if (updated) {
        await paymentSetting.save();
        console.log('✅ Payment settings updated with latest role fees.');
      }
    }
  } catch (seedErr) {
    console.warn('⚠️ Seeding initial data notice:', seedErr.message);
  }
};

// Initialize Database (non-blocking so HTTP server never stays 503 if DB needs retry)
const initDb = async () => {
  try {
    // 1. Optionally create database in local/self-hosted environments (skip on managed Hostinger DBs without CREATE privilege)
    if (process.env.AUTO_CREATE_DB === 'true') {
      try {
        const rawHost = (process.env.DB_HOST || '127.0.0.1').trim();
        const dbHost = rawHost === 'localhost' ? '127.0.0.1' : rawHost;
        const connection = await mysql.createConnection({
          host: dbHost,
          user: process.env.DB_USER || 'root',
          port: Number(process.env.DB_PORT) || 3306,
          password: process.env.DB_PASSWORD || '',
        });
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'rudran_db'}\`;`);
        await connection.end();
        console.log('Database checked/created successfully.');
      } catch (createErr) {
        console.warn('⚠️ Skipping CREATE DATABASE (using pre-created database):', createErr.message);
      }
    }

    // 2. Connect Sequelize
    await sequelize.authenticate();
    console.log('MySQL connected via Sequelize.');

    // 3. Sync Models safely (avoid alter:true in production to prevent duplicate index overflow)
    const syncOptions = process.env.DB_SYNC_ALTER === 'true' ? { alter: true } : {};
    await sequelize.sync(syncOptions);
    console.log('Database models synced.');

    // 4. Seed initial data
    await seedInitialData();

    dbState.connected = true;
    dbState.error = null;
  } catch (error) {
    dbState.connected = false;
    dbState.error = error.message || 'Database connection failed';
    console.error('Database connection error:', error);
    // Retry every 15 seconds so temporary DB hiccups recover without crashing the Hostinger container
    setTimeout(initDb, 15000);
  }
};

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  initDb();
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
});
