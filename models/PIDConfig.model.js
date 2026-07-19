const mongoose = require('mongoose');

const pidConfigSchema = new mongoose.Schema({
  kp: {
    type: Number,
    required: true,
    min: 0,
    max: 10,
    default: 2.0
  },
  ki: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
    default: 0.1
  },
  kd: {
    type: Number,
    required: true,
    min: 0,
    max: 5,
    default: 0.5
  }
}, {
  timestamps: true
});

// Index untuk query performa
pidConfigSchema.index({ updatedAt: -1 });

module.exports = mongoose.model('PIDConfig', pidConfigSchema);
