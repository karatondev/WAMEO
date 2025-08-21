const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authMiddleware = require('./middlewares/authMiddleware');
const routes = require('./routes/routes');
const Logger = require('./util/Logger');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8002;

app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN, // your React app's origin
  credentials: true // enable set cookie
}));

app.use(authMiddleware);
app.use('/api', routes);

app.listen(PORT, () => {
  Logger.info(null, `API SERVICE started on port ${PORT}...`);
});