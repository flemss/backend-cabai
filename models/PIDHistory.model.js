const mongoose = require('mongoose');

const pidHistorySchema = new mongoose.Schema({
  kp: {
    type: Number,
    required: true
  },
  ki: {
    type: Number,
    required: true
  },
  kd: {
    type: Number,
    required: true
  },
  source: {
    type: String,
    enum: ['app', 'web', 'api', 'auto'],
    default: 'app'
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index untuk query performa
pidHistorySchema.index({ createdAt: -1 });

module.exports = mongoose.model('PIDHistory', pidHistorySchema);
