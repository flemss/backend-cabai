# 🐛 Debug: Data Tidak Masuk ke MongoDB

## 🔴 MASALAH
Data dari ESP32 tidak tersimpan di MongoDB (collection `sensordatas` tidak berubah).

## 🔍 DIAGNOSIS

### Step 1: Cek ESP32 Publish Data
**Cek Serial Monitor ESP32:**
```
Published: {"device":"esp32_cabai_01","suhu":45.5,...}
```

Jika tidak ada log "Published", berarti ESP32 tidak publish data.

**Solusi:**
- Cek koneksi WiFi ESP32
- Cek koneksi MQTT ESP32
- Upload ulang kode ESP32

---

### Step 2: Monitor MQTT Broker
**Jalankan MQTT Monitor:**
```bash
cd Back-end_Aplikasi
npm run monitor-mqtt
```

**Expected Output:**
```
[10:30:15] Topic: cabai/data_sensor
Message (JSON):
{
  "device": "esp32_cabai_01",
  "suhu": 45.5,
  "mode": "AUTO",
  ...
}
```

**Jika tidak ada message:**
- ESP32 tidak publish ke MQTT
- Atau ESP32 publish ke broker lain
- Cek kode ESP32, pastikan broker: `broker.hivemq.com`

**Jika ada message:**
- ✅ ESP32 publish OK
- ❌ Backend tidak menerima atau tidak save

---

### Step 3: Cek Backend Menerima Data
**Jalankan Backend:**
```bash
npm start
```

**Expected Log:**
```
============================================================
📨 [2024-01-15T10:30:15.000Z] MQTT Message Received
Topic: cabai/data_sensor
Message: {"device":"esp32_cabai_01","suhu":45.5,...}
============================================================
✓ Data parsed successfully: {...}
✓ In-memory data updated
💾 Attempting to save to MongoDB...
📝 Document to save: {...}
✅ SUCCESS! Data saved to MongoDB: {...}
✓ Confirmation sent to ESP32
============================================================
```

**Jika tidak ada log "MQTT Message Received":**
- Backend tidak subscribe ke topic
- Restart backend

**Jika ada log "❌ MongoDB save failed":**
- MongoDB tidak connect
- Cek error message
- Lihat Step 4

---

### Step 4: Cek MongoDB Connection
**Test MongoDB:**
```bash
npm run test-mongodb
```

**Expected:**
```
✅ SUCCESS! MongoDB connected
✅ Write test successful
```

**Jika gagal:**
- Cek connection string di `.env`
- Cek IP whitelist di MongoDB Atlas
- Cek username/password
- Baca: `MONGODB_QUICK_FIX.md`

---

## 🔧 SOLUSI BERDASARKAN MASALAH

### Masalah 1: ESP32 Tidak Publish
**Cek Serial Monitor ESP32:**
```
WiFi Connected!
MQTT Connected!
Published: {"device":"esp32_cabai_01",...}
```

**Jika tidak ada "Published":**
1. Cek WiFi ESP32
2. Cek MQTT connection ESP32
3. Upload ulang kode ESP32

---

### Masalah 2: Backend Tidak Menerima
**Cek log backend saat startup:**
```
MQTT terhubung ke broker.hivemq.com
Subscribe ke topic: cabai/data_sensor
```

**Jika tidak ada:**
1. Restart backend
2. Cek `.env` → `MQTT_BROKER_URL=mqtt://broker.hivemq.com:1883`

---

### Masalah 3: MongoDB Tidak Save
**Cek log backend:**
```
❌ MongoDB save failed!
Error: [error message]
```

**Solusi berdasarkan error:**

#### Error: "not authorized"
- IP tidak di-whitelist
- Whitelist `0.0.0.0/0` di MongoDB Atlas

#### Error: "Authentication failed"
- Username/password salah
- Reset password di MongoDB Atlas

#### Error: "connect ETIMEDOUT"
- Koneksi internet
- Firewall block MongoDB

---

## 🧪 TESTING LENGKAP

