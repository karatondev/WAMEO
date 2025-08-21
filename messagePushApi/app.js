require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Logger = require('./util/Logger');
const authMiddleware = require('./middleware/auth');
const { connectToMySQL } = require('./config/db');
const { loadClientDevices, loadQueueCores } = require('./config/loader');
const { connection, queueMessage } = require('./config/artemis');
const _ = require('./config/mongoose');
const messageRoutes = require('./routes/message');

const app = express();
const PORT = process.env.PORT || 8001;

app.use(express.json());
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

connectToMySQL()
  .then(() => {
    loadQueueCores();
    loadClientDevices();
  })
  .catch((err) => Logger.error(null, 'MySQL Connection error: ' + err));

app.use(authMiddleware);
app.use('/api/send-message', messageRoutes);

app.listen(PORT, () => {
    Logger.info(null, `API SERVICE started on port ${PORT}...`);
});
