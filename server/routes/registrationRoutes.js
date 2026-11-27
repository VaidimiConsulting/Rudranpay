const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const { createImageUpload } = require('../middlewares/uploadMiddleware');
const registrationController = require('../controllers/registrationController');
const paymentSettingController = require('../controllers/paymentSettingController');

const upload = createImageUpload({ prefix: 'reg', maxFileSizeMB: 5 });

// Routes
router.get('/payment-settings', paymentSettingController.getPaymentSettings);
router.post(
  '/',
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'paymentProof', maxCount: 1 }
  ]),
  registrationController.createRegistration
);
router.put('/:id/payment', authMiddleware, adminMiddleware, registrationController.updatePaymentStatus);

module.exports = router;
