require('dotenv').config();
const mqtt = require('mqtt');

console.log('\n📡 MQTT MONITOR - Listening to all cabai/* topics\n');
console.log('='.repeat(60));
console.log('Broker:', process.env.MQTT_BROKER_URL);
console.log('Topics: cabai/#');
console.log('='.repeat(60));
console.log('\nWaiting for messages... (Press Ctrl+C to stop)\n');

const options = {
  clientId: `monitor_${Math.random().toString(16).slice(3)}`,
  clean: true,
  connectTimeout: 4000,
  reconnectPeriod: 1000,
};

const client = mqtt.connect(process.env.MQTT_BROKER_URL, options);

client.on('connect', () => {
  console.log('✅ Connected to MQTT broker');
  
  // Subscribe to all cabai topics
  client.subscribe('cabai/#', (err) => {
    if (!err) {
      console.log('✅ Subscribed to: cabai/#');
      console.log('\n' + '='.repeat(60));
      console.log('📊 MONITORING MESSAGES:\n');
    } else {
      console.error('❌ Subscribe error:', err);
    }
  });
});

client.on('message', (topic, message) => {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] Topic: ${topic}`);
  
  try {
    const data = JSON.parse(message.toString());
    console.log('Message (JSON):');
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.log('Message (String):', message.toString());
  }
  
  console.log('-'.repeat(60));
});

client.on('error', (error) => {
  console.error('❌ MQTT Error:', error.message);
});

client.on('close', () => {
  console.log('⚠️  MQTT connection closed');
});

// Handle Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n👋 Stopping monitor...');
  client.end();
  process.exit(0);
});
