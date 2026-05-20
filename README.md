# 🌶️ Backend Aplikasi Cabai

Backend API untuk sistem monitoring dan kontrol pengeringan cabai jawa.

## 🚀 Quick Start

### Local Development
```bash
npm install
npm start
```

Server running di: `http://localhost:3003`

### Deploy ke Railway
```bash
# Push ke GitHub
git init
git add .
git commit -m "Backend Cabai"
git push

# Deploy di Railway
# Baca: RAILWAY_QUICK_START.md
```

---

## 📚 Dokumentasi

- **RAILWAY_QUICK_START.md** - Deploy ke Railway (5 menit)
- **DEPLOY_RAILWAY.md** - Panduan lengkap Railway
- **TESTING_GUIDE.md** - Panduan testing
- **SETUP_MONGODB.md** - Setup MongoDB Atlas
- **FIX_MONGODB.md** - Troubleshooting MongoDB
- **DEBUG_DATA_NOT_SAVED.md** - Debug data tidak tersimpan
- **MONGODB_QUICK_FIX.md** - Fix MongoDB cepat

---

## 🔧 Environment Variables

```env
PORT=3003
NODE_ENV=development
MONGODB_URI=mongodb://...
MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883
```

---

## 📡 API Endpoints

### Sensor
- `GET /api/sensor/latest` - Data sensor terbaru
- `GET /api/sensor/:device` - Riwayat data sensor
- `GET /api/sensor/stats/:device` - Statistik sensor
- `POST /api/sensor/control` - Kirim kontrol
- `POST /api/sensor/setpoint` - Atur setpoint
- `POST /api/sensor/command` - Kirim command

### Cabai
- `GET /api/cabai` - List semua data cabai
- `POST /api/cabai` - Tambah data cabai
- `GET /api/cabai/:id` - Detail data cabai
- `PUT /api/cabai/:id` - Update data cabai
- `DELETE /api/cabai/:id` - Hapus data cabai

---

## 🧪 Testing

### Test MongoDB
```bash
npm run test-mongodb
```

### Monitor MQTT
```bash
npm run monitor-mqtt
```

### Check IP
```bash
npm run check-ip
```

---

## 🚂 Deploy ke Railway

Baca: **RAILWAY_QUICK_START.md**

---

## 📊 Tech Stack

- **Node.js** - Runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **MQTT** - IoT messaging
- **Railway** - Hosting

---

## 🎯 Features

- ✅ REST API
- ✅ MQTT Integration
- ✅ MongoDB Atlas
- ✅ Real-time data
- ✅ Auto control
- ✅ History tracking

---

## 📞 Support

Jika ada masalah, cek dokumentasi di folder ini atau buka issue di GitHub.

---

## 📝 License

ISC
