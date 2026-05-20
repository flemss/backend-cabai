require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const { connectMQTT } = require('./config/mqtt');

const app = express();
const PORT = process.env.PORT || 3000;

// Koneksi ke MongoDB
connectDB();

// Koneksi ke MQTT Broker
connectMQTT();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'Selamat datang di API Aplikasi Cabai',
    status: 'running'
  });
});

// Import routes
const cabaiRoutes = require('./routes/cabai.routes');
const sensorRoutes = require('./routes/sensor.routes');

app.use('/api/cabai', cabaiRoutes);
app.use('/api/sensor', sensorRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Terjadi kesalahan pada server',
    message: err.message 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