### Test 1: ESP32 → MQTT Broker
```bash
# Terminal 1: Monitor MQTT
npm run monitor-mqtt

# Cek apakah ada message dari ESP32
```

### Test 2: MQTT Broker → Backend
```bash
# Terminal 1: Jalankan backend
npm start

# Terminal 2: Publish test message dengan MQTTX
Topic: cabai/data_sensor
Message: {"device":"esp32_cabai_01","suhu":45.5,"mode":"AUTO","heater":true,"fan":true,"setpoint":50.0,"status":"ok","uptime_ms":123456}

# Cek log backend, harus ada:
✅ SUCCESS! Data saved to MongoDB
```

### Test 3: MongoDB
```bash
# Test connection
npm run test-mongodb

# Cek di MongoDB Atlas
# Browse Collections → cabai → sensordatas
# Harus ada data baru
```

---

## 📊 EXPECTED FLOW

```
ESP32
  ↓ Publish MQTT (setiap 5 detik)
  ↓ Topic: cabai/data_sensor
  ↓ Message: {"device":"esp32_cabai_01","suhu":45.5,...}
MQTT Broker (broker.hivemq.com)
  ↓ Forward message
Backend
  ↓ Receive message
  ↓ Parse JSON
  ↓ Update in-memory
  ↓ Save to MongoDB
MongoDB Atlas
  ↓ Store in collection: sensordatas
  ↓ Data tersimpan dengan timestamp
```

---

## 🎯 QUICK FIX

### 1. Restart Semua
```bash
# 1. Restart ESP32 (tekan tombol reset)

# 2. Restart Backend
cd Back-end_Aplikasi
npm start

# 3. Monitor MQTT
# Terminal baru
npm run monitor-mqtt
```

### 2. Test Manual dengan MQTTX
```
1. Buka MQTTX
2. Connect ke broker.hivemq.com:1883
3. Publish ke cabai/data_sensor:
   {"device":"esp32_cabai_01","suhu":45.5,"mode":"AUTO","heater":true,"fan":true,"setpoint":50.0,"status":"ok","uptime_ms":123456}
4. Cek log backend
5. Cek MongoDB Atlas
```

### 3. Cek MongoDB Atlas
```
1. Login ke https://cloud.mongodb.com
2. Browse Collections
3. Database: cabai
4. Collection: sensordatas
5. Refresh (F5)
6. Lihat data terbaru
```

---

## 📋 CHECKLIST

- [ ] ESP32 publish data (cek Serial Monitor)
- [ ] MQTT monitor menerima data (`npm run monitor-mqtt`)
- [ ] Backend menerima data (cek log backend)
- [ ] MongoDB connected (`npm run test-mongodb`)
- [ ] Backend save data (cek log: "✅ SUCCESS! Data saved")
- [ ] Data muncul di MongoDB Atlas (refresh collection)

---

## 💡 TIPS

1. **Monitor MQTT** untuk memastikan ESP32 publish data
2. **Cek log backend** untuk melihat error detail
3. **Test manual** dengan MQTTX untuk isolasi masalah
4. **Refresh MongoDB Atlas** untuk melihat data terbaru
5. **Restart semua** jika masih bingung

---

## 🚨 COMMON ISSUES

### Issue 1: Data Lama di MongoDB
**Penyebab:** MongoDB Atlas cache

**Solusi:**
- Refresh browser (F5)
- Atau klik "Refresh" di MongoDB Atlas

### Issue 2: Backend Log "SUCCESS" tapi Data Tidak Muncul
**Penyebab:** Save ke database lain atau collection lain

**Solusi:**
- Cek log backend, lihat database name
- Pastikan database: `cabai`
- Pastikan collection: `sensordatas`

### Issue 3: ESP32 Publish tapi Backend Tidak Terima
**Penyebab:** Topic tidak match

**Solusi:**
- ESP32 harus publish ke: `cabai/data_sensor`
- Backend subscribe ke: `cabai/data_sensor`
- Case sensitive!
