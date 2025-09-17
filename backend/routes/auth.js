const express = require('express');
const { signup, login } = require('../controllers/authController');

const router = express.Router();

// @route   POST /auth/signup
// @desc    Register user
// @access  Public
router.post('/signup', signup);

// @route   POST /auth/login
// @desc    Login user
// @access  Public
router.post('/login', login);

module.exports = router;
