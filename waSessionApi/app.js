require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Logger = require('./util/Logger');
const sessionRoutes = require('./routes/sessionRoutes');
const authMiddleware = require('./middlewares/authMiddleware');
const { connectToMySQL, loadGRPCCores, loadClientDevices } = require('./config/database');

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(cors({
  origin: process.env.REACT_APP_ORIGIN,
  credentials: true
}));

connectToMySQL()
  .then(() => {
    loadGRPCCores();
    loadClientDevices();
  })
  .catch((err) => Logger.error(null, 'MySQL Connection error: ' + err));

app.use(authMiddleware);
app.use(sessionRoutes);

app.listen(PORT, () => {
  Logger.info(null, `API SERVICE started on port ${PORT}...`);
});
