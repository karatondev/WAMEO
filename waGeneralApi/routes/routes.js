const express = require('express');
const db = require('../config/db');

const router = express.Router();
const deviceController = require('../controllers/deviceController');

// Add other auth routes here...
router.get('/devices', deviceController.listDevice);
router.post('/device', deviceController.createDevice);
router.delete('/device/:id', deviceController.deleteDevice);

module.exports = router;