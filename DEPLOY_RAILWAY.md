# 🚂 Deploy Backend ke Railway

## 📋 Persiapan

### 1. Buat Akun Railway
1. Kunjungi https://railway.app
2. Sign up dengan GitHub
3. Verifikasi email

### 2. Install Railway CLI (Opsional)
```bash
npm install -g @railway/cli
```

---

## 🚀 CARA DEPLOY

### Method 1: Deploy via GitHub (RECOMMENDED)

#### Step 1: Push ke GitHub
```bash
cd Back-end_Aplikasi

# Init git (jika belum)
git init

# Add files
git add .

# Commit
git commit -m "Initial commit - Backend Cabai"

# Create repo di GitHub, lalu:
git remote add origin https://github.com/USERNAME/backend-cabai.git
git branch -M main
git push -u origin main
```

#### Step 2: Deploy di Railway
1. Login ke https://railway.app
2. Klik **New Project**
3. Pilih **Deploy from GitHub repo**
4. Pilih repository **backend-cabai**
5. Railway akan auto-detect Node.js dan deploy

#### Step 3: Set Environment Variables
Di Railway Dashboard:
1. Klik project Anda
2. Klik tab **Variables**
3. Tambahkan:
```
PORT=3003
NODE_ENV=production
MONGODB_URI=mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin&retryWrites=true&w=majority&appName=cabai
MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883
```

#### Step 4: Deploy!
Railway akan otomatis build dan deploy. Tunggu beberapa menit.

#### Step 5: Get URL
Setelah deploy berhasil:
1. Klik tab **Settings**
2. Scroll ke **Domains**
3. Klik **Generate Domain**
4. Copy URL (contoh: `https://backend-cabai-production.up.railway.app`)

---

### Method 2: Deploy via Railway CLI

#### Step 1: Login
```bash
railway login
```

#### Step 2: Init Project
```bash
cd Back-end_Aplikasi
railway init
```

#### Step 3: Set Environment Variables
```bash
railway variables set PORT=3003
railway variables set NODE_ENV=production
railway variables set MONGODB_URI="mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin&retryWrites=true&w=majority&appName=cabai"
railway variables set MQTT_BROKER_URL="mqtt://broker.hivemq.com:1883"
```

#### Step 4: Deploy
```bash
railway up
```

#### Step 5: Get URL
```bash
railway domain
```

---

## 🔧 UPDATE APLIKASI & WEB

### 1. Update Aplikasi React Native
Edit `AplikasiCabai/src/screens/HomeScreen.tsx`:
```typescript
const API_URL = 'https://backend-cabai-production.up.railway.app/api';
```

Rebuild aplikasi:
```bash
cd AplikasiCabai
npx react-native run-android
```

### 2. Update Web Dashboard
Edit `web-cabai-jawa/herbal-dashboard/src/App.tsx`:
```typescript
const API_URL = 'https://backend-cabai-production.up.railway.app/api';
```

Rebuild web:
```bash
cd web-cabai-jawa/herbal-dashboard
npm run build
```

### 3. Update ESP32
Edit `esp32_cabai_fixed.ino`:
```cpp
// Tidak perlu diubah! ESP32 tetap publish ke MQTT broker
// Backend Railway yang akan subscribe ke MQTT
```

---

## 🧪 TESTING

### Test API
```bash
curl https://backend-cabai-production.up.railway.app
```

**Expected:**
```json
{
  "message": "Selamat datang di API Aplikasi Cabai",
  "status": "running"
}
```

### Test Sensor Endpoint
```bash
curl https://backend-cabai-production.up.railway.app/api/sensor/latest
```

### Test dari Browser
Buka browser:
```
https://backend-cabai-production.up.railway.app
```

---

## 📊 MONITORING

### Railway Dashboard
1. Login ke https://railway.app
2. Pilih project Anda
3. Tab **Deployments** - Lihat status deploy
4. Tab **Logs** - Lihat log real-time
5. Tab **Metrics** - Lihat CPU, Memory, Network

