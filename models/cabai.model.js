const mongoose = require('mongoose');

const cabaiSchema = new mongoose.Schema({
  nama: {
    type: String,
    required: [true, 'Nama cabai harus diisi'],
    trim: true
  },
  harga: {
    type: Number,
    required: [true, 'Harga harus diisi'],
    min: [0, 'Harga tidak boleh negatif']
  },
  stok: {
    type: Number,
    required: [true, 'Stok harus diisi'],
    min: [0, 'Stok tidak boleh negatif'],
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Cabai', cabaiSchema);
