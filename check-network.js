const os = require('os');

console.log('\n🔍 NETWORK INFORMATION\n');
console.log('='.repeat(50));

// Get network interfaces
const interfaces = os.networkInterfaces();
const addresses = [];

for (const name of Object.keys(interfaces)) {
  for (const iface of interfaces[name]) {
    // Skip internal and non-IPv4 addresses
    if (iface.family === 'IPv4' && !iface.internal) {
      addresses.push({
        name: name,
        address: iface.address
      });
    }
  }
}

if (addresses.length === 0) {
  console.log('❌ No network interfaces found!');
  console.log('   Make sure you are connected to WiFi or Ethernet');
} else {
  console.log('✅ Available IP Addresses:\n');
  addresses.forEach((addr, index) => {
    console.log(`   ${index + 1}. ${addr.name}`);
    console.log(`      IP: ${addr.address}`);
    console.log(`      URL: http://${addr.address}:3003`);
    console.log('');
  });
  
  console.log('='.repeat(50));
  console.log('\n📱 UPDATE APLIKASI:\n');
  console.log('Edit file: AplikasiCabai/src/screens/HomeScreen.tsx');
  console.log('Line 20, ubah menjadi:\n');
  addresses.forEach((addr, index) => {
    if (index === 0) {
      console.log(`const API_URL = 'http://${addr.address}:3003/api';`);
    }
  });
  console.log('\n='.repeat(50));
  console.log('\n🧪 TEST DARI HP:\n');
  console.log('Buka browser di HP, akses:');
  addresses.forEach((addr, index) => {
    if (index === 0) {
      console.log(`http://${addr.address}:3003`);
    }
  });
  console.log('\nJika muncul JSON response, koneksi berhasil!');
  console.log('\n='.repeat(50));
}

console.log('\n💡 TIPS:\n');
console.log('1. Pastikan HP dan komputer di jaringan WiFi yang sama');
console.log('2. Atau gunakan hotspot HP, lalu connect komputer ke hotspot');
console.log('3. Setelah update API_URL, rebuild aplikasi:');
console.log('   cd AplikasiCabai');
console.log('   npx react-native run-android');
console.log('\n='.repeat(50));
console.log('');
