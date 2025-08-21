const express = require('express');
const router = express.Router();
const loginController = require('../controllers/loginController');
const registerController = require('../controllers/registerController');

router.post('/login', loginController.login);
router.post('/register', registerController.register);
// Add other auth routes here...

module.exports = router;