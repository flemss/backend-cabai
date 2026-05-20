require('dotenv').config();
const mongoose = require('mongoose');

console.log('\n🔍 TESTING MONGODB CONNECTION\n');
console.log('='.repeat(60));

// Test different connection strings
const connectionStrings = [
  {
    name: 'Current (.env) - Standard Connection',
    uri: process.env.MONGODB_URI
  },
  {
    name: 'Alternative 1 (SRV format)',
    uri: 'mongodb+srv://fahlim123:123456789%23@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority&appName=cabai'
  },
  {
    name: 'Alternative 2 (Standard with different options)',
    uri: 'mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin'
  }
];

async function testConnection(name, uri) {
  console.log(`\n📡 Testing: ${name}`);
  console.log(`URI: ${uri.replace(/:[^:@]+@/, ':****@')}`);
  
  try {
    const options = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };
    
    await mongoose.connect(uri, options);
    console.log('✅ SUCCESS! MongoDB connected');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
    
    // Test write
    const TestSchema = new mongoose.Schema({ test: String, timestamp: Date });
    const TestModel = mongoose.model('Test', TestSchema);
    const doc = new TestModel({ test: 'connection test', timestamp: new Date() });
    await doc.save();
    console.log('✅ Write test successful');
    
    // Test read
    const count = await TestModel.countDocuments();
    console.log(`✅ Read test successful (${count} test documents)`);
    
    // Cleanup
    await TestModel.deleteMany({ test: 'connection test' });
    await mongoose.connection.close();
    console.log('✅ Connection closed');
    
    return true;
  } catch (error) {
    console.log('❌ FAILED!');
    console.log(`   Error: ${error.message}`);
    
    if (error.message.includes('ENOTFOUND')) {
      console.log('   💡 Cluster hostname tidak ditemukan');
      console.log('   💡 Cek connection string di MongoDB Atlas');
    } else if (error.message.includes('Authentication failed') || error.message.includes('auth')) {
      console.log('   💡 Username atau password salah');
      console.log('   💡 Cek credentials di MongoDB Atlas');
      console.log('   💡 Password saat ini: 123456789# (encoded: 123456789%23)');
    } else if (error.message.includes('IP') || error.message.includes('not authorized')) {
      console.log('   💡 IP address tidak di-whitelist');
      console.log('   💡 Tambahkan 0.0.0.0/0 di Network Access');
    } else if (error.message.includes('timeout')) {
      console.log('   💡 Connection timeout');
      console.log('   💡 Cek koneksi internet atau firewall');
    }
    
    try {
      await mongoose.connection.close();
    } catch (e) {}
    
    return false;
  }
}

async function runTests() {
  let foundWorking = false;
  
  for (const config of connectionStrings) {
    const success = await testConnection(config.name, config.uri);
    if (success && !foundWorking) {
      foundWorking = true;
      console.log('\n' + '='.repeat(60));
      console.log('\n✅ WORKING CONNECTION STRING:\n');
      console.log(config.uri);
      console.log('\n💡 Update .env dengan connection string ini:');
      console.log(`MONGODB_URI=${config.uri}`);
      console.log('\n' + '='.repeat(60));
      break;
    }
  }
  
  if (!foundWorking) {
    console.log('\n' + '='.repeat(60));
    console.log('\n❌ SEMUA CONNECTION STRING GAGAL!\n');
    console.log('📋 TROUBLESHOOTING CHECKLIST:\n');
    console.log('1. ✓ Cek username: fahlim123');
    console.log('2. ✓ Cek password: 123456789# (encoded: 123456789%23)');
    console.log('3. ✓ Cek cluster: ac-oc7iskt-shard-00-00.uadobna.mongodb.net');
    console.log('4. ✓ Cek database name: cabai');
    console.log('5. ✓ Whitelist IP: 0.0.0.0/0 di MongoDB Atlas Network Access');
    console.log('6. ✓ Cek koneksi internet');
    console.log('7. ✓ Tunggu 1-2 menit setelah whitelist IP');
    console.log('\n💡 SOLUSI ALTERNATIF:');
    console.log('   Gunakan MongoDB lokal: mongodb://localhost:27017/cabai');
    console.log('\n' + '='.repeat(60));
  }
  
  process.exit(0);
}

runTests();
