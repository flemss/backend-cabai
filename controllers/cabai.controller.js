const Cabai = require('../models/cabai.model');
const { publishMessage } = require('../config/mqtt');

// Get semua data cabai
exports.getAll = async (req, res) => {
  try {
    const cabaiData = await Cabai.find();
    res.json({
      success: true,
      data: cabaiData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data cabai',
      error: error.message
    });
  }
};

// Get cabai berdasarkan ID
exports.getById = async (req, res) => {
  try {
    const cabai = await Cabai.findById(req.params.id);
    
    if (!cabai) {
      return res.status(404).json({
        success: false,
        message: 'Data cabai tidak ditemukan'
      });
    }
    
    res.json({
      success: true,
      data: cabai
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil data cabai',
      error: error.message
    });
  }
};

// Tambah data cabai baru
exports.create = async (req, res) => {
  try {
    const { nama, harga, stok } = req.body;
    
    const newCabai = new Cabai({
      nama,
      harga,
      stok
    });
    
    const savedCabai = await newCabai.save();
    
    // Publish ke MQTT
    publishMessage('cabai/added', {
      action: 'create',
      data: savedCabai
    });
    
    res.status(201).json({
      success: true,
      message: 'Data cabai berhasil ditambahkan',
      data: savedCabai
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Gagal menambahkan data cabai',
      error: error.message
    });
  }
};

// Update data cabai
exports.update = async (req, res) => {
  try {
    const { nama, harga, stok } = req.body;
    
    const updatedCabai = await Cabai.findByIdAndUpdate(
      req.params.id,
      { nama, harga, stok },
      { new: true, runValidators: true }
    );
    
    if (!updatedCabai) {
      return res.status(404).json({
        success: false,
        message: 'Data cabai tidak ditemukan'
      });
    }
    
    // Publish ke MQTT
    publishMessage('cabai/updated', {
      action: 'update',
      data: updatedCabai
    });
    
    res.json({
      success: true,
      message: 'Data cabai berhasil diupdate',
      data: updatedCabai
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Gagal mengupdate data cabai',
      error: error.message
    });
  }
};

// Hapus data cabai
exports.delete = async (req, res) => {
  try {
    const deletedCabai = await Cabai.findByIdAndDelete(req.params.id);
    
    if (!deletedCabai) {
      return res.status(404).json({
        success: false,
        message: 'Data cabai tidak ditemukan'
      });
    }
    
    // Publish ke MQTT
    publishMessage('cabai/deleted', {
      action: 'delete',
      id: req.params.id
    });
    
    res.json({
      success: true,
      message: 'Data cabai berhasil dihapus'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Gagal menghapus data cabai',
      error: error.message
    });
  }
};
