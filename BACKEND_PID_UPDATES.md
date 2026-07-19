# 🔧 BACKEND UPDATES - PID Tuning Feature

## ✅ Yang Sudah Ditambahkan:

### 1. **PID Routes** (`routes/pid.routes.js`)
```javascript
GET  /api/pid/parameters  // Get current PID config
POST /api/pid/tune        // Update PID parameters
GET  /api/pid/history     // Get tuning history
POST /api/pid/reset       // Reset to default
```

### 2. **PID Controller** (`controllers/pid.controller.js`)

**Fungsi:**
- ✅ `getParameters()` - Get current Kp, Ki, Kd from database
- ✅ `updateParameters()` - Update PID params + publish to MQTT
- ✅ `getTuningHistory()` - Get history of parameter changes
- ✅ `resetToDefault()` - Reset to default (Kp=2.0, Ki=0.1, Kd=0.5)

**Validasi:**
- Kp: 0-10
- Ki: 0-1
- Kd: 0-5

**MQTT Integration:**
- Publish to topic: `cabai/pid_tuning`
- Payload: `{ kp, ki, kd }`
- QoS: 1 (guaranteed delivery)

### 3. **Database Models**

#### A. PIDConfig Model (`models/PIDConfig.model.js`)
```javascript
{
  kp: Number (0-10, default: 2.0),
  ki: Number (0-1, default: 0.1),
  kd: Number (0-5, default: 0.5),
  timestamps: true
}
```

#### B. PIDHistory Model (`models/PIDHistory.model.js`)
```javascript
{
  kp: Number,
  ki: Number,
  kd: Number,
  source: String (app/web/api/auto),
  notes: String,
  timestamps: true
}
```

### 4. **MQTT Config Update** (`config/mqtt.js`)

Added function:
```javascript
const getMqttClient = () => {
  return mqttClient;
};
```

Digunakan oleh PID controller untuk publish parameter baru ke ESP32.

### 5. **Server.js Update**

Registered PID routes:
```javascript
const pidRoutes = require('./routes/pid.routes');
app.use('/api/pid', pidRoutes);
```

---

## 📡 API Endpoints Detail

### 1. GET `/api/pid/parameters`

**Description:** Get current PID configuration

**Response:**
```json
{
  "success": true,
  "data": {
    "kp": 2.0,
    "ki": 0.1,
    "kd": 0.5,
    "updatedAt": "2025-01-17T10:30:00.000Z"
  }
}
```

**Used by:** PIDTuningScreen.tsx on mount

---

### 2. POST `/api/pid/tune`

**Description:** Update PID parameters and publish to ESP32

**Request Body:**
```json
{
  "kp": 2.5,
  "ki": 0.15,
  "kd": 0.6
}
```

**Validation:**
- kp: 0-10
- ki: 0-1
- kd: 0-5

**Response Success:**
```json
{
  "success": true,
  "message": "Parameter PID berhasil diperbarui",
  "data": {
    "kp": 2.5,
    "ki": 0.15,
    "kd": 0.6,
    "updatedAt": "2025-01-17T10:35:00.000Z"
  }
}
```

**Response Error (Validation Failed):**
```json
{
  "success": false,
  "message": "Kp harus antara 0-10"
}
```

**MQTT Action:**
- Topic: `cabai/pid_tuning`
- Payload: `{"kp": 2.5, "ki": 0.15, "kd": 0.6}`
- QoS: 1

**Used by:** PIDTuningScreen.tsx when user clicks "Terapkan Parameter"

---

### 3. GET `/api/pid/history`

**Description:** Get history of PID parameter changes

**Query Parameters:**
- `limit` (optional, default: 20) - Number of records

**Example:** `/api/pid/history?limit=10`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "abc123",
      "kp": 2.5,
      "ki": 0.15,
      "kd": 0.6,
      "source": "app",
      "notes": "Updated via PID Tuning Screen",
      "createdAt": "2025-01-17T10:35:00.000Z"
    },
    {
      "_id": "def456",
      "kp": 2.0,
      "ki": 0.1,
      "kd": 0.5,
      "source": "app",
      "notes": "Reset to default parameters",
      "createdAt": "2025-01-17T10:00:00.000Z"
    }
  ],
  "count": 2
}
```

**Used by:** (Optional) History page in app

---

### 4. POST `/api/pid/reset`

**Description:** Reset PID parameters to default values

**Request Body:** None (or empty `{}`)

**Response:**
```json
{
  "success": true,
  "message": "Parameter PID berhasil direset ke default",
  "data": {
    "kp": 2.0,
    "ki": 0.1,
    "kd": 0.5
  }
}
```

**MQTT Action:**
- Topic: `cabai/pid_tuning`
- Payload: `{"kp": 2.0, "ki": 0.1, "kd": 0.5}`

**Used by:** PIDTuningScreen.tsx when user clicks "Reset Default"

---

## 🚀 ESP32 Integration

### MQTT Topic: `cabai/pid_tuning`

ESP32 harus **subscribe** ke topic ini untuk menerima parameter PID baru.

**Contoh Code ESP32:**

```cpp
// Di setup():
client.subscribe("cabai/pid_tuning");

