require('dotenv').config();

module.exports = {
    port: process.env.PORT,
    mongoUri: process.env.MONGODB_URI,
    corsOrigin: process.env.CORS_ORIGIN
};