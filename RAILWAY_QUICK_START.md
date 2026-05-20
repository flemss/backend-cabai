# ⚡ Railway Quick Start

## 🚀 Deploy Backend dalam 5 Menit

### Step 1: Push ke GitHub
```bash
cd Back-end_Aplikasi
git init
git add .
git commit -m "Backend Cabai"
git remote add origin https://github.com/USERNAME/backend-cabai.git
git push -u origin main
```

### Step 2: Deploy di Railway
1. Login https://railway.app
2. **New Project** → **Deploy from GitHub repo**
3. Pilih repo **backend-cabai**

### Step 3: Set Environment Variables
Di Railway Dashboard → **Variables**:
```
PORT=3003
NODE_ENV=production
MONGODB_URI=mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin&retryWrites=true&w=majority&appName=cabai
MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883
```

### Step 4: Generate Domain
**Settings** → **Domains** → **Generate Domain**

Copy URL: `https://backend-cabai-production.up.railway.app`

### Step 5: Update Aplikasi
**Aplikasi React Native:**
```typescript
const API_URL = 'https://backend-cabai-production.up.railway.app/api';
```

**Web Dashboard:**
```typescript
const API_URL = 'https://backend-cabai-production.up.railway.app/api';
```

**ESP32:** Tidak perlu diubah!

### Step 6: Test
```bash
curl https://backend-cabai-production.up.railway.app
```

**Done!** Backend online 24/7! 🎉

---

## 🎯 Keuntungan

- ✅ Always online (tidak perlu komputer nyala)
- ✅ HTTPS gratis
- ✅ Auto restart jika crash
- ✅ Free tier cukup untuk project ini
- ✅ Akses dari mana saja

---

## 📱 Update Setelah Deploy

### Aplikasi Mobile
```bash
cd AplikasiCabai
# Update API_URL di src/screens/HomeScreen.tsx
npx react-native run-android
```

### Web Dashboard
```bash
cd web-cabai-jawa/herbal-dashboard
# Update API_URL di src/App.tsx
npm run dev
```

---

## 🐛 Troubleshooting

### Deploy Failed
Cek `package.json` ada `"start": "node server.js"`

### MongoDB Error
Whitelist IP `0.0.0.0/0` di MongoDB Atlas

### MQTT Error
Cek `MQTT_BROKER_URL` di environment variables

---

Baca `DEPLOY_RAILWAY.md` untuk panduan lengkap!
