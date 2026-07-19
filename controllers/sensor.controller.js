const SensorData = require('../models/sensorData.model');
const ControlHistory = require('../models/controlHistory.model');
const { publishMessage } = require('../config/mqtt');

// Temporary in-memory storage sebagai fallback
let latestSensorData = {
  device: 'esp32_cabai_01',
  suhu: 25.0,
  status: 'ok',
  time: Date.now(),
  createdAt: new Date(),
  updatedAt: new Date()
};

// Get semua data sensor
exports.getAll = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const sensorData = await SensorData.find()
      .sort({ createdAt: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      count: sensorData.length,
      data: sensorData
    });
  } catch (error) {
    // Fallback ke data in-memory
    res.json({
      success: true,
      count: 1,
      data: [latestSensorData],
      note: 'Using in-memory data (MongoDB not connected)'
    });
  }
};

// Get data sensor terbaru
exports.getLatest = async (req, res) => {
  try {
    const latestData = await SensorData.findOne().sort({ createdAt: -1 });
    
    if (!latestData) {
      // Kalau belum ada data di MongoDB, pakai in-memory
      return res.json({
        success: true,
        data: latestSensorData,
        note: 'Using in-memory data (no data in MongoDB yet)'
      });
    }
    
    res.json({
      success: true,
      data: latestData
    });
  } catch (error) {
    // Fallback ke data in-memory
    res.json({
      success: true,
      data: latestSensorData,
      note: 'Using in-memory data (MongoDB error)'
    });
  }
};

// Get data sensor berdasarkan device
exports.getByDevice = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const sensorData = await SensorData.find({ 
      device: req.params.device 
    })
    .sort({ createdAt: -1 })
    .limit(limit);
    
    res.json({
      success: true,
      count: sensorData.length,
      data: sensorData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data sensor',
      error: error.message
    });
  }
};

// Get statistik suhu
exports.getStats = async (req, res) => {
  try {
    const device = req.params.device;
    const limit = parseInt(req.query.limit) || 100;
    
    const query = device ? { device } : {};
    const data = await SensorData.find(query)
      .sort({ createdAt: -1 })
      .limit(limit);
    
    if (data.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tidak ada data'
      });
    }
    
    const suhuValues = data.map(d => d.suhu);
    const stats = {
      device: device || 'all',
      count: data.length,
      suhu_min: Math.min(...suhuValues),
      suhu_max: Math.max(...suhuValues),
      suhu_avg: (suhuValues.reduce((a, b) => a + b, 0) / suhuValues.length).toFixed(1),
      latest: data[0]
    };
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal menghitung statistik',
      error: error.message
    });
  }
};

// Kirim command ke ESP32
exports.sendCommand = async (req, res) => {
  try {
    const { command } = req.body;
    
    if (!command) {
      return res.status(400).json({
        success: false,
        message: 'Command harus diisi'
      });
    }
    
    // Kirim command ke ESP32 via MQTT
    publishMessage('cabai/command', command);
    
    res.json({
      success: true,
      message: `Command '${command}' berhasil dikirim ke ESP32`,
      command: command,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengirim command',
      error: error.message
    });
  }
};

// Kontrol relay (heater & kipas)
exports.controlRelay = async (req, res) => {
  try {
    const { heater, fan, fanExhaust, exhaust, mode, setpoint } = req.body;
    
    // Format sesuai dengan ESP32
    const controlData = {
      mode: mode || 'MANUAL', // AUTO atau MANUAL
    };
    
    // Tambahkan setpoint hanya jika ada (jangan default ke 50!)
    if (setpoint !== undefined && setpoint !== null) {
      controlData.setpoint = parseFloat(setpoint);
    }
    
    // Tambahkan heater hanya jika mode MANUAL
    if (mode === 'MANUAL' && heater !== undefined) {
      controlData.heater = heater;
    }
    
    // Tambahkan fanExhaust (bisa dikontrol di mode apapun)
    if (fanExhaust !== undefined) {
      controlData.fanExhaust = fanExhaust;
    } else if (exhaust !== undefined) {
      // Alternatif key 'exhaust'
      controlData.fanExhaust = exhaust;
    }
    
    // Kirim ke ESP32 via MQTT topic cabai/control
    publishMessage('cabai/control', JSON.stringify(controlData));
    
    console.log('→ Kontrol relay dikirim ke ESP32:', controlData);
    
    // Simpan history kontrol ke database
    try {
      // Buat timestamp WIB (UTC+7)
      const now = new Date();
      const wibTimestamp = new Date(now.getTime() + (7 * 60 * 60 * 1000));
      
      const historyData = new ControlHistory({
        mode: controlData.mode,
        heater: heater !== undefined ? heater : null,
        fan: fan !== undefined ? fan : null,
        fanExhaust: fanExhaust !== undefined ? fanExhaust : (exhaust !== undefined ? exhaust : null),
        setpoint: controlData.setpoint,
        timestamp: wibTimestamp,
        source: 'api',
        createdAt: wibTimestamp,
        updatedAt: wibTimestamp
      });
      await historyData.save();
      console.log('✓ History kontrol disimpan ke database');
    } catch (dbError) {
      console.log('⚠️  Gagal simpan history kontrol:', dbError.message);
    }
    
    res.json({
      success: true,
      message: 'Kontrol relay berhasil dikirim',
      data: controlData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengirim kontrol relay',
      error: error.message
    });
  }
};

// Set setpoint untuk mode AUTO
exports.setSetpoint = async (req, res) => {
  try {
    const { setpoint } = req.body;
    
    if (!setpoint || setpoint < 0 || setpoint > 100) {
      return res.status(400).json({
        success: false,
        message: 'Setpoint harus antara 0-100°C'
      });
    }
    
    // Format sesuai dengan ESP32
    const controlData = {
      mode: 'AUTO',
      setpoint: parseFloat(setpoint)
    };
    
    // Kirim ke ESP32 via MQTT topic cabai/control
    publishMessage('cabai/control', JSON.stringify(controlData));
    
    console.log('→ Setpoint dikirim ke ESP32:', setpoint + '°C');
    
    // Simpan history kontrol ke database
    try {
      // Buat timestamp WIB (UTC+7)
      const now = new Date();
      const wibTimestamp = new Date(now.getTime() + (7 * 60 * 60 * 1000));
      
      const historyData = new ControlHistory({
        mode: 'AUTO',
        setpoint: setpoint,
        timestamp: wibTimestamp,
        source: 'api',
        createdAt: wibTimestamp,
        updatedAt: wibTimestamp
      });
      await historyData.save();
      console.log('✓ History setpoint disimpan ke database');
    } catch (dbError) {
      console.log('⚠️  Gagal simpan history setpoint:', dbError.message);
    }
    
    res.json({
      success: true,
      message: `Setpoint diatur ke ${setpoint}°C`,
      data: controlData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal set setpoint',
      error: error.message
    });
  }
};

// Update in-memory data (dipanggil dari MQTT handler)
exports.updateInMemoryData = (data) => {
  latestSensorData = {
    ...data,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  console.log('✓ In-memory data updated:', latestSensorData.suhu + '°C');
};

// Get history kontrol relay
exports.getControlHistory = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const controlHistory = await ControlHistory.find()
      .sort({ createdAt: -1 })
      .limit(limit);
    
    res.json({
      success: true,
      count: controlHistory.length,
      data: controlHistory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil history kontrol',
      error: error.message
    });
  }
};
