const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('🔄 Mencoba koneksi ke MongoDB...');
    
    const options = {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    };
    
    await mongoose.connect(process.env.MONGODB_URI, options);
    console.log('✓ MongoDB terhubung dengan sukses');
    console.log(`  Database: ${mongoose.connection.name}`);
    console.log(`  Host: ${mongoose.connection.host}`);
  } catch (error) {
    console.error('✗ Error koneksi MongoDB:', error.message);
    console.log('');
    console.log('⚠️  Server tetap berjalan tanpa MongoDB (mode development)');
    console.log('   Data akan disimpan di memory dan hilang saat server restart');
    console.log('');
    console.log('💡 Untuk fix MongoDB:');
    console.log('   1. Jalankan: npm run test-mongodb');
    console.log('   2. Atau baca: FIX_MONGODB.md');
    console.log('');
    
    // Jangan exit, biarkan server tetap jalan dengan in-memory data
  }
  
  // Handle connection events
  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });
  
  mongoose.connection.on('disconnected', () => {
    console.log('⚠️  MongoDB disconnected');
  });
  
  mongoose.connection.on('reconnected', () => {
    console.log('✓ MongoDB reconnected');
  });
};

module.exports = connectDB;
