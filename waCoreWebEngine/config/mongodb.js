const mongoose = require('mongoose');
require('dotenv').config();
const Logger = require('../util/Logger');

mongoose.connect(process.env.MONGODB_URI)
  .then(() => Logger.info(null, 'MongoDB connected'))
  .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));

module.exports = mongoose;