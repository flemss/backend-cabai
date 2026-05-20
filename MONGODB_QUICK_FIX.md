# ⚡ MongoDB Quick Fix

## 🔴 MASALAH
Backend tidak connect ke MongoDB Atlas.

## ✅ SOLUSI TERCEPAT (3 MENIT)

### Option A: Buat User Baru (RECOMMENDED)

#### 1. Login MongoDB Atlas
https://cloud.mongodb.com

#### 2. Buat User Baru
- Klik **Database Access** → **Add New Database User**
- Username: `cabaiuser`
- Password: `cabai123` (password sederhana, tanpa karakter spesial)
- Privileges: **Read and write to any database**
- Klik **Add User**

#### 3. Whitelist IP
- Klik **Network Access** → **Add IP Address**
- Pilih **Allow Access from Anywhere**
- IP: `0.0.0.0/0`
- Klik **Confirm**
- **TUNGGU 1-2 MENIT!**

#### 4. Update .env
Edit file `Back-end_Aplikasi/.env`:
```env
MONGODB_URI=mongodb+srv://cabaiuser:cabai123@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority
```

#### 5. Test
```bash
cd Back-end_Aplikasi
npm run test-mongodb
```

#### 6. Jalankan Backend
```bash
npm start
```

**Expected Output:**
```
✓ MongoDB terhubung dengan sukses
  Database: cabai
  Host: cabai-shard-00-00.uadobna.mongodb.net
```

---

### Option B: Gunakan MongoDB Lokal (PALING MUDAH)

#### 1. Install MongoDB
**Windows:**
- Download: https://www.mongodb.com/try/download/community
- Install dengan default settings
- MongoDB akan jalan otomatis sebagai service

**Atau gunakan Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

#### 2. Update .env
```env
MONGODB_URI=mongodb://localhost:27017/cabai
```

#### 3. Restart Backend
```bash
npm start
```

**Done!** Backend akan jalan dengan MongoDB lokal.

---

## 🧪 TESTING

### Test Connection
```bash
npm run test-mongodb
```

### Test Backend
```bash
npm start
```

### Test API
```bash
curl http://localhost:3003/api/sensor/latest
```

---

## 📊 EXPECTED RESULT

### Backend Log (Berhasil)
```
Server berjalan di http://localhost:3003
🔄 Mencoba koneksi ke MongoDB...
✓ MongoDB terhubung dengan sukses
  Database: cabai
  Host: cabai-shard-00-00.uadobna.mongodb.net
MQTT terhubung ke broker.hivemq.com
Subscribe ke topic: cabai/data_sensor
Subscribe ke topic: cabai/command
```

### Backend Log (Gagal - Tapi Tetap Jalan)
```
Server berjalan di http://localhost:3003
🔄 Mencoba koneksi ke MongoDB...
✗ Error koneksi MongoDB: connect ETIMEDOUT

⚠️  Server tetap berjalan tanpa MongoDB (mode development)
   Data akan disimpan di memory dan hilang saat server restart

💡 Untuk fix MongoDB:
   1. Jalankan: npm run test-mongodb
   2. Atau baca: FIX_MONGODB.md

MQTT terhubung ke broker.hivemq.com
```

**Note:** Backend tetap jalan meskipun MongoDB gagal connect. Data akan disimpan di memory (in-memory).

---

## 💡 TIPS

1. **Password sederhana** (cabai123) lebih mudah daripada password dengan karakter spesial
2. **Whitelist 0.0.0.0/0** untuk allow semua IP
3. **Tunggu 1-2 menit** setelah whitelist IP atau buat user baru
4. **MongoDB lokal** adalah solusi paling mudah dan pasti work
5. **Backend tetap jalan** meskipun MongoDB tidak connect (data di memory)

---

## 🎯 REKOMENDASI

**Untuk Development:** Gunakan MongoDB Lokal
- Lebih cepat
- Tidak perlu internet
- Tidak perlu setup whitelist
- 100% work

**Untuk Production:** Gunakan MongoDB Atlas
- Data tersimpan di cloud
- Backup otomatis
- Scalable
