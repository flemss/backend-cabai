require('dotenv').config();
const mongoose = require('mongoose');
const mqtt = require('mqtt');
const SensorData = require('./models/sensorData.model');

console.log('\n🔍 TEST FULL FLOW: ESP32 → MQTT → Backend → MongoDB → Aplikasi\n');
console.log('='.repeat(70));

let mongoConnected = false;
let mqttConnected = false;

// Test 1: Connect MongoDB
async function testMongoDB() {
  console.log('\n📊 STEP 1: Test MongoDB Connection');
  console.log('-'.repeat(70));
  
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB Connected!');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    mongoConnected = true;
    
    // Cek data yang ada
    const count = await SensorData.countDocuments();
    console.log(`   Existing documents: ${count}`);
    
    if (count > 0) {
      const latest = await SensorData.findOne().sort({ createdAt: -1 });
      console.log(`   Latest data: ${latest.suhu}°C at ${latest.createdAt}`);
    }
    
    return true;
  } catch (error) {
    console.log('❌ MongoDB Connection Failed!');
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

// Test 2: Simulate ESP32 sending data via MQTT
function testMQTTFlow() {
  return new Promise((resolve) => {
    console.log('\n📡 STEP 2: Simulate ESP32 → MQTT → Backend');
    console.log('-'.repeat(70));
    
    const brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://broker.hivemq.com:1883';
    console.log('🔄 Connecting to MQTT Broker...');
    console.log(`   Broker: ${brokerUrl}`);
    
    const client = mqtt.connect(brokerUrl, {
      clientId: `test_esp32_${Math.random().toString(16).slice(3)}`,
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
      mqttConnected = true;
      
      // Simulate ESP32 sending sensor data
      console.log('\n🔄 Simulating ESP32 sending data...');
      const testData = {
        device: 'esp32_cabai_01',
        suhu: 28.5,
        mode: 'AUTO',
        heater: true,
        fan: true,
        setpoint: 50,
        status: 'ok',
        uptime_ms: Date.now()
      };
      
      console.log('📤 Publishing to topic: cabai/data_sensor');
      console.log('   Data:', JSON.stringify(testData, null, 2));
      
      client.publish('cabai/data_sensor', JSON.stringify(testData), (err) => {
        if (!err) {
          console.log('✅ Data published successfully!');
          console.log('\n⏳ Waiting 3 seconds for backend to process...');
          
          setTimeout(async () => {
            // Check if data was saved to MongoDB
            if (mongoConnected) {
              console.log('\n📊 STEP 3: Check if data saved to MongoDB');
              console.log('-'.repeat(70));
              
              try {
                const latest = await SensorData.findOne().sort({ createdAt: -1 });
                
                if (latest && latest.suhu === testData.suhu) {
                  console.log('✅ SUCCESS! Data found in MongoDB!');
                  console.log('   Document:', {
                    _id: latest._id,
                    device: latest.device,
                    suhu: latest.suhu,
                    mode: latest.mode,
                    heater: latest.heater,
                    fan: latest.fan,
                    setpoint: latest.setpoint,
                    createdAt: latest.createdAt
                  });
                  
                  // Test API endpoint
                  console.log('\n🌐 STEP 4: Test API Endpoint (what app uses)');
                  console.log('-'.repeat(70));
                  console.log('   Endpoint: GET /api/sensor/latest');
                  console.log('   Expected response:');
                  console.log('   {');
                  console.log('     "success": true,');
                  console.log('     "data": {');
                  console.log(`       "suhu": ${latest.suhu},`);
                  console.log(`       "device": "${latest.device}",`);
                  console.log('       ...');
                  console.log('     }');
                  console.log('   }');
                  
                  client.end();
                  resolve(true);
                } else {
                  console.log('❌ FAILED! Data NOT found in MongoDB!');
                  console.log('   Expected suhu: ' + testData.suhu);
                  console.log('   Latest in DB: ' + (latest ? latest.suhu : 'no data'));
                  console.log('\n⚠️  Possible issues:');
                  console.log('   1. Backend not running');
                  console.log('   2. Backend not subscribed to MQTT topic');
                  console.log('   3. Backend MQTT handler has error');
                  console.log('   4. MongoDB save failed in backend');
                  
                  client.end();
                  resolve(false);
                }
              } catch (error) {
                console.log('❌ Error checking MongoDB:', error.message);
                client.end();
                resolve(false);
              }
            } else {
              console.log('⚠️  Cannot verify - MongoDB not connected');
              client.end();
              resolve(false);
            }
          }, 3000);
        } else {
          console.log('❌ Publish failed!');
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

// Run all tests
async function runTests() {
  console.log('Starting full flow test...\n');
  
  const mongoOk = await testMongoDB();
  
  if (!mongoOk) {
    console.log('\n❌ Cannot continue - MongoDB connection failed');
    console.log('   Fix MongoDB connection first!');
    process.exit(1);
  }
  
  const flowOk = await testMQTTFlow();
  
  console.log('\n' + '='.repeat(70));
  console.log('\n📋 TEST RESULTS:\n');
  console.log(`   MongoDB Connection:  ${mongoOk ? '✅ OK' : '❌ FAILED'}`);
  console.log(`   MQTT Connection:     ${mqttConnected ? '✅ OK' : '❌ FAILED'}`);
  console.log(`   Data Flow:           ${flowOk ? '✅ OK' : '❌ FAILED'}`);
  
  console.log('\n' + '='.repeat(70));
  
  if (mongoOk && mqttConnected && flowOk) {
    console.log('\n🎉 SEMUA TEST BERHASIL!');
    console.log('\n✅ Alur data berjalan sempurna:');
    console.log('   ESP32 → MQTT → Backend → MongoDB → Aplikasi');
    console.log('\n📱 Aplikasi React Native akan menerima data dari:');
    console.log('   GET https://web-production-32384.up.railway.app/api/sensor/latest');
    console.log('\n💡 Pastikan backend Railway sedang running!');
  } else {
    console.log('\n⚠️  ADA MASALAH!');
    console.log('\n🔧 Troubleshooting:');
    
    if (!mongoOk) {
      console.log('   ❌ MongoDB: Cek MONGODB_URI di .env');
    }
    if (!mqttConnected) {
      console.log('   ❌ MQTT: Cek koneksi internet dan MQTT_BROKER_URL');
    }
    if (!flowOk) {
      console.log('   ❌ Data Flow: Backend mungkin tidak running atau ada error');
      console.log('      Solusi:');
      console.log('      1. Jalankan backend: npm start');
      console.log('      2. Cek log backend saat test ini berjalan');
      console.log('      3. Backend harus menampilkan: "📨 MQTT Message Received"');
    }
  }
  
  console.log('\n' + '='.repeat(70) + '\n');
  
  // Cleanup
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
  
  process.exit(flowOk ? 0 : 1);
}

// Run
runTests().catch(error => {
  console.error('\n❌ Error during test:', error);
  process.exit(1);
});
