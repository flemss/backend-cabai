# 🧪 Panduan Testing Backend & MongoDB

## 🚀 Cara Menjalankan Backend

### 1. Install Dependencies
```bash
cd Back-end_Aplikasi
npm install
```

### 2. Jalankan Server
```bash
npm start
```

**Expected Output:**
```
Server berjalan di http://localhost:3003
MQTT terhubung ke broker.hivemq.com
Subscribe ke topic: cabai/data_sensor
Subscribe ke topic: cabai/command
✓ MongoDB Atlas terhubung dengan sukses
  Database: cabai
```

---

## 📊 Testing MongoDB Connection

### Cek Koneksi
Jika berhasil connect, akan muncul:
```
✓ MongoDB Atlas terhubung dengan sukses
  Database: cabai
```

Jika gagal connect:
```
✗ Error koneksi MongoDB: [error message]
⚠️  Server tetap berjalan tanpa MongoDB (mode development)
   Data akan hilang saat server restart
```

### Cek Data di MongoDB Atlas
1. Login ke https://cloud.mongodb.com
2. Pilih cluster **cabai**
3. Klik **Browse Collections**
4. Lihat collection **sensordatas**

---

## 🧪 Testing API Endpoints

### 1. Get Latest Sensor Data
```bash
curl http://localhost:3003/api/sensor/latest
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "device": "esp32_cabai_01",
    "suhu": 45.5,
    "mode": "AUTO",
    "heater": true,
    "fan": true,
    "setpoint": 50.0,
    "status": "ok",
    "time": 123456,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

### 2. Get Sensor History
```bash
curl http://localhost:3003/api/sensor/esp32_cabai_01?limit=20
```

**Expected Response:**
```json
{
  "success": true,
  "count": 20,
  "data": [
    {
      "device": "esp32_cabai_01",
      "suhu": 45.5,
      "mode": "AUTO",
      "heater": true,
      "fan": true,
      "setpoint": 50.0,
      "status": "ok",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    ...
  ]
}
```

### 3. Send Control Command
```bash
curl -X POST http://localhost:3003/api/sensor/control \
  -H "Content-Type: application/json" \
  -d '{"mode":"AUTO","setpoint":50.0}'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Kontrol relay berhasil dikirim",
  "data": {
    "mode": "AUTO",
    "setpoint": 50.0
  }
}
```

### 4. Set Setpoint
```bash
curl -X POST http://localhost:3003/api/sensor/setpoint \
  -H "Content-Type: application/json" \
  -d '{"setpoint":60.0}'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Setpoint diatur ke 60°C",
  "data": {
    "mode": "AUTO",
    "setpoint": 60
  }
}
```

### 5. Send Command to ESP32
```bash
curl -X POST http://localhost:3003/api/sensor/command \
  -H "Content-Type: application/json" \
  -d '{"command":"READ"}'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Command 'READ' berhasil dikirim ke ESP32",
  "command": "READ",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## 🔄 Testing Flow Lengkap

### Scenario 1: ESP32 → Backend → MongoDB → Aplikasi

**Step 1:** ESP32 publish data ke MQTT
```
Topic: cabai/data_sensor
Payload: {"device":"esp32_cabai_01","suhu":45.5,"mode":"AUTO","heater":true,"fan":true,"setpoint":50.0,"status":"ok","uptime_ms":123456}
```

**Step 2:** Backend menerima dan menyimpan
```
Log Backend:
Pesan diterima dari topic cabai/data_sensor: {...}
Data sensor dari ESP32: {...}
✓ In-memory data updated: 45.5°C
✓ Data sensor berhasil disimpan ke MongoDB: {...}
```

**Step 3:** Cek di MongoDB Atlas
- Buka collection **sensordatas**
- Lihat data terbaru dengan suhu 45.5°C

**Step 4:** Aplikasi request data
```bash
curl http://localhost:3003/api/sensor/latest
```

**Step 5:** Aplikasi menampilkan data
- Suhu: 45.5°C
- Mode: AUTO
- Heater: AKTIF
- Fan: ON
- Setpoint: 50°C

---

### Scenario 2: Aplikasi → Backend → MQTT → ESP32

**Step 1:** Aplikasi kirim kontrol
```bash
curl -X POST http://localhost:3003/api/sensor/control \
  -H "Content-Type: application/json" \
  -d '{"mode":"MANUAL","heater":true}'
```

**Step 2:** Backend forward ke MQTT
```
Log Backend:
→ Kontrol relay dikirim ke ESP32: {"mode":"MANUAL","heater":true}
Published to cabai/control: {"mode":"MANUAL","heater":true}
```

