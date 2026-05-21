const jwt = require('jsonwebtoken');

// Secret key untuk JWT (dari environment variable)
const JWT_SECRET = process.env.JWT_SECRET || 'cabai_jawa_secret_key_2026';

/**
 * Middleware untuk verifikasi JWT token
 * Digunakan untuk protect routes yang memerlukan autentikasi
 */
const authenticateToken = (req, res, next) => {
  try {
    // Ambil token dari header Authorization
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token tidak ditemukan. Silakan login terlebih dahulu'
      });
    }

    // Verifikasi token
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        // Token invalid atau expired
        return res.status(403).json({
          success: false,
          message: 'Token tidak valid atau sudah kadaluarsa',
          error: err.message
        });
      }

      // Token valid, simpan data user ke request
      req.user = decoded;
      next();
    });

  } catch (error) {
    console.error('❌ Error authenticate token:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat verifikasi token',
      error: error.message
    });
  }
};

/**
 * Middleware optional auth
 * Jika ada token, verifikasi dan simpan user
 * Jika tidak ada token, lanjutkan tanpa user
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      // Tidak ada token, lanjutkan tanpa user
      req.user = null;
      return next();
    }

    // Ada token, verifikasi
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        // Token invalid, lanjutkan tanpa user
        req.user = null;
      } else {
        // Token valid, simpan user
        req.user = decoded;
      }
      next();
    });

  } catch (error) {
    console.error('❌ Error optional auth:', error);
    req.user = null;
    next();
  }
};

module.exports = {
  authenticateToken,
  optionalAuth
};
