# 🔌 MongoDB Connection - Updated

## ✅ CONNECTION STRING YANG DIGUNAKAN

```
mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin&retryWrites=true&w=majority&appName=cabai
```

## 📋 DETAIL KONEKSI

- **Type:** Standard Connection (bukan SRV)
- **Username:** `fahlim123`
- **Password:** `123456789#` (encoded: `123456789%23`)
- **Cluster:** `ac-oc7iskt-shard-00-00.uadobna.mongodb.net` (3 shards)
- **Database:** `cabai`
- **Replica Set:** `atlas-gmcl97-shard-0`
- **Auth Source:** `admin`
- **SSL:** `true`

## 🧪 TESTING

### 1. Test Connection
```bash
cd Back-end_Aplikasi
npm run test-mongodb
```

**Expected Output:**
```
📡 Testing: Current (.env) - Standard Connection
✅ SUCCESS! MongoDB connected
   Database: cabai
   Host: ac-oc7iskt-shard-00-00.uadobna.mongodb.net
✅ Write test successful
✅ Read test successful (1 test documents)
✅ Connection closed
```

### 2. Jalankan Backend
```bash
npm start
```

**Expected Output:**
```
Server berjalan di http://localhost:3003
🔄 Mencoba koneksi ke MongoDB...
✓ MongoDB terhubung dengan sukses
  Database: cabai
  Host: ac-oc7iskt-shard-00-00.uadobna.mongodb.net
MQTT terhubung ke broker.hivemq.com
```

## ⚠️ JIKA GAGAL

### Error: "Authentication failed"
**Solusi:**
1. Login ke MongoDB Atlas
2. Database Access → Edit user `fahlim123`
3. Reset password atau pastikan password: `123456789#`
4. Update `.env` jika password berubah

### Error: "IP not whitelisted"
**Solusi:**
1. Login ke MongoDB Atlas
2. Network Access → Add IP Address
3. Allow Access from Anywhere: `0.0.0.0/0`
4. **TUNGGU 1-2 MENIT!**

### Error: "ENOTFOUND" atau "getaddrinfo"
**Solusi:**
1. Cek koneksi internet
2. Cek cluster masih aktif di MongoDB Atlas
3. Coba ping: `ping ac-oc7iskt-shard-00-00.uadobna.mongodb.net`

## 🔄 ALTERNATIF CONNECTION STRING

Jika standard connection gagal, coba SRV format:

```env
MONGODB_URI=mongodb+srv://fahlim123:123456789%23@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority&appName=cabai
```

Update di `.env` dan restart backend.

## 📊 MONITORING

### Cek Collections di MongoDB Atlas
1. Login ke https://cloud.mongodb.com
2. Browse Collections
3. Database: **cabai**
4. Collections:
   - **sensordatas** - Data sensor dari ESP32
   - **controlhistories** - History kontrol relay

### Cek Data via API
```bash
# Get latest data
curl http://localhost:3003/api/sensor/latest

# Get history
curl http://localhost:3003/api/sensor/esp32_cabai_01?limit=20
```

## ✅ CHECKLIST

- [ ] Connection string sudah di `.env`
- [ ] Password sudah di-encode (`#` → `%23`)
- [ ] Database name `cabai` sudah ada di connection string
- [ ] IP sudah di-whitelist (0.0.0.0/0)
- [ ] Test dengan `npm run test-mongodb` berhasil
- [ ] Backend berhasil connect saat `npm start`
- [ ] Data dari ESP32 tersimpan di MongoDB
- [ ] API endpoint return data dari MongoDB

## 💡 TIPS

1. **Standard vs SRV:** Standard connection lebih eksplisit, SRV lebih sederhana
2. **Password encoding:** Karakter spesial harus di-encode (`#` → `%23`)
3. **Whitelist IP:** Gunakan `0.0.0.0/0` untuk allow semua IP
4. **Tunggu setelah whitelist:** Perubahan di MongoDB Atlas butuh 1-2 menit
5. **Backend tetap jalan:** Meskipun MongoDB gagal, backend tetap jalan dengan in-memory data
