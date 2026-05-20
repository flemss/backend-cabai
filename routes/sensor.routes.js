const express = require('express');
const router = express.Router();
const sensorController = require('../controllers/sensor.controller');

router.get('/', sensorController.getAll);
router.get('/latest', sensorController.getLatest);
router.get('/stats/:device?', sensorController.getStats);
router.get('/:device', sensorController.getByDevice);
router.post('/command', sensorController.sendCommand);
router.post('/control', sensorController.controlRelay);
router.post('/setpoint', sensorController.setSetpoint);
router.get('/control/history', sensorController.getControlHistory);

module.exports = router;
