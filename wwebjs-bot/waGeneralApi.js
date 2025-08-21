const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const mongoose = require('mongoose');

const Logger = require('./util/Logger');
const AuthToken = require('./models/AuthToken');

const app = express();
const PORT = 8002;

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'wameo_db'
});

db.connect((err) => {
  if (err) throw err;
  Logger.info(null, 'MySQL Connected...');
});

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:3000', // your React app's origin
  credentials: true // enable set cookie
}));

// Middleware to log request details
app.use(async (req, res, next) => {
  console.log(`${req.method} request for '${req.url}'`);

  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(400).json({
    code: 40,
    message: 'Missing authorization token'
  });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({
    code: 41,
    message: 'Missing bearer token'
  });

  const tokenLogin = await AuthToken.findOne({token: token});
  if (!tokenLogin) return res.status(401).json({
    code: 41,
    message: `Invalid ${token} token`
  });

  next();
});

// API to fetch data
app.get('/api/devices', (req, res) => {
    Logger.info(null, 'Request devices')
    const sql = 'SELECT id_device, user_id, core_id, client_id, device_name, phone_number FROM client_devices';
    db.query(sql, (err, result) => {
      if (err) {
        throw err;
      }
      res.json(result);
    });
});

app.listen(PORT, () => {
    Logger.info(null, `API SERVICE started on port ${PORT}...`);
});
  
mongoose.connect('mongodb://127.0.0.1:27017/whatsapp-sessions')
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));
