const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  getAllUsers,
  deleteUser,
  updateUserRole,
  getAnalytics
} = require('../controllers/adminController');

const router = express.Router();

// All routes require authentication and admin role
router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

// @route   GET /admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', getAllUsers);

// @route   DELETE /admin/users/:userId
// @desc    Delete user
// @access  Private (Admin only)
router.delete('/users/:userId', deleteUser);

// @route   PUT /admin/users/:userId/role
// @desc    Update user role
// @access  Private (Admin only)
router.put('/users/:userId/role', updateUserRole);

// @route   GET /admin/analytics
// @desc    Get platform analytics
// @access  Private (Admin only)
router.get('/analytics', getAnalytics);

module.exports = router;
