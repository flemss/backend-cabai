# ✅ Railway Deployment Checklist

## 📋 PRE-DEPLOYMENT CHECK

### 1. File Structure ✅
- [x] `package.json` - Ada, dengan engines & start script
- [x] `server.js` - Ada, PORT dari environment variable
- [x] `.gitignore` - Ada, ignore node_modules & .env
- [x] `railway.json` - Ada, konfigurasi Railway
- [x] `Procfile` - Ada, backup untuk Railway
- [x] `config/` - Ada, database & mqtt config
- [x] `controllers/` - Ada, business logic
- [x] `models/` - Ada, MongoDB schemas
- [x] `routes/` - Ada, API routes

### 2. package.json ✅
```json
{
  "engines": {
    "node": ">=18.x"  ✅
  },
  "scripts": {
    "start": "node server.js"  ✅
  }
}
```

### 3. server.js ✅
- [x] PORT dari `process.env.PORT` ✅
- [x] Listen pada `0.0.0.0` ✅
- [x] Health check endpoint `/health` ✅
- [x] CORS enabled ✅
- [x] Error handling ✅

### 4. Environment Variables (Set di Railway)
- [ ] `PORT` - Railway akan set otomatis
- [ ] `NODE_ENV=production`
- [ ] `MONGODB_URI` - Connection string MongoDB Atlas
- [ ] `MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883`

### 5. Dependencies ✅
- [x] express - Web framework
- [x] cors - CORS middleware
- [x] dotenv - Environment variables
- [x] mongoose - MongoDB ODM
- [x] mqtt - MQTT client

### 6. .gitignore ✅
- [x] node_modules/ - Ignored
- [x] .env - Ignored
- [x] logs - Ignored

---

## 🚀 DEPLOYMENT STEPS

### Step 1: Push ke GitHub
```bash
cd Back-end_Aplikasi
git init
git add .
git commit -m "Backend ready for Railway"
git remote add origin https://github.com/flemss/backend-cabai.git
git push -u origin main
```

### Step 2: Deploy di Railway
1. Login https://railway.app
2. New Project → Deploy from GitHub repo
3. Select: flemss/backend-cabai
4. Wait for auto-deploy

### Step 3: Set Environment Variables
Di Railway Dashboard → Variables:
```
NODE_ENV=production
MONGODB_URI=mongodb://fahlim123:123456789%23@ac-oc7iskt-shard-00-00.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-01.uadobna.mongodb.net:27017,ac-oc7iskt-shard-00-02.uadobna.mongodb.net:27017/cabai?ssl=true&replicaSet=atlas-gmcl97-shard-0&authSource=admin&retryWrites=true&w=majority&appName=cabai
MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883
```

### Step 4: Generate Domain
Settings → Domains → Generate Domain

### Step 5: Test
```bash
curl https://your-app.up.railway.app
curl https://your-app.up.railway.app/health
curl https://your-app.up.railway.app/api/sensor/latest
```

---

## 🧪 POST-DEPLOYMENT CHECK

### 1. Backend Health
- [ ] Root endpoint (`/`) returns JSON ✅
- [ ] Health endpoint (`/health`) returns 200 ✅
- [ ] API endpoints accessible ✅

### 2. MongoDB Connection
- [ ] Logs show "MongoDB terhubung dengan sukses" ✅
- [ ] Data bisa disimpan ✅
- [ ] Data bisa diambil ✅

### 3. MQTT Connection
- [ ] Logs show "MQTT terhubung ke broker.hivemq.com" ✅
- [ ] ESP32 data masuk ke backend ✅
- [ ] Data tersimpan di MongoDB ✅

### 4. API Endpoints
- [ ] `GET /api/sensor/latest` - Works ✅
- [ ] `GET /api/sensor/:device` - Works ✅
- [ ] `POST /api/sensor/control` - Works ✅
- [ ] `POST /api/sensor/setpoint` - Works ✅

---

## 🐛 COMMON ISSUES & FIXES

### Issue 1: Deploy Failed
**Error:** "Build failed"

**Check:**
- [ ] `package.json` has `"start": "node server.js"`
- [ ] `engines.node` is set
- [ ] All dependencies in `package.json`

**Fix:**
```json
{
  "engines": {
    "node": ">=18.x"
  },
  "scripts": {
    "start": "node server.js"
  }
}
```

---

### Issue 2: Application Error
**Error:** "Application failed to respond"

**Check:**
- [ ] Server listens on `process.env.PORT`
- [ ] Server listens on `0.0.0.0` (not `localhost`)

**Fix:**
```javascript
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
```

---

### Issue 3: MongoDB Connection Failed
**Error:** "MongoDB connection timeout"

**Check:**
- [ ] MongoDB Atlas IP whitelist: `0.0.0.0/0`
- [ ] `MONGODB_URI` correct in Railway variables
- [ ] Password encoded (`#` → `%23`)

**Fix:**
1. MongoDB Atlas → Network Access
2. Add IP: `0.0.0.0/0`
3. Wait 1-2 minutes

---

### Issue 4: MQTT Not Working
**Error:** "MQTT connection failed"

**Check:**
- [ ] `MQTT_BROKER_URL` in Railway variables
- [ ] Broker accessible: `broker.hivemq.com:1883`

**Fix:**
```
MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883
```

---

### Issue 5: CORS Error
**Error:** "CORS policy blocked"

**Check:**
- [ ] `app.use(cors())` in server.js

**Fix:**
```javascript
const cors = require('cors');
app.use(cors());
```

---

## 📊 EXPECTED LOGS (Railway)

### Successful Deployment:
```
Building...
Installing dependencies...
npm install
Starting application...
npm start

> backend-aplikasi-cabai@1.0.0 start
> node server.js

Server berjalan di port 3000
Environment: production
🔄 Mencoba koneksi ke MongoDB...
✓ MongoDB terhubung dengan sukses
  Database: cabai
  Host: ac-oc7iskt-shard-00-00.uadobna.mongodb.net
MQTT terhubung ke broker.hivemq.com
Subscribe ke topic: cabai/data_sensor
Subscribe ke topic: cabai/command
```

---

## 🎯 FINAL CHECKLIST

### Before Push to GitHub:
- [x] All files committed
- [x] .env not committed (in .gitignore)
- [x] package.json correct
- [x] server.js uses PORT from env

### After Deploy to Railway:
- [ ] Deploy status: Success
- [ ] Environment variables set
- [ ] Domain generated
- [ ] Root endpoint works
- [ ] Health endpoint works
- [ ] API endpoints work
- [ ] MongoDB connected
- [ ] MQTT connected
- [ ] ESP32 data coming in

### After Update Apps:
- [ ] React Native app updated with Railway URL
- [ ] Web dashboard updated with Railway URL
- [ ] Both apps rebuilt
- [ ] Both apps tested
- [ ] End-to-end flow works

---

## ✅ ALL CLEAR!

Jika semua checklist di atas ✅, backend Anda siap untuk Railway!

**Next Steps:**
1. Push ke GitHub
2. Deploy di Railway
3. Set environment variables
4. Generate domain
5. Test & enjoy! 🎉

---

## 📞 Need Help?

Jika ada masalah:
1. Cek Railway Logs
2. Cek MongoDB Atlas
3. Test API dengan curl/Postman
4. Baca dokumentasi Railway: https://docs.railway.app
