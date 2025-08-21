const mongoose = require('mongoose');
const Logger = require('../util/Logger');

mongoose.connect(process.env.MONGO_URI)
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));