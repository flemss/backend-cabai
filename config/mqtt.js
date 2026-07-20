const mqtt = require('mqtt');
const Cabai = require('../models/cabai.model');
const SensorData = require('../models/sensorData.model');

let mqttClient = null;

// Import controller untuk update in-memory data
let sensorController;
setTimeout(() => {
  sensorController = require('../controllers/sensor.controller');
}, 100);

const connectMQTT = () => {
  // Koneksi ke MQTT broker HiveMQ
  const options = {
    clientId: `backend_cabai_${Math.random().toString(16).slice(3)}`,
    clean: true,
    connectTimeout: 4000,
    reconnectPeriod: 1000,
  };

  mqttClient = mqtt.connect(process.env.MQTT_BROKER_URL, options);

  mqttClient.on('connect', () => {
    console.log('MQTT terhubung ke broker.hivemq.com');
    
    // Subscribe ke topic data sensor dari ESP32
    mqttClient.subscribe('cabai/data_sensor', (err) => {
      if (!err) {
        console.log('Subscribe ke topic: cabai/data_sensor');
      }
    });

    // Subscribe ke topic command
    mqttClient.subscribe('cabai/command', (err) => {
      if (!err) {
        console.log('Subscribe ke topic: cabai/command');
      }
    });

    // Publish status backend online
    mqttClient.publish('cabai/status', JSON.stringify({
      backend: 'online',
      timestamp: new Date().toISOString()
    }));
  });

  mqttClient.on('message', async (topic, message) => {
    try {
      const messageStr = message.toString();
      const timestamp = new Date().toISOString();
      
      console.log('\n' + '='.repeat(60));
      console.log(`📨 [${timestamp}] MQTT Message Received`);
      console.log(`Topic: ${topic}`);
      console.log(`Message: ${messageStr}`);
      console.log('='.repeat(60));

      if (topic === 'cabai/data_sensor') {
        // Parse data sensor dari ESP32
        const data = JSON.parse(messageStr);
        console.log('✓ Data parsed successfully:', data);
        
        // Update in-memory data dulu (langsung tersedia)
        if (sensorController && sensorController.updateInMemoryData) {
          sensorController.updateInMemoryData(data);
          console.log('✓ In-memory data updated');
        }
        
        // Coba simpan ke MongoDB (kalau connect)
        try {
          console.log('💾 Attempting to save to MongoDB...');
          
          // Buat timestamp WIB (UTC+7)
          const now = new Date();
          const wibTimestamp = new Date(now.getTime() + (7 * 60 * 60 * 1000));
          
          const newSensorData = new SensorData({
            device: data.device || 'esp32_cabai_01',
            suhu: data.suhu || 0,
            status: data.status || 'ok',
            time: data.uptime_ms || data.time || 0,
            mode: data.mode || 'MANUAL',
            heater: data.heater || false,
            fan: data.fan || false,
            fanExhaust: data.fanExhaust || false,
            setpoint: data.setpoint || null,
            // PID data
            pid_error: data.pid_error !== undefined ? data.pid_error : null,
            pid_p: data.pid_p !== undefined ? data.pid_p : null,
            pid_i: data.pid_i !== undefined ? data.pid_i : null,
            pid_d: data.pid_d !== undefined ? data.pid_d : null,
            pid_output: data.pid_output !== undefined ? data.pid_output : null,
            createdAt: wibTimestamp,
            updatedAt: wibTimestamp
          });
          
          console.log('📝 Document to save:', {
            device: newSensorData.device,
            suhu: newSensorData.suhu,
            mode: newSensorData.mode,
            heater: newSensorData.heater,
            fan: newSensorData.fan,
            fanExhaust: newSensorData.fanExhaust,
            setpoint: newSensorData.setpoint,
            status: newSensorData.status
          });
          
          const savedData = await newSensorData.save();
          console.log('✅ SUCCESS! Data saved to MongoDB:', {
            _id: savedData._id,
            device: savedData.device,
            suhu: savedData.suhu,
            mode: savedData.mode,
            heater: savedData.heater,
            fan: savedData.fan,
            fanExhaust: savedData.fanExhaust,
            status: savedData.status,
            createdAt: savedData.createdAt
          });
        } catch (dbError) {
          console.error('❌ MongoDB save failed!');
          console.error('Error:', dbError.message);
          console.error('Stack:', dbError.stack);
          console.log('⚠️  Using in-memory data only');
        }
        
        // Publish konfirmasi ke ESP32
        mqttClient.publish('cabai/status', JSON.stringify({
          success: true,
          message: 'Data diterima',
          suhu: data.suhu,
          timestamp: new Date().toISOString()
        }));
        console.log('✓ Confirmation sent to ESP32');
      }

      if (topic === 'cabai/command') {
        // Terima command dari aplikasi/MQTTX
        const command = messageStr;
        console.log('📋 Command received:', command);
        
        // Command bisa berupa string sederhana seperti "READ" atau "RESTART"
        // atau JSON untuk command lebih kompleks
        
        if (command === 'READ') {
          console.log('→ Forwarding READ command ke ESP32');
        } else if (command === 'RESTART') {
          console.log('→ Forwarding RESTART command ke ESP32');
        } else {
          try {
            const cmdJson = JSON.parse(command);
            console.log('→ Command JSON:', cmdJson);
          } catch (e) {
            console.log('→ Command string:', command);
          }
        }
      }
      
      console.log('='.repeat(60) + '\n');
    } catch (error) {
      console.error('\n❌ ERROR processing MQTT message:');
      console.error('Error:', error.message);
      console.error('Stack:', error.stack);
      console.log('='.repeat(60) + '\n');
      
      mqttClient.publish('cabai/status', JSON.stringify({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }));
    }
  });

  mqttClient.on('error', (error) => {
    console.error('MQTT Error:', error);
  });

  mqttClient.on('close', () => {
    console.log('MQTT koneksi ditutup');
  });

  return mqttClient;
};

const publishMessage = (topic, message) => {
  if (mqttClient && mqttClient.connected) {
    const payload = typeof message === 'string' ? message : JSON.stringify(message);
    mqttClient.publish(topic, payload);
    console.log(`Published to ${topic}:`, payload);
  } else {
    console.log('MQTT client not connected');
  }
};

const getMqttClient = () => {
  return mqttClient;
};

module.exports = { connectMQTT, publishMessage, getMqttClient };
