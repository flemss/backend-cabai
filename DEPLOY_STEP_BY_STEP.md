# 🚀 Deploy Backend ke Railway - Step by Step

## 📋 LANGKAH 1: Buat Repository di GitHub

### 1. Buka GitHub
https://github.com/flemss

### 2. Buat Repository Baru
1. Klik tombol **"+"** di kanan atas
2. Pilih **"New repository"**
3. Isi form:
   - **Repository name:** `backend-cabai`
   - **Description:** `Backend API untuk Sistem Pengeringan Cabai Jawa`
   - **Public** atau **Private** (pilih salah satu)
   - **JANGAN** centang "Add a README file"
   - **JANGAN** centang "Add .gitignore"
   - **JANGAN** centang "Choose a license"
4. Klik **"Create repository"**

### 3. Copy URL Repository
Setelah dibuat, akan muncul URL:
```
https://github.com/flemss/backend-cabai.git
```

---

## 📋 LANGKAH 2: Push Code ke GitHub

### 1. Buka Terminal/PowerShell
```bash
cd C:\Users\abilh\TugasAkhir\Back-end_Aplikasi
```

### 2. Init Git
```bash
git init
```

### 3. Add Files
```bash
git add .
```

### 4. Commit
```bash
git commit -m "Initial commit - Backend Cabai"
```

### 5. Add Remote
```bash
git remote add origin https://github.com/flemss/backend-cabai.git
```

### 6. Push
```bash
git branch -M main
git push -u origin main
```

**Jika diminta login:**
- Username: `flemss`
- Password: Gunakan **Personal Access Token** (bukan password GitHub)

**Cara buat Personal Access Token:**
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token
3. Pilih scope: `repo` (full control)
4. Copy token dan simpan (tidak bisa dilihat lagi!)
5. Gunakan token sebagai password saat push

---

## 📋 LANGKAH 3: Deploy di Railway

### 1. Buka Railway
https://railway.app

### 2. Sign Up / Login
- Klik **"Login"**
- Pilih **"Login with GitHub"**
- Authorize Railway

### 3. Create New Project
1. Klik **"New Project"**
2. Pilih **"Deploy from GitHub repo"**
3. Jika diminta, klik **"Configure GitHub App"**
4. Pilih **"Only select repositories"**
5. Pilih repository **"backend-cabai"**
6. Klik **"Install & Authorize"**

### 4. Select Repository
1. Kembali ke Railway
2. Pilih repository **"flemss/backend-cabai"**
3. Railway akan mulai deploy otomatis

### 5. Tunggu Deploy Selesai
- Lihat tab **"Deployments"**
- Status akan berubah dari "Building" → "Deploying" → "Success"
- Tunggu 2-3 menit

---

## 📋 LANGKAH 4: Set Environment Variables

### 1. Buka Project di Railway
Klik project **"backend-cabai"** yang baru dibuat

### 2. Klik Tab "Variables"

### 3. Tambahkan Variables
Klik **"New Variable"** untuk setiap variable:

**Variable 1:**
- Name: `PORT`
- Value: `3003`

**Variable 2:**
- Name: `NODE_ENV`
- Value: `production`

**Variable 3:**
- Name: `MONGODB_URI`
- Value: 
```
mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin&retryWrites=true&w=majority&appName=cabai
```

**Variable 4:**
- Name: `MQTT_BROKER_URL`
- Value: `mqtt://broker.hivemq.com:1883`

### 4. Deploy Ulang
Setelah add variables, Railway akan auto-deploy ulang.

---

## 📋 LANGKAH 5: Generate Domain

### 1. Klik Tab "Settings"

### 2. Scroll ke Section "Domains"

### 3. Klik "Generate Domain"
Railway akan generate domain otomatis, contoh:
```
https://backend-cabai-production.up.railway.app
```

### 4. Copy URL
Copy URL ini, akan digunakan di aplikasi dan web.

---

## 📋 LANGKAH 6: Test Backend

### 1. Test dari Browser
Buka browser, akses:
```
https://backend-cabai-production.up.railway.app
```

**Expected Response:**
```json
{
  "message": "Selamat datang di API Aplikasi Cabai",
  "status": "running"
}
```

### 2. Test API Sensor
```
https://backend-cabai-production.up.railway.app/api/sensor/latest
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "device": "esp32_cabai_01",
    "suhu": 27.3,
    ...
  }
}
```

