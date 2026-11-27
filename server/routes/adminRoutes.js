const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const { createImageUpload } = require('../middlewares/uploadMiddleware');
const adminController = require('../controllers/adminController');
const paymentSettingController = require('../controllers/paymentSettingController');

const upload = createImageUpload({ prefix: 'qr', maxFileSizeMB: 5 });

// All admin routes require Authentication + Admin privileges
router.use(authMiddleware, adminMiddleware);

// Dashboard Stats
router.get('/stats', adminController.getDashboardStats);

// Admin Profile & Security Settings
router.get('/profile', adminController.getAdminProfile);
router.put('/profile', adminController.updateAdminProfile);

// Registrations
router.get('/registrations', adminController.getAllRegistrations);
router.get('/registrations/:id', adminController.getRegistrationById);
router.put('/registrations/:id', adminController.updateRegistrationStatus);
router.delete('/registrations/:id', adminController.deleteRegistration);

// Payment Settings
router.get('/payment-settings', paymentSettingController.getPaymentSettings);
router.put('/payment-settings', upload.single('qrCodeImage'), paymentSettingController.updatePaymentSettings);

// Users Management
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUserByAdmin);
router.put('/users/:id/role', adminController.updateUserRole);
router.put('/users/:id/status', adminController.updateUserStatus);
router.put('/users/:id/wallet', adminController.updateUserWallet);
router.delete('/users/:id', adminController.deleteUser);

// Requests / Transactions
router.get('/requests', adminController.getAllRequests);
router.put('/requests/:id/status', adminController.updateRequestStatus);
router.delete('/requests/:id', adminController.deleteRequest);

// Services
router.post('/services', adminController.createService);
router.put('/services/:id', adminController.updateService);
router.delete('/services/:id', adminController.deleteService);

// Support & Inquiries
router.get('/inquiries', adminController.getContactMessages);
router.put('/inquiries/:id', adminController.updateMessageStatus);
router.delete('/inquiries/:id', adminController.deleteContactMessage);

module.exports = router;
