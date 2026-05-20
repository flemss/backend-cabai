# 🗄️ Setup MongoDB Atlas

## 📋 Informasi Koneksi

**Connection String:**
```
mongodb+srv://fahlim123:<password>@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority&appName=cabai
```

**Database:** `cabai`
**Collections:**
- `sensordatas` - Data sensor dari ESP32
- `controlhistories` - History kontrol relay

---

## 🔧 Konfigurasi di Backend

File: `Back-end_Aplikasi/.env`
```env
MONGODB_URI=mongodb+srv://fahlim123:123456789%23@cabai.uadobna.mongodb.net/cabai?retryWrites=true&w=majority&appName=cabai
```

**Note:** Password `123456789#` di-encode menjadi `123456789%23`

---

## 📊 Schema Database

### Collection: sensordatas
```javascript
{
  _id: ObjectId,
  device: String,        // "esp32_cabai_01"
  suhu: Number,          // 45.5
  mode: String,          // "AUTO" atau "MANUAL"
  heater: Boolean,       // true/false
  fan: Boolean,          // true/false
  setpoint: Number,      // 50.0
  status: String,        // "ok"
  time: Number,          // uptime_ms dari ESP32
  createdAt: Date,       // Auto-generated
  updatedAt: Date        // Auto-generated
}
```

### Collection: controlhistories
```javascript
{
  _id: ObjectId,
  mode: String,          // "AUTO" atau "MANUAL"
  heater: Boolean,       // true/false
  fan: Boolean,          // true/false
  setpoint: Number,      // 50.0
  timestamp: Date,
  source: String,        // "api" atau "mqtt"
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🚀 Cara Setup

### 1. Whitelist IP Address
1. Login ke https://cloud.mongodb.com
2. Pilih cluster **cabai**
3. Klik **Network Access**
4. Klik **Add IP Address**
5. Pilih **Allow Access from Anywhere** (0.0.0.0/0)
6. Klik **Confirm**

### 2. Cek Database User
1. Klik **Database Access**
2. Pastikan user **fahlim123** ada
3. Password: `123456789#`

### 3. Test Koneksi
```bash
cd Back-end_Aplikasi
npm start
```

**Expected Output:**
```
✓ MongoDB Atlas terhubung dengan sukses
  Database: cabai
```

---

## 📈 Monitoring Data

### Via MongoDB Atlas
1. Login ke https://cloud.mongodb.com
2. Pilih cluster **cabai**
3. Klik **Browse Collections**
4. Pilih database **cabai**
5. Lihat collection **sensordatas**

### Via Backend API
```bash
# Get latest data
curl http://localhost:3003/api/sensor/latest

# Get history (20 data terakhir)
curl http://localhost:3003/api/sensor/esp32_cabai_01?limit=20

# Get statistics
curl http://localhost:3003/api/sensor/stats/esp32_cabai_01?limit=100
```

---

## 🔄 Data Flow

```
ESP32
  ↓ Publish MQTT (setiap 5 detik)
  ↓ Topic: cabai/data_sensor
Backend
  ↓ Receive MQTT message
  ↓ Parse JSON
  ↓ Save to MongoDB
MongoDB Atlas
  ↓ Store in collection: sensordatas
Backend API
  ↓ Query MongoDB
  ↓ Return JSON
Aplikasi
  ↓ Display data
```

---

## 🐛 Troubleshooting

### Error: MongoNetworkError
**Penyebab:** IP tidak di-whitelist

**Solusi:**
1. Whitelist IP di MongoDB Atlas
2. Atau gunakan 0.0.0.0/0 untuk allow all

### Error: Authentication failed
**Penyebab:** Username/password salah

**Solusi:**
1. Cek username: `fahlim123`
2. Cek password: `123456789#` (di .env: `123456789%23`)
3. Reset password di MongoDB Atlas jika perlu

### Error: connect ETIMEDOUT
**Penyebab:** Koneksi internet atau firewall

**Solusi:**
1. Cek koneksi internet
2. Cek firewall tidak block MongoDB (port 27017)
3. Coba restart backend

### Data tidak tersimpan
**Cek:**
1. Log backend: `✓ Data sensor berhasil disimpan ke MongoDB`
2. Jika tidak ada, berarti MongoDB tidak connect
3. Cek connection string di `.env`

---

## 📊 Query Examples

### Get data terakhir
```javascript
db.sensordatas.findOne().sort({ createdAt: -1 })
```

### Get data 1 jam terakhir
```javascript
db.sensordatas.find({
  createdAt: { 
    $gte: new Date(Date.now() - 60*60*1000) 
  }
}).sort({ createdAt: -1 })
```

### Get average suhu
```javascript
db.sensordatas.aggregate([
  { $group: { 
    _id: null, 
    avgSuhu: { $avg: "$suhu" },
    minSuhu: { $min: "$suhu" },
    maxSuhu: { $max: "$suhu" }
  }}
])
```

### Get data by device
```javascript
db.sensordatas.find({ 
  device: "esp32_cabai_01" 
}).sort({ createdAt: -1 }).limit(20)
```

---

## ✅ Checklist

- [ ] MongoDB Atlas cluster **cabai** sudah dibuat
- [ ] Database **cabai** sudah ada
- [ ] User **fahlim123** sudah dibuat
- [ ] IP sudah di-whitelist (0.0.0.0/0)
- [ ] Connection string sudah di `.env`
- [ ] Backend berhasil connect ke MongoDB
- [ ] Data dari ESP32 tersimpan di collection **sensordatas**
- [ ] API endpoint return data dari MongoDB
- [ ] Aplikasi menampilkan data dari MongoDB
