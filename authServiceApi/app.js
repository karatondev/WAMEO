const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const env = require('./config/env');
const db = require('./config/db');
const Logger = require('./util/Logger');

const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(express.json());
app.use(cors({
  origin: env.corsOrigin, // your React app's origin
  credentials: true // enable set cookie
}));

app.use('/user', authRoutes);

app.listen(env.port, () => {
    Logger.info(null, `API SERVICE started on port ${env.port}...`);
});

mongoose.connect(env.mongoUri)
    .then(() => Logger.info(null, 'MongoDB connected'))
    .catch(err => Logger.error(null, 'MongoDB connection error: ' + err));