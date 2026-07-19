const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  device: {
    type: String,
    required: true,
    default: 'esp32_cabai_01'
  },
  suhu: {
    type: Number,
    required: true,
    default: 0
  },
  mode: {
    type: String,
    enum: ['AUTO', 'MANUAL'],
    default: 'MANUAL'
  },
  heater: {
    type: Boolean,
    default: false
  },
  fan: {
    type: Boolean,
    default: false
  },
  fanExhaust: {
    type: Boolean,
    default: false
  },
  setpoint: {
    type: Number,
    default: null
  },
  status: {
    type: String,
    default: 'ok'
  },
  time: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index untuk query yang sering digunakan
sensorDataSchema.index({ device: 1, createdAt: -1 });

module.exports = mongoose.model('SensorData', sensorDataSchema);