**Step 3:** ESP32 menerima dan eksekusi
```
Log ESP32 (Serial Monitor):
Topic: cabai/control
Message: {"mode":"MANUAL","heater":true}
Mode: MANUAL
Heater: ON
Fan: ON
```

**Step 4:** ESP32 publish status terbaru
```
Topic: cabai/data_sensor
Payload: {"device":"esp32_cabai_01","suhu":45.5,"mode":"MANUAL","heater":true,"fan":true,...}
```

**Step 5:** Backend simpan & aplikasi update
- Backend simpan ke MongoDB
- Aplikasi polling dan tampilkan status terbaru

---

## 📱 Testing dengan Aplikasi React Native

### 1. Update API URL di Aplikasi
Edit file `AplikasiCabai/src/screens/HomeScreen.tsx`:
```typescript
const API_URL = 'http://192.168.43.152:3003/api';
```
Ganti dengan IP komputer yang menjalankan backend.

### 2. Jalankan Aplikasi
```bash
cd AplikasiCabai
npm start
# atau
npx react-native run-android
```

### 3. Test di Aplikasi
1. **Lihat Suhu Real-time**
   - Aplikasi polling setiap 2 detik
   - Suhu harus update otomatis

2. **Atur Setpoint**
   - Tap "Atur Setpoint"
   - Pilih suhu (misal 50°C)
   - Lihat setpoint berubah

3. **Ubah Mode**
   - Tap "Mode Manual" atau "Mode Auto"
   - Lihat mode berubah di aplikasi

4. **Kontrol Manual**
   - Mode MANUAL
   - Tap card PEMANAS
   - Lihat heater ON/OFF

5. **Lihat Grafik**
   - Grafik menampilkan 20 data terakhir
   - Tap bar untuk lihat detail

---

## 🐛 Troubleshooting

### Backend tidak connect ke MongoDB
**Error:**
```
✗ Error koneksi MongoDB: connect ETIMEDOUT
```

**Solusi:**
1. Cek koneksi internet
2. Cek IP whitelist di MongoDB Atlas (0.0.0.0/0 untuk allow all)
3. Cek username & password di `.env`
4. Cek connection string format

### Data tidak tersimpan di MongoDB
**Cek:**
1. Log backend: `✓ Data sensor berhasil disimpan ke MongoDB`
2. Jika tidak ada log, berarti MongoDB tidak connect
3. Cek collection di MongoDB Atlas

### Aplikasi tidak dapat data
**Error:**
```
Gagal memuat data sensor. Cek koneksi API.
```

**Solusi:**
1. Cek backend sudah running
2. Cek API_URL di aplikasi sesuai IP backend
3. Cek firewall tidak block port 3003
4. Test dengan curl dulu

### ESP32 tidak kirim data
**Cek:**
1. Serial Monitor ESP32
2. Koneksi WiFi ESP32
3. Koneksi MQTT ESP32
4. Topic yang digunakan

---

## 📊 Monitoring

### Log Backend
Backend akan menampilkan log:
```
Pesan diterima dari topic cabai/data_sensor: {...}
Data sensor dari ESP32: {...}
✓ In-memory data updated: 45.5°C
✓ Data sensor berhasil disimpan ke MongoDB: {...}
→ Kontrol relay dikirim ke ESP32: {...}
Published to cabai/control: {...}
```

### Log ESP32 (Serial Monitor)
```
WiFi Connected!
IP Address: 192.168.1.100
MQTT Connected!
Subscribe ke topic: cabai/control
Subscribe ke topic: cabai/command
Published: {"device":"esp32_cabai_01","suhu":45.5,...}
AUTO | Temp: 45.5 C | Setpoint: 50.0 C | Error: 4.5 C
Heater: ON
Fan: ON
```

---

## ✅ Checklist Testing

- [ ] Backend running di port 3003
- [ ] MongoDB Atlas connected
- [ ] MQTT connected ke broker.hivemq.com
- [ ] ESP32 publish data setiap 5 detik
- [ ] Backend menerima dan menyimpan data
- [ ] Data tersimpan di MongoDB collection **sensordatas**
- [ ] API `/api/sensor/latest` return data terbaru
- [ ] API `/api/sensor/control` forward ke ESP32
- [ ] Aplikasi menampilkan suhu real-time
- [ ] Aplikasi dapat ubah mode & setpoint
- [ ] Grafik menampilkan history data
- [ ] Mode AUTO bekerja dengan hysteresis
- [ ] Mode MANUAL dapat kontrol heater
- [ ] Proteksi overheat bekerja di 80°C
