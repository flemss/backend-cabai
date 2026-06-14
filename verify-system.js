require('dotenv').config();
const mongoose = require('mongoose');
const mqtt = require('mqtt');

console.log('\n🔍 VERIFIKASI SISTEM ESP32 → MQTT → BACKEND → MONGODB\n');
console.log('='.repeat(70));

// Test 1: MongoDB Connection
async function testMongoDB() {
  console.log('\n📊 TEST 1: MongoDB Connection');
  console.log('-'.repeat(70));
  
  try {
    console.log('🔄 Connecting to MongoDB...');
    console.log(`   URI: ${process.env.MONGODB_URI?.substring(0, 30)}...`);
    
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB Connected!');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    
    // Test write
    const SensorData = require('./models/sensorData.model');
    const testData = new SensorData({
      device: 'test_device',
      suhu: 25.5,
      status: 'test',
      time: Date.now(),
      mode: 'MANUAL',
      heater: false,
      fan: false,
      setpoint: 50
    });
    
    console.log('\n🔄 Testing write to MongoDB...');
    const saved = await testData.save();
    console.log('✅ Write test successful!');
    console.log(`   Document ID: ${saved._id}`);
    
    // Delete test data
    await SensorData.deleteOne({ _id: saved._id });
    console.log('✅ Test data cleaned up');
    
    return true;
  } catch (error) {
    console.log('❌ MongoDB Connection Failed!');
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Test 2: MQTT Connection
function testMQTT() {
  return new Promise((resolve) => {
    console.log('\n📡 TEST 2: MQTT Broker Connection');
    console.log('-'.repeat(70));
    
    const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://broker.hivemq.com:1883';
    console.log('🔄 Connecting to MQTT Broker...');
    console.log(`   Broker: ${brokerUrl}`);
    
    const client = mqtt.connect(brokerUrl, {
      clientId: `test_client_${Math.random().toString(16).slice(3)}`,
      clean: true,
      connectTimeout: 5000,
    });
    
    let timeout = setTimeout(() => {
      console.log('❌ MQTT Connection Timeout!');
      client.end();
      resolve(false);
    }, 10000);
    
    client.on('connect', () => {
      clearTimeout(timeout);
      console.log('✅ MQTT Connected!');
      console.log(`   Client ID: ${client.options.clientId}`);
      
      // Test subscribe
      console.log('\n🔄 Testing subscribe to topic...');
      client.subscribe('cabai/data_sensor', (err) => {
        if (!err) {
          console.log('✅ Subscribe successful!');
          console.log('   Topic: cabai/data_sensor');
          
          // Test publish
          console.log('\n🔄 Testing publish to topic...');
          const testMessage = JSON.stringify({
            device: 'test_device',
            suhu: 25.5,
            status: 'test',
            mode: 'MANUAL',
            heater: false,
            fan: false,
            setpoint: 50,
            uptime_ms: Date.now()
          });
          
          client.publish('cabai/data_sensor', testMessage, (err) => {
            if (!err) {
              console.log('✅ Publish successful!');
              console.log('   Message sent to: cabai/data_sensor');
              
              setTimeout(() => {
                client.end();
                resolve(true);
              }, 1000);
            } else {
              console.log('❌ Publish failed!');
              console.log(`   Error: ${err.message}`);
              client.end();
              resolve(false);
            }
          });
        } else {
          console.log('❌ Subscribe failed!');
          console.log(`   Error: ${err.message}`);
          client.end();
          resolve(false);
        }
      });
    });
    
    client.on('error', (error) => {
      clearTimeout(timeout);
      console.log('❌ MQTT Connection Error!');
      console.log(`   Error: ${error.message}`);
      client.end();
      resolve(false);
    });
  });
}

// Test 3: Check Environment Variables
function testEnvVars() {
  console.log('\n⚙️  TEST 3: Environment Variables');
  console.log('-'.repeat(70));
  
  const required = [
    'MONGODB_URI',
    'MQTT_BROKER_URL',
    'JWT_SECRET'
  ];
  
  let allPresent = true;
  
  required.forEach(varName => {
    if (process.env[varName]) {
      console.log(`✅ ${varName}: Set`);
    } else {
      console.log(`❌ ${varName}: Missing!`);
      allPresent = false;
    }
  });
  
  return allPresent;
}

// Run all tests
async function runTests() {
  console.log('Starting system verification...\n');
  
  const envOk = testEnvVars();
  const mongoOk = await testMongoDB();
  const mqttOk = await testMQTT();
  
  console.log('\n' + '='.repeat(70));
  console.log('\n📋 HASIL VERIFIKASI:\n');
  console.log(`   Environment Variables: ${envOk ? '✅ OK' : '❌ FAILED'}`);
  console.log(`   MongoDB Connection:    ${mongoOk ? '✅ OK' : '❌ FAILED'}`);
  console.log(`   MQTT Connection:       ${mqttOk ? '✅ OK' : '❌ FAILED'}`);
  
  console.log('\n' + '='.repeat(70));
  
  if (envOk && mongoOk && mqttOk) {
    console.log('\n🎉 SEMUA TEST BERHASIL!');
    console.log('\n✅ Sistem siap menerima data dari ESP32');
    console.log('\n📝 Langkah selanjutnya:');
    console.log('   1. Jalankan backend: npm start');
    console.log('   2. Upload kode ke ESP32');
    console.log('   3. Buka Serial Monitor ESP32');
    console.log('   4. Data akan otomatis tersimpan ke MongoDB\n');
  } else {
    console.log('\n⚠️  ADA MASALAH YANG PERLU DIPERBAIKI!');
    console.log('\n📝 Langkah perbaikan:');
    
    if (!envOk) {
      console.log('   - Cek file .env dan pastikan semua variable terisi');
    }
    if (!mongoOk) {
      console.log('   - Cek MongoDB URI di .env');
      console.log('   - Pastikan MongoDB cluster aktif');
      console.log('   - Cek username/password MongoDB');
    }
    if (!mqttOk) {
      console.log('   - Cek koneksi internet');
      console.log('   - Cek MQTT_BROKER_URL di .env');
      console.log('   - Pastikan broker.hivemq.com accessible');
    }
    console.log('');
  }
  
  console.log('='.repeat(70) + '\n');
  
  // Cleanup
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
  
  process.exit(envOk && mongoOk && mqttOk ? 0 : 1);
}

// Run
runTests().catch(error => {
  console.error('\n❌ Error during verification:', error);
  process.exit(1);
});
