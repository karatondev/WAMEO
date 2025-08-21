const mysql = require('mysql');
const mongoose = require('mongoose');
require('dotenv').config();
const Logger = require('../util/Logger');


const db = mysql.createConnection({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE
});

db.connect((err) => {
  if (err) throw err;
  Logger.info(null, 'MySQL Connected...');
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => Logger.info(null, 'MongoDB connected'))
  .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));

module.exports = db;