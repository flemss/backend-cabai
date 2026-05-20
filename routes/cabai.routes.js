const express = require('express');
const router = express.Router();
const cabaiController = require('../controllers/cabai.controller');

router.get('/', cabaiController.getAll);
router.get('/:id', cabaiController.getById);
router.post('/', cabaiController.create);
router.put('/:id', cabaiController.update);
router.delete('/:id', cabaiController.delete);

module.exports = router;
