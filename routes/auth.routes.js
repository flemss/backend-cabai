const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

/**
 * @route   POST /api/auth/register
 * @desc    Register user baru
 * @access  Public
 */
router.post('/register', authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', authController.login);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user (dari token)
 * @access  Private (perlu token)
 */
router.get('/me', authenticateToken, authController.me);

/**
 * @route   GET /api/auth/verify
 * @desc    Verify token masih valid
 * @access  Private (perlu token)
 */
router.get('/verify', authenticateToken, authController.verifyToken);

module.exports = router;
