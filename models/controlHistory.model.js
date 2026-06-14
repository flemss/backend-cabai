const mongoose = require('mongoose');

const controlHistorySchema = new mongoose.Schema({
  mode: {
    type: String,
    enum: ['MANUAL', 'AUTO'],
    required: true
  },
  heater: {
    type: Boolean,
    default: null
  },
  fan: {
    type: Boolean,
    default: null
  },
  fanExhaust: {
    type: Boolean,
    default: null
  },
  setpoint: {
    type: Number,
    min: 0,
    max: 100
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  source: {
    type: String,
    enum: ['api', 'mqtt'],
    default: 'api'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ControlHistory', controlHistorySchema);