### Logs Real-time
```bash
railway logs
```

---

## 💰 PRICING

### Free Tier (Hobby Plan)
- ✅ $5 credit per bulan
- ✅ 500 jam execution
- ✅ 1GB RAM
- ✅ 1GB disk
- ✅ Unlimited bandwidth

**Cukup untuk project ini!**

### Estimasi Usage
- Backend Node.js: ~100MB RAM
- Always-on: ~720 jam/bulan
- **Total: Masih dalam free tier!**

---

## 🔒 SECURITY

### Environment Variables
✅ Sudah aman - Railway encrypt environment variables

### MongoDB
✅ Sudah aman - Menggunakan MongoDB Atlas dengan authentication

### MQTT
✅ Public broker (broker.hivemq.com) - OK untuk development
⚠️ Untuk production, gunakan private MQTT broker

---

## 🐛 TROUBLESHOOTING

### Deploy Failed
**Cek:**
1. `package.json` ada `"start": "node server.js"`
2. `engines.node` sudah di-set
3. Dependencies sudah lengkap

### MongoDB Connection Failed
**Cek:**
1. MongoDB Atlas IP whitelist: `0.0.0.0/0`
2. Connection string benar di environment variables
3. Password sudah di-encode (`#` → `%23`)

### MQTT Not Working
**Cek:**
1. `MQTT_BROKER_URL` benar di environment variables
2. Broker `broker.hivemq.com` accessible
3. Log Railway untuk error MQTT

### App Can't Connect
**Cek:**
1. Railway domain sudah di-generate
2. API_URL di aplikasi sudah benar
3. HTTPS (bukan HTTP)

---

## 🔄 UPDATE DEPLOYMENT

### Auto Deploy (GitHub)
Setiap push ke GitHub, Railway akan auto-deploy.

```bash
git add .
git commit -m "Update backend"
git push
```

### Manual Deploy (CLI)
```bash
railway up
```

---

## 📱 KEUNTUNGAN RAILWAY

### 1. Always Online
✅ Backend selalu online 24/7
✅ Tidak perlu komputer nyala
✅ Tidak perlu hotspot HP

### 2. HTTPS Gratis
✅ SSL certificate otomatis
✅ Domain gratis (.railway.app)

### 3. Auto Scaling
✅ Auto restart jika crash
✅ Auto scale jika traffic tinggi

### 4. Easy Monitoring
✅ Logs real-time
✅ Metrics (CPU, RAM, Network)
✅ Deployment history

---

## 🎯 CHECKLIST DEPLOY

- [ ] Akun Railway sudah dibuat
- [ ] Repository GitHub sudah dibuat
- [ ] Code sudah di-push ke GitHub
- [ ] Project Railway sudah dibuat
- [ ] Environment variables sudah di-set
- [ ] Deploy berhasil (cek Deployments tab)
- [ ] Domain sudah di-generate
- [ ] Test API berhasil
- [ ] Aplikasi sudah diupdate dengan URL Railway
- [ ] Web dashboard sudah diupdate dengan URL Railway
- [ ] ESP32 tetap publish ke MQTT (tidak perlu diubah)

---

## 🎉 SELESAI!

Backend Anda sekarang online 24/7 di Railway!

**URL Backend:** `https://backend-cabai-production.up.railway.app`

**Akses dari mana saja:**
- ✅ Aplikasi mobile
- ✅ Web dashboard
- ✅ ESP32 via MQTT
- ✅ Postman/curl untuk testing

---

## 📚 REFERENSI

- Railway Docs: https://docs.railway.app
- Railway CLI: https://docs.railway.app/develop/cli
- Node.js on Railway: https://docs.railway.app/guides/nodejs

---

## 💡 TIPS

1. **Gunakan GitHub** untuk auto-deploy
2. **Monitor logs** untuk debug
3. **Set alerts** untuk downtime
4. **Backup MongoDB** secara berkala
5. **Update dependencies** secara rutin

---

Selamat deploy! 🚂🚀
