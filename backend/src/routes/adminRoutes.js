const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  userIdParamValidation,
  updateRoleValidation,
  updateStatusValidation,
} = require('../middleware/validate');

const router = express.Router();

// Strict backend authentication + ADMIN RBAC guard on all admin routes.
router.use(requireAuth, requireRole('ADMIN'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.listUsers);
router.patch('/users/:id/role', updateRoleValidation, adminController.updateUserRole);
router.patch('/users/:id/status', updateStatusValidation, adminController.updateUserStatus);
router.delete('/users/:id', userIdParamValidation, adminController.deleteUser);
router.get('/audit-logs', adminController.getAuditLogs);

module.exports = router;
