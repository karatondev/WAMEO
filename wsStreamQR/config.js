require('dotenv').config();

module.exports = {
    SOCKET_PORT: process.env.SOCKET_PORT,
    MONGO_URI: process.env.MONGO_URI,
    CORS_ORIGIN: process.env.CORS_ORIGIN,
};
