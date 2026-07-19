const PIDConfig = require('../models/PIDConfig.model');
const PIDHistory = require('../models/PIDHistory.model');
const { getMqttClient } = require('../config/mqtt');

// Default PID parameters
const DEFAULT_PID = {
  kp: 2.0,
  ki: 0.1,
  kd: 0.5
};

// GET current PID parameters
exports.getParameters = async (req, res) => {
  try {
    // Get latest PID config from database
    let pidConfig = await PIDConfig.findOne().sort({ updatedAt: -1 });
    
    // If no config exists, create default
    if (!pidConfig) {
      pidConfig = await PIDConfig.create(DEFAULT_PID);
      console.log('✅ Default PID config created:', DEFAULT_PID);
    }
    
    res.json({
      success: true,
      data: {
        kp: pidConfig.kp,
        ki: pidConfig.ki,
        kd: pidConfig.kd,
        updatedAt: pidConfig.updatedAt
      }
    });
  } catch (error) {
    console.error('Error getting PID parameters:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil parameter PID',
      error: error.message
    });
  }
};

// POST update PID parameters (tuning)
exports.updateParameters = async (req, res) => {
  try {
    const { kp, ki, kd } = req.body;
    
    // Validation
    if (kp === undefined || ki === undefined || kd === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Parameter kp, ki, dan kd wajib diisi'
      });
    }
    
    // Validate ranges
    if (kp < 0 || kp > 10) {
      return res.status(400).json({
        success: false,
        message: 'Kp harus antara 0-10'
      });
    }
    
    if (ki < 0 || ki > 1) {
      return res.status(400).json({
        success: false,
        message: 'Ki harus antara 0-1'
      });
    }
    
    if (kd < 0 || kd > 5) {
      return res.status(400).json({
        success: false,
        message: 'Kd harus antara 0-5'
      });
    }
    
    // Update or create PID config
    let pidConfig = await PIDConfig.findOne().sort({ updatedAt: -1 });
    
    if (pidConfig) {
      pidConfig.kp = kp;
      pidConfig.ki = ki;
      pidConfig.kd = kd;
      await pidConfig.save();
    } else {
      pidConfig = await PIDConfig.create({ kp, ki, kd });
    }
    
    // Save to history
    await PIDHistory.create({
      kp,
      ki,
      kd,
      source: 'app',
      notes: 'Updated via PID Tuning Screen'
    });
    
    // Publish to MQTT (send to ESP32)
    const mqttClient = getMqttClient();
    if (mqttClient && mqttClient.connected) {
      const payload = JSON.stringify({
        kp: parseFloat(kp.toFixed(2)),
        ki: parseFloat(ki.toFixed(3)),
        kd: parseFloat(kd.toFixed(2))
      });
      
      mqttClient.publish('cabai/pid_tuning', payload, { qos: 1 }, (err) => {
        if (err) {
          console.error('❌ Error publishing PID parameters to MQTT:', err);
        } else {
          console.log('✅ PID parameters published to MQTT:', payload);
        }
      });
    } else {
      console.warn('⚠️ MQTT not connected, PID parameters not sent to ESP32');
    }
    
    res.json({
      success: true,
      message: 'Parameter PID berhasil diperbarui',
      data: {
        kp: pidConfig.kp,
        ki: pidConfig.ki,
        kd: pidConfig.kd,
        updatedAt: pidConfig.updatedAt
      }
    });
    
    console.log('📊 PID parameters updated:', { kp, ki, kd });
    
  } catch (error) {
    console.error('Error updating PID parameters:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui parameter PID',
      error: error.message
    });
  }
};

// GET PID tuning history
exports.getTuningHistory = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    
    const history = await PIDHistory.find()
      .sort({ createdAt: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      data: history,
      count: history.length
    });
  } catch (error) {
    console.error('Error getting PID history:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil riwayat tuning PID',
      error: error.message
    });
  }
};

// POST reset to default parameters
exports.resetToDefault = async (req, res) => {
  try {
    // Get or create PID config
    let pidConfig = await PIDConfig.findOne().sort({ updatedAt: -1 });
    
    if (pidConfig) {
      pidConfig.kp = DEFAULT_PID.kp;
      pidConfig.ki = DEFAULT_PID.ki;
      pidConfig.kd = DEFAULT_PID.kd;
      await pidConfig.save();
    } else {
      pidConfig = await PIDConfig.create(DEFAULT_PID);
    }
    
    // Save to history
    await PIDHistory.create({
      ...DEFAULT_PID,
      source: 'app',
      notes: 'Reset to default parameters'
    });
    
    // Publish to MQTT
    const mqttClient = getMqttClient();
    if (mqttClient && mqttClient.connected) {
      const payload = JSON.stringify(DEFAULT_PID);
      mqttClient.publish('cabai/pid_tuning', payload, { qos: 1 });
      console.log('✅ Default PID parameters published to MQTT');
    }
    
    res.json({
      success: true,
      message: 'Parameter PID berhasil direset ke default',
      data: DEFAULT_PID
    });
    
    console.log('🔄 PID parameters reset to default');
    
  } catch (error) {
    console.error('Error resetting PID parameters:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal mereset parameter PID',
      error: error.message
    });
  }
};
