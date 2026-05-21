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
    status: 'running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// Health check endpoint for Railway
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Import routes
const cabaiRoutes = require('./routes/cabai.routes');
const sensorRoutes = require('./routes/sensor.routes');
const authRoutes = require('./routes/auth.routes');

app.use('/api/cabai', cabaiRoutes);
app.use('/api/sensor', sensorRoutes);
app.use('/api/auth', authRoutes);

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

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
