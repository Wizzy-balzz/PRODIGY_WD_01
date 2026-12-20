const express = require('express');
const profileController = require('../controllers/profileController');
const { requireAuth } = require('../middleware/auth');
const {
  updateProfileValidation,
  changePasswordValidation,
} = require('../middleware/validate');

const router = express.Router();

// Every profile endpoint requires an authenticated server-side session.
router.use(requireAuth);

router.get('/', profileController.getProfile);
router.put('/', updateProfileValidation, profileController.updateProfile);
router.put('/password', changePasswordValidation, profileController.changePassword);

module.exports = router;
