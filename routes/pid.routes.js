const express = require('express');
const router = express.Router();
const pidController = require('../controllers/pid.controller');

// GET current PID parameters
router.get('/parameters', pidController.getParameters);

// POST update PID parameters (tuning)
router.post('/tune', pidController.updateParameters);

// GET PID tuning history
router.get('/history', pidController.getTuningHistory);

// POST reset to default parameters
router.post('/reset', pidController.resetToDefault);

module.exports = router;