### 3. Cek Logs
Di Railway Dashboard:
- Klik tab **"Deployments"**
- Klik deployment terbaru
- Klik **"View Logs"**

**Expected Logs:**
```
Server berjalan di http://localhost:3003
✓ MongoDB terhubung dengan sukses
MQTT terhubung ke broker.hivemq.com
```

---

## 📋 LANGKAH 7: Update Aplikasi React Native

### 1. Edit HomeScreen.tsx
File: `AplikasiCabai/src/screens/HomeScreen.tsx`

Line 20, ubah:
```typescript
const API_URL = 'https://backend-cabai-production.up.railway.app/api';
```

### 2. Rebuild Aplikasi
```bash
cd C:\Users\abilh\TugasAkhir\AplikasiCabai
npx react-native run-android
```

### 3. Test Aplikasi
- Buka aplikasi di HP
- Data harus muncul
- Kontrol harus berfungsi

---

## 📋 LANGKAH 8: Update Web Dashboard

### 1. Edit App.tsx
File: `web-cabai-jawa/herbal-dashboard/src/App.tsx`

Line 5, ubah:
```typescript
const API_URL = 'https://backend-cabai-production.up.railway.app/api';
```

### 2. Jalankan Web
```bash
cd C:\Users\abilh\TugasAkhir\web-cabai-jawa\herbal-dashboard
npm run dev
```

### 3. Test Web
- Buka browser: `http://localhost:5173`
- Data harus muncul
- Kontrol harus berfungsi

---

## 📋 LANGKAH 9: ESP32 (Tidak Perlu Diubah!)

ESP32 **TIDAK PERLU DIUBAH** karena:
- ESP32 publish ke MQTT broker (`broker.hivemq.com`)
- Backend Railway subscribe ke MQTT broker yang sama
- Komunikasi tetap jalan!

---

## ✅ CHECKLIST LENGKAP

- [ ] Repository GitHub **"backend-cabai"** sudah dibuat
- [ ] Code sudah di-push ke GitHub
- [ ] Project Railway sudah dibuat
- [ ] Deploy Railway berhasil (status: Success)
- [ ] Environment variables sudah di-set (4 variables)
- [ ] Domain Railway sudah di-generate
- [ ] Test backend dari browser berhasil
- [ ] Logs Railway menunjukkan MongoDB & MQTT connected
- [ ] Aplikasi React Native sudah diupdate dengan URL Railway
- [ ] Aplikasi sudah di-rebuild dan test berhasil
- [ ] Web dashboard sudah diupdate dengan URL Railway
- [ ] Web dashboard test berhasil
- [ ] ESP32 tetap publish data (tidak perlu diubah)

---

## 🎉 SELESAI!

Backend Anda sekarang:
- ✅ Online 24/7
- ✅ Accessible dari mana saja
- ✅ HTTPS secure
- ✅ Auto restart jika crash
- ✅ Free (Railway free tier)

**URL Backend:**
```
https://backend-cabai-production.up.railway.app
```

**Akses dari:**
- ✅ Aplikasi mobile (dari mana saja)
- ✅ Web dashboard (dari mana saja)
- ✅ ESP32 via MQTT (tetap jalan)

---

## 🐛 TROUBLESHOOTING

### Push ke GitHub Gagal
**Error:** "Authentication failed"

**Solusi:** Gunakan Personal Access Token, bukan password GitHub.

### Deploy Railway Gagal
**Cek:**
1. `package.json` ada `"start": "node server.js"`
2. `engines.node` sudah di-set
3. Logs Railway untuk error detail

### MongoDB Connection Failed
**Cek:**
1. MongoDB Atlas IP whitelist: `0.0.0.0/0`
2. Environment variable `MONGODB_URI` benar
3. Password sudah di-encode (`#` → `%23`)

### Aplikasi Tidak Bisa Connect
**Cek:**
1. URL Railway sudah benar di aplikasi
2. Gunakan HTTPS (bukan HTTP)
3. Backend Railway status: Running

---

## 📞 BANTUAN

Jika ada masalah:
1. Cek Logs Railway
2. Test API dengan curl/Postman
3. Cek console browser (F12)
4. Cek Serial Monitor ESP32

---

Selamat! Backend Anda sudah production-ready! 🚀
