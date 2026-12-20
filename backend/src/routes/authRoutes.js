const express = require('express');
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const {
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
} = require('../middleware/rateLimiter');
const {
  registerValidation,
  loginValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
} = require('../middleware/validate');

const router = express.Router();

router.post('/register', registerLimiter, registerValidation, authController.register);
router.post('/login', loginLimiter, loginValidation, authController.login);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.getCurrentUser);
router.post(
  '/forgot-password',
  passwordResetLimiter,
  forgotPasswordValidation,
  authController.forgotPassword
);
router.post(
  '/reset-password',
  passwordResetLimiter,
  resetPasswordValidation,
  authController.resetPassword
);

module.exports = router;
