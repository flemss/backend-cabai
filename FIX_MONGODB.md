# 🔧 Fix MongoDB Connection

## ❌ MASALAH
Backend tidak bisa connect ke MongoDB Atlas.

## 🧪 STEP 1: Test Connection

Jalankan test script:
```bash
cd Back-end_Aplikasi
npm run test-mongodb
```

Script ini akan test beberapa connection string dan memberitahu mana yang berhasil.

---

## ✅ SOLUSI BERDASARKAN ERROR

### Error 1: "ENOTFOUND" atau "getaddrinfo"
**Penyebab:** Cluster hostname salah atau tidak ada

**Solusi:**
1. Login ke https://cloud.mongodb.com
2. Pilih cluster **cabai**
3. Klik **Connect** → **Connect your application**
4. Copy connection string yang baru
5. Update di `.env`

---

### Error 2: "Authentication failed"
**Penyebab:** Username atau password salah

**Solusi:**

#### Option A: Reset Password
1. Login ke https://cloud.mongodb.com
2. Klik **Database Access**
3. Cari user **fahlim123**
4. Klik **Edit**
5. Klik **Edit Password**
6. Set password baru: `cabai123` (lebih sederhana)
7. Klik **Update User**

#### Option B: Buat User Baru
1. Klik **Database Access** → **Add New Database User**
2. Username: `cabaiuser`
3. Password: `cabai123`
4. Database User Privileges: **Read and write to any database**
5. Klik **Add User**

**Update .env:**
```env
MONGODB_URI=mongodb+srv://cabaiuser:cabai123@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority
```

---

### Error 3: "IP not whitelisted"
**Penyebab:** IP address tidak di-whitelist

**Solusi:**
1. Login ke https://cloud.mongodb.com
2. Klik **Network Access**
3. Klik **Add IP Address**
4. Pilih **Allow Access from Anywhere**
5. IP: `0.0.0.0/0`
6. Klik **Confirm**

**PENTING:** Tunggu 1-2 menit setelah whitelist IP!

---

### Error 4: "Connection timeout"
**Penyebab:** Koneksi internet atau firewall

**Solusi:**
1. Cek koneksi internet
2. Coba ping MongoDB:
   ```bash
   ping cabai.uadobna.mongodb.net
   ```
3. Disable firewall sementara:
   ```bash
   # Windows (Run as Admin)
   netsh advfirewall set allprofiles state off
   ```

---

## 🔄 ALTERNATIF: Gunakan MongoDB Lokal

Jika MongoDB Atlas tetap tidak bisa, gunakan MongoDB lokal:

### 1. Install MongoDB Community
Download: https://www.mongodb.com/try/download/community

### 2. Jalankan MongoDB
```bash
mongod
```

### 3. Update .env
```env
MONGODB_URI=mongodb://localhost:27017/cabai
```

### 4. Restart Backend
```bash
npm start
```

---

## 🎯 CONNECTION STRING YANG BENAR

### Format Umum:
```
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
```

### Contoh dengan Credentials Baru:
```
mongodb+srv://cabaiuser:cabai123@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority
```

### Encoding Password:
Jika password ada karakter spesial, encode dulu:
- `#` → `%23`
- `@` → `%40`
- `!` → `%21`
- `$` → `%24`

Contoh: `pass#123` → `pass%23123`

---

## 📋 CHECKLIST MONGODB ATLAS

- [ ] Cluster **cabai** sudah dibuat
- [ ] Database **cabai** sudah ada
- [ ] User sudah dibuat (username & password benar)
- [ ] IP **0.0.0.0/0** sudah di-whitelist
- [ ] Tunggu 1-2 menit setelah whitelist
- [ ] Connection string sudah benar di `.env`
- [ ] Password sudah di-encode jika ada karakter spesial
- [ ] Test dengan `npm run test-mongodb`

---

## 🚀 QUICK FIX (PALING MUDAH)

### 1. Buat User Baru dengan Password Sederhana
```
Username: cabaiuser
Password: cabai123
```

### 2. Whitelist Semua IP
```
0.0.0.0/0
```

### 3. Update .env
```env
MONGODB_URI=mongodb+srv://cabaiuser:cabai123@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority
```

### 4. Test
```bash
npm run test-mongodb
```

### 5. Jika Berhasil, Jalankan Backend
```bash
npm start
```

---

## 🐛 MASIH GAGAL?

### Gunakan MongoDB Lokal (100% Work)

1. **Install MongoDB:**
   - Windows: https://www.mongodb.com/try/download/community
   - Atau gunakan Docker:
     ```bash
     docker run -d -p 27017:27017 --name mongodb mongo
     ```

2. **Update .env:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/cabai
   ```

3. **Restart Backend:**
   ```bash
   npm start
   ```

4. **Done!** Backend akan jalan dengan MongoDB lokal.

---

## 📊 EXPECTED OUTPUT (Berhasil)

```
Server berjalan di http://localhost:3003
MQTT terhubung ke broker.hivemq.com
Subscribe ke topic: cabai/data_sensor
Subscribe ke topic: cabai/command
✓ MongoDB Atlas terhubung dengan sukses
  Database: cabai
```

---

## 💡 TIPS

1. **Password sederhana lebih baik** untuk development (cabai123)
2. **Whitelist 0.0.0.0/0** untuk allow semua IP
3. **Tunggu 1-2 menit** setelah whitelist IP
4. **Test dulu** dengan `npm run test-mongodb`
5. **MongoDB lokal** adalah backup plan yang selalu work