// Di callback():
void callback(char* topic, byte* payload, unsigned int length) {
  if (String(topic) == "cabai/pid_tuning") {
    String message = "";
    for (int i = 0; i < length; i++) {
      message += (char)payload[i];
    }
    
    // Parse JSON
    StaticJsonDocument<128> doc;
    DeserializationError error = deserializeJson(doc, message);
    
    if (!error) {
      float newKp = doc["kp"];
      float newKi = doc["ki"];
      float newKd = doc["kd"];
      
      // Update PID parameters
      pidService.setKp(newKp);
      pidService.setKi(newKi);
      pidService.setKd(newKd);
      
      Serial.println("✅ PID parameters updated:");
      Serial.printf("  Kp: %.2f\n", newKp);
      Serial.printf("  Ki: %.3f\n", newKi);
      Serial.printf("  Kd: %.2f\n", newKd);
    }
  }
}
```

---

## 🗄️ Database Collections

### Collection: `pidconfigs`

Stores current PID configuration (only 1 active document, sorted by updatedAt).

**Document Structure:**
```json
{
  "_id": ObjectId("..."),
  "kp": 2.0,
  "ki": 0.1,
  "kd": 0.5,
  "createdAt": ISODate("..."),
  "updatedAt": ISODate("...")
}
```

### Collection: `pidhistories`

Stores history of all PID parameter changes.

**Document Structure:**
```json
{
  "_id": ObjectId("..."),
  "kp": 2.5,
  "ki": 0.15,
  "kd": 0.6,
  "source": "app",
  "notes": "Updated via PID Tuning Screen",
  "createdAt": ISODate("..."),
  "updatedAt": ISODate("...")
}
```

---

## 🧪 Testing

### 1. Test GET parameters (default)
```bash
curl http://localhost:3000/api/pid/parameters
```

### 2. Test POST tune (update)
```bash
curl -X POST http://localhost:3000/api/pid/tune \
  -H "Content-Type: application/json" \
  -d '{"kp": 2.5, "ki": 0.15, "kd": 0.6}'
```

### 3. Test validation (should fail)
```bash
curl -X POST http://localhost:3000/api/pid/tune \
  -H "Content-Type: application/json" \
  -d '{"kp": 15, "ki": 0.15, "kd": 0.6}'
```

Expected: Error "Kp harus antara 0-10"

### 4. Test reset
```bash
curl -X POST http://localhost:3000/api/pid/reset
```

### 5. Test history
```bash
curl http://localhost:3000/api/pid/history?limit=5
```

---

## 📊 Flow Diagram

```
[App PID Tuning Screen]
        ↓
    (User adjusts sliders)
        ↓
    POST /api/pid/tune
        ↓
[Backend: pid.controller.js]
        ↓
   (Validate parameters)
        ↓
   (Save to MongoDB)
        ↓
 (Publish to MQTT topic)
        ↓
   [MQTT Broker HiveMQ]
        ↓
      [ESP32]
        ↓
 (Subscribe cabai/pid_tuning)
        ↓
 (Update PID parameters)
        ↓
  (Apply new control)
```

---

## ⚙️ Configuration

No additional environment variables needed. Uses existing:
- `MQTT_BROKER_URL` (already configured)
- `MONGO_URI` (already configured)

---

## 🚨 Error Handling

### Case 1: MQTT not connected
```
⚠️ MQTT not connected, PID parameters not sent to ESP32
```
- Parameters saved to database ✅
- But ESP32 won't receive update ❌
- Solution: Ensure MQTT broker connection

### Case 2: MongoDB connection failed
```
❌ MongoDB save failed!
```
- Parameters not saved
- Return 500 error to app
- Solution: Check database connection

### Case 3: Invalid parameters
```
❌ Kp harus antara 0-10
```
- Return 400 error with message
- No database save
- No MQTT publish

---

## ✅ Checklist Deployment

- [x] Create PID routes file
- [x] Create PID controller
- [x] Create PID models (Config & History)
- [x] Update MQTT config (add getMqttClient)
- [x] Update server.js (register routes)
- [ ] Test API endpoints
- [ ] Test MQTT publish
- [ ] Test ESP32 integration
- [ ] Deploy to Railway
- [ ] Test production API

---

## 🔄 Next Steps for Full Integration

1. **Update ESP32 firmware:**
   - Subscribe to `cabai/pid_tuning` topic
   - Parse JSON payload
   - Update PID service parameters

2. **Test complete flow:**
   - App → Backend → MQTT → ESP32
   - Verify PID parameters applied
   - Monitor temperature control response

3. **Add monitoring:**
   - Log PID parameter changes
   - Track control performance
   - Alert on unstable parameters

---

**Status:** ✅ BACKEND READY  
**Date:** 2025-01-17  
**Author:** Kiro AI Assistant